// @ts-nocheck
// Reconnaissance locale d'une étiquette par embedding (Voyage AI, voyage-multimodal-3.5) —
// remplace la tentative par hash perceptuel (abandonnée le 05/10/2026, trop sensible au
// zoom/cadrage : un hash compare des pixels bruts, un embedding est entraîné à reconnaître
// "le même objet" malgré des photos différentes). Appelée juste après l'échec du
// rapprochement par texte OCR, avant la vision IA complète (lecture du texte + recherche
// web), qui reste utilisée si rien n'est reconnu ici. Demandé le 06/10/2026.
//
// Secret à définir sur ce projet Supabase (Edge Functions > Secrets) :
//   VOYAGE_API_KEY = clé secrète Voyage AI
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

// Seuil empirique (similarité cosinus, 0 à 1) au-dessus duquel deux photos sont considérées
// comme la même boisson. 0.9 d'origine était trop strict : mesuré en conditions réelles le
// 06/10/2026, deux photos confirmées de la même bouteille ("Auer Weisse") ne dépassaient que
// 0.834 — abaissé à 0.78 (marge de sécurité sous cette mesure). À réajuster avec plus de
// données réelles (faux positifs entre boissons différentes à surveiller).
const SIMILARITY_THRESHOLD = 0.78;

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization') ?? '';
  const jwt = authHeader.replace('Bearer ', '');
  if (!jwt) return new Response('Unauthorized', { status: 401 });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await authClient.auth.getUser(jwt);
  if (userErr || !userData?.user) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Même compteur que les autres appels IA payants (ai-drink-search, read-label-photo) — pas
  // de quota séparé à contourner en multipliant les points d'entrée.
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const serviceClient = serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null;
  if (serviceClient) {
    const RATE_LIMIT_MAX = 30;
    const RATE_LIMIT_WINDOW_MS = 24 * 60 * 60 * 1000;
    const { data: newCount, error: rpcErr } = await serviceClient.rpc('increment_ai_search_usage', {
      p_user_id: userData.user.id,
      p_window_ms: RATE_LIMIT_WINDOW_MS,
    });
    if (!rpcErr && typeof newCount === 'number' && newCount > RATE_LIMIT_MAX) {
      return new Response(JSON.stringify({ error: 'Trop de recherches IA. Réessaie plus tard.' }), { status: 429, headers: JSON_HEADERS });
    }
  }

  const voyageKey = Deno.env.get('VOYAGE_API_KEY');
  if (!voyageKey) {
    return new Response(JSON.stringify({ error: 'VOYAGE_API_KEY manquante côté serveur' }), { status: 500, headers: JSON_HEADERS });
  }

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: 'Corps de requête invalide' }), { status: 400, headers: JSON_HEADERS }); }

  const imageBase64 = String(body?.imageBase64 ?? '');
  const mediaType = String(body?.mediaType ?? 'image/jpeg');
  const worldSlug = body?.worldSlug as string;
  const MAX_BASE64_LEN = 3_000_000;
  if (!imageBase64 || imageBase64.length > MAX_BASE64_LEN || !['image/jpeg', 'image/png'].includes(mediaType) || !['beer', 'whisky', 'rum'].includes(worldSlug)) {
    return new Response(JSON.stringify({ error: 'Paramètres invalides' }), { status: 400, headers: JSON_HEADERS });
  }

  const { data: world } = await authClient.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!world) {
    return new Response(JSON.stringify({ error: 'Monde introuvable' }), { status: 400, headers: JSON_HEADERS });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let voyageRes: Response;
    try {
      voyageRes = await fetch('https://api.voyageai.com/v1/multimodalembeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${voyageKey}`,
        },
        body: JSON.stringify({
          inputs: [{ content: [{ type: 'image_base64', image_base64: `data:${mediaType};base64,${imageBase64}` }] }],
          model: 'voyage-multimodal-3.5',
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (!voyageRes.ok) {
      const errText = await voyageRes.text().catch(() => '');
      console.error(`Voyage API error ${voyageRes.status}: ${errText.slice(0, 500)}`);
      return new Response(JSON.stringify({ drinkId: null, embedding: null }), { headers: JSON_HEADERS });
    }
    const voyageJson = await voyageRes.json();
    const embedding = voyageJson?.data?.[0]?.embedding;
    if (!Array.isArray(embedding) || embedding.length !== 1024) {
      return new Response(JSON.stringify({ drinkId: null, embedding: null }), { headers: JSON_HEADERS });
    }

    // Recherche du plus proche voisin — RLS autorise la lecture à tout authentifié, pas
    // besoin du service role ici.
    const { data: matchRows } = await authClient.rpc('search_label_embedding', {
      p_world_id: world.id,
      p_embedding: embedding,
    });
    const best = Array.isArray(matchRows) ? matchRows[0] : null;
    const drinkId = best && best.similarity >= SIMILARITY_THRESHOLD ? best.drink_id : null;

    return new Response(JSON.stringify({ drinkId, embedding }), { headers: JSON_HEADERS });
  } catch {
    return new Response(JSON.stringify({ drinkId: null, embedding: null }), { headers: JSON_HEADERS });
  }
});
