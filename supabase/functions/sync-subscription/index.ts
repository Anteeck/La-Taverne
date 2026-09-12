// @ts-nocheck
// Appelée par l'app juste après un achat/restauration RevenueCat, pour ne pas
// attendre le délai du webhook avant de débloquer l'accès. Le client envoie
// juste son jeton de session (automatique via supabase.functions.invoke) —
// jamais un userId choisi par lui — et cette fonction revérifie l'état réel
// de l'abonnement auprès de RevenueCat avant d'écrire quoi que ce soit.
//
// Secret à définir sur ce projet Supabase (Edge Functions > Secrets) :
//   REVENUECAT_SECRET_KEY = la "Secret API key" RevenueCat (PAS la clé publique appl_...)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Sans ce header, supabase-js (functions.invoke côté client) ne parse pas le corps de la
// réponse en objet — requestServerSync() lirait alors `data?.plan` sur du texte brut au
// lieu d'un objet, et ne verrait jamais le plan synchronisé.
const JSON_HEADERS = { 'Content-Type': 'application/json' };

const RC_ENTITLEMENTS = ['all', 'extra', 'current'] as const;

// Même ordre que les niveaux du groupe d'abonnement App Store/Play : sert à détecter une
// descente de niveau (ex. Les 3 Mondes -> Extra/Current) ci-dessous.
const PLAN_RANK: Record<string, number> = { current: 1, extra: 2, all: 3 };

async function fetchActivePlan(appUserId: string, secretKey: string) {
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    // Sans timeout, une API RevenueCat lente/muette bloquerait cette fonction jusqu'au
    // timeout de la plateforme — gênant en particulier ici, appelée juste après un paiement,
    // l'utilisateur attend une réponse immédiate.
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`RevenueCat API error: ${res.status}`);
  const json = await res.json();
  const entitlements = json?.subscriber?.entitlements ?? {};
  const now = Date.now();
  const isActive = (id: string) => {
    const e = entitlements[id];
    if (!e) return false;
    if (!e.expires_date) return true;
    return new Date(e.expires_date).getTime() > now;
  };
  for (const id of RC_ENTITLEMENTS) {
    if (isActive(id)) return { plan: id, hasAll: id === 'all' };
  }
  return { plan: null as string | null, hasAll: false };
}

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization') ?? '';
  const jwt = authHeader.replace('Bearer ', '');
  if (!jwt) return new Response('Unauthorized', { status: 401 });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  // Résout l'identité du caller à partir de SON jeton vérifié — jamais d'un
  // userId envoyé dans le body, qui pourrait être celui de quelqu'un d'autre.
  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await authClient.auth.getUser(jwt);
  if (userErr || !userData?.user) {
    return new Response('Unauthorized', { status: 401 });
  }
  const userId = userData.user.id;

  const rcSecretKey = Deno.env.get('REVENUECAT_SECRET_KEY')!;
  const supabase = createClient(supabaseUrl, serviceKey);

  try {
    const { plan, hasAll } = await fetchActivePlan(userId, rcSecretKey);
    // Plan précédent lu AVANT d'écraser la ligne : sert à détecter une descente de niveau
    // (ex. Les 3 Mondes -> Extra/Current) ci-dessous. Best-effort : une erreur ici ne doit pas
    // empêcher la synchro normale du plan, juste faire retomber sur le comportement non-downgrade.
    const { data: existingProfile } = await supabase.from('profiles').select('subscription_plan').eq('id', userId).single();
    const previousPlan = existingProfile?.subscription_plan ?? null;
    const isDowngrade = !!previousPlan && !!plan && PLAN_RANK[plan] < PLAN_RANK[previousPlan];

    const updatePayload: Record<string, unknown> = { subscription_plan: plan, has_subscription: hasAll };
    if (isDowngrade) {
      // On efface chosen_world ET extra_world plutôt que de présumer lesquels des mondes déjà
      // débloqués l'utilisateur veut garder — WorldSelectionScreen détecte ces deux champs vides
      // et fait choisir à nouveau (2 mondes si Extra, 1 seul si Current). Demandé le 11/09/2026.
      updatePayload.chosen_world = null;
      updatePayload.extra_world = null;
    } else if (plan !== 'extra') {
      // extra_world n'a de sens que TANT QUE le plan 'extra' reste actif — dès qu'il change
      // (désabonnement, expiration, upgrade vers 'all'...), on l'efface pour qu'un futur
      // réabonnement à 'extra' redemande le choix du monde bonus au lieu de restaurer
      // silencieusement l'ancien. Décision utilisateur du 11/09/2026 (choix définitif tant que
      // l'abonnement reste actif, mais réinitialisable via désabonnement/réabonnement).
      updatePayload.extra_world = null;
    }
    const { error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', userId);
    if (error) {
      // Détail loggé côté serveur uniquement (logs Edge Function) — jamais renvoyé tel quel
      // au client, qui pourrait sinon provoquer volontairement une erreur pour en apprendre
      // plus sur la structure interne (requête Supabase, etc.).
      console.error('sync-subscription profiles update error:', error.message);
      return new Response(JSON.stringify({ error: 'Synchronisation impossible pour le moment.' }), { status: 500, headers: JSON_HEADERS });
    }
    return new Response(JSON.stringify({ ok: true, plan }), { headers: JSON_HEADERS });
  } catch (e) {
    console.error('sync-subscription error:', e);
    return new Response(JSON.stringify({ error: 'Synchronisation impossible pour le moment.' }), { status: 500, headers: JSON_HEADERS });
  }
});
