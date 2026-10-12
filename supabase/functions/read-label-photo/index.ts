// @ts-nocheck
// Lecture d'étiquette par vision (Claude Haiku) — fallback déclenché côté client uniquement
// quand l'OCR embarqué (gratuit, sur l'appareil) n'a trouvé aucun texte exploitable sur la
// photo, typiquement une police manuscrite/stylisée. Modèle rapide/économique (Haiku) car la
// tâche est simple (lire un nom sur une image), pas une recherche complexe comme
// ai-drink-search. Clé ANTHROPIC_API_KEY jamais exposée au client, même raison que
// ai-drink-search. Demandé le 03/10/2026.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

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

  // Même compteur que ai-drink-search (increment_ai_search_usage) : une lecture de photo
  // déclenche aussi un appel Claude payant, pas de quota séparé à contourner en multipliant
  // les points d'entrée.
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (serviceRoleKey) {
    const serviceClient = createClient(supabaseUrl, serviceRoleKey);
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

  const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!anthropicKey) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY manquante côté serveur' }), { status: 500, headers: JSON_HEADERS });
  }

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: 'Corps de requête invalide' }), { status: 400, headers: JSON_HEADERS }); }

  const imageBase64 = String(body?.imageBase64 ?? '');
  const mediaType = String(body?.mediaType ?? 'image/jpeg');
  const worldSlug = body?.worldSlug as string;
  // Plafond : l'image compressée côté client (resize 1080px, qualité 0.7) tient largement
  // sous cette taille — au-delà, on refuse plutôt que de payer un appel Claude sur un payload
  // anormal (abus ou bug client).
  const MAX_BASE64_LEN = 3_000_000;
  if (!imageBase64 || imageBase64.length > MAX_BASE64_LEN || !['image/jpeg', 'image/png'].includes(mediaType) || !['beer', 'whisky', 'rum'].includes(worldSlug)) {
    return new Response(JSON.stringify({ error: 'Paramètres invalides' }), { status: 400, headers: JSON_HEADERS });
  }

  const worldLabel = worldSlug === 'beer' ? 'beer' : worldSlug === 'whisky' ? 'whisky' : 'rum';
  const prompt = `This is a photo of a ${worldLabel} bottle or can label. Read the product's name exactly as printed, even if the font is stylized, handwritten-style or cursive. Respond with ONLY a JSON object: {"name": "..."} containing the exact product name, or {"name": null} if you genuinely cannot make out any readable name on the label.`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let res: Response;
    try {
      res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          // Opus 5 (pas Haiku) : une étiquette à police stylisée/manuscrite, ce qui est
          // justement LE cas où ce fallback se déclenche, demande une lecture fine — la
          // différence de coût reste négligeable (quelques centimes) vu la rareté de l'appel,
          // alors qu'une mauvaise lecture rend tout le fallback inutile. Repéré le 03/10/2026 :
          // Haiku avait lu "Weir weed" au lieu de "Auer Weisse".
          model: 'claude-opus-5',
          // 1024, pas 200 : Opus 5 consomme une partie du budget max_tokens en "thinking" avant
          // de répondre (mesuré : 271 tokens de réflexion pour une réponse finale de 16 tokens),
          // donc 200 risquait de couper la réponse avant même le bloc texte. Repéré le 04/10/2026.
          max_tokens: 1024,
          messages: [{
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: mediaType, data: imageBase64 } },
              { type: 'text', text: prompt },
            ],
          }],
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (!res.ok) {
      return new Response(JSON.stringify({ name: null }), { headers: JSON_HEADERS });
    }
    const json = await res.json();
    // Opus 5 réfléchit ("thinking") avant de répondre même sans le demander explicitement —
    // ça insère un 1er bloc de contenu de type "thinking" (sans champ .text) AVANT le bloc
    // texte réel. Chercher le bloc "text" plutôt que supposer content[0] : repéré le 04/10/2026,
    // cause du "pas trouvée" systématique malgré une lecture correcte côté modèle (vérifié en
    // direct : Claude lisait bien "Auer Weisse", mais ce code recevait toujours une chaîne vide).
    const textBlock = (Array.isArray(json?.content) ? json.content : []).find((b: any) => b?.type === 'text');
    const raw = (textBlock?.text ?? '').trim();
    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    let parsed: any = null;
    try { parsed = JSON.parse(cleaned); } catch { /* réponse non-JSON, traitée comme non lue */ }
    const name = parsed && typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : null;
    return new Response(JSON.stringify({ name }), { headers: JSON_HEADERS });
  } catch {
    return new Response(JSON.stringify({ name: null }), { headers: JSON_HEADERS });
  }
});
