// @ts-nocheck
// Reçoit les webhooks RevenueCat (achat, renouvellement, annulation, expiration,
// remboursement...) et met à jour profiles.has_subscription/subscription_plan
// depuis le serveur, en revérifiant l'état réel auprès de l'API RevenueCat
// plutôt que de faire confiance au contenu du webhook seul.
//
// À configurer dans RevenueCat (Project settings > Integrations > Webhooks) :
//   URL = https://<projet>.supabase.co/functions/v1/revenuecat-webhook
//   Authorization header value = même valeur que le secret REVENUECAT_WEBHOOK_SECRET
//
// Secrets à définir sur ce projet Supabase (Edge Functions > Secrets) :
//   REVENUECAT_WEBHOOK_SECRET = une chaîne aléatoire choisie par toi
//   REVENUECAT_SECRET_KEY     = la "Secret API key" RevenueCat (PAS la clé publique appl_...)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const RC_ENTITLEMENTS = ['all', 'extra', 'current'] as const;

// Même ordre que les niveaux du groupe d'abonnement App Store/Play : sert à détecter une
// descente de niveau (ex. Les 3 Mondes -> Extra/Current) ci-dessous.
const PLAN_RANK: Record<string, number> = { current: 1, extra: 2, all: 3 };

// Comparaison en temps constant : un `!==` normal s'arrête au premier caractère différent,
// ce qui laisse fuir (en théorie, via des mesures de timing répétées) combien de caractères
// du secret sont déjà corrects. On accumule le XOR de tous les octets sans jamais sortir tôt.
function timingSafeEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) diff |= aBytes[i] ^ bBytes[i];
  return diff === 0;
}

async function fetchActivePlan(appUserId: string, secretKey: string) {
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    // Sans timeout, une API RevenueCat lente/muette bloquerait cette fonction jusqu'au
    // timeout de la plateforme, faisant échouer inutilement des retries de webhook.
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
  const expectedSecret = Deno.env.get('REVENUECAT_WEBHOOK_SECRET');
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!expectedSecret || !timingSafeEqual(authHeader, `Bearer ${expectedSecret}`)) {
    return new Response('Unauthorized', { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const appUserId: string | undefined = body?.event?.app_user_id;
  if (!appUserId) {
    return new Response(JSON.stringify({ ok: true, skipped: 'no app_user_id' }));
  }

  const rcSecretKey = Deno.env.get('REVENUECAT_SECRET_KEY')!;
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  try {
    const { plan, hasAll } = await fetchActivePlan(appUserId, rcSecretKey);
    // Plan précédent lu AVANT d'écraser la ligne : sert à détecter une descente de niveau
    // (ex. Les 3 Mondes -> Extra/Current) ci-dessous.
    const { data: existingProfile } = await supabase.from('profiles').select('subscription_plan').eq('id', appUserId).single();
    const previousPlan = existingProfile?.subscription_plan ?? null;
    const isDowngrade = !!previousPlan && !!plan && PLAN_RANK[plan] < PLAN_RANK[previousPlan];

    // Même règle que sync-subscription.ts : extra_world n'a de sens que tant que 'extra' reste
    // actif — on l'efface dès que le plan change, pour qu'un futur réabonnement redemande le
    // choix plutôt que de restaurer l'ancien monde bonus silencieusement. Décision utilisateur
    // du 11/09/2026. Important ici en particulier : ce webhook est le seul point qui capte une
    // expiration/désinscription survenue app fermée (sync-subscription n'agit qu'à l'ouverture).
    const updatePayload: Record<string, unknown> = { subscription_plan: plan, has_subscription: hasAll };
    if (isDowngrade) {
      // On efface aussi chosen_world (pas seulement extra_world) : WorldSelectionScreen détecte
      // les deux champs vides et fait choisir 2 mondes (Extra) ou 1 seul (Current) sur les 3,
      // plutôt que de présumer lesquels des mondes déjà débloqués l'utilisateur veut garder.
      updatePayload.chosen_world = null;
      updatePayload.extra_world = null;
    } else if (plan !== 'extra') {
      updatePayload.extra_world = null;
    }
    const { error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', appUserId);
    if (error) {
      console.error('revenuecat-webhook profiles update error:', error.message);
      return new Response(JSON.stringify({ error: 'update failed' }), { status: 500 });
    }
    return new Response(JSON.stringify({ ok: true, appUserId, plan }));
  } catch (e) {
    console.error('revenuecat-webhook error:', e);
    return new Response(JSON.stringify({ error: 'internal error' }), { status: 500 });
  }
});
