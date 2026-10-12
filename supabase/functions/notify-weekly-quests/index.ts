// @ts-nocheck
// Appelée uniquement par le cron Postgres (weekly_quest_cron.sql), avec la service_role
// key en Authorization header. Sans la vérification ci-dessous, n'importe qui connaissant
// juste l'URL de cette fonction (la clé anon publique suffit à passer verify_jwt, elle est
// extractible de l'APK) pourrait déclencher un envoi de notification push à TOUS les
// utilisateurs, à volonté — d'où la comparaison explicite avec la service_role key.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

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

Deno.serve(async (req) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!timingSafeEqual(authHeader, `Bearer ${serviceKey}`)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  const body = await req.json().catch(() => ({}));
  const type: 'weekly' | 'monthly' | 'reminder' = body.type ?? 'weekly';

  // Un seul texte en dur (français) pour tous les utilisateurs jusqu'ici, quelle que soit leur
  // langue choisie dans l'app — profiles.lang n'existait même pas côté serveur avant ça (voir
  // add_profile_lang_column.sql). Seuls fr/en sont réellement sélectionnables dans l'app
  // (ACTIVE_LANG_CODES) : toute autre valeur (ou lang absent, comptes pas encore resynchronisés
  // après la migration) retombe sur fr. Audit du 10/09/2026.
  const NOTIF_BODY: Record<string, { weekly: string; monthly: string; reminder: string }> = {
    fr: {
      weekly: 'Tes quêtes hebdomadaires ont été mises à jour. Bonne dégustation !',
      monthly: 'Tes quêtes mensuelles ont été mises à jour. Bonne dégustation !',
      reminder: "N'oublie pas d'agrandir ta collection ce soir ! 🍺",
    },
    en: {
      weekly: 'Your weekly quests have been updated. Happy tasting!',
      monthly: 'Your monthly quests have been updated. Happy tasting!',
      reminder: "Don't forget to grow your collection tonight! 🍺",
    },
  };

  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('push_token, lang')
    .not('push_token', 'is', null);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  const messages = (profiles as { push_token: string | null; lang: string | null }[])
    .filter((p) => !!p.push_token && p.push_token.startsWith('ExponentPushToken'))
    .map((p) => ({
      to: p.push_token as string,
      title: '⚔️ La Taverne',
      body: (NOTIF_BODY[p.lang ?? 'fr'] ?? NOTIF_BODY.fr)[type],
      sound: 'default',
      channelId: 'default',
    }));

  if (messages.length === 0) {
    return new Response(JSON.stringify({ sent: 0 }));
  }

  // Expo accepts max 100 messages per request
  const chunks: typeof messages[] = [];
  for (let i = 0; i < messages.length; i += 100) {
    chunks.push(messages.slice(i, i + 100));
  }

  let totalSent = 0;
  for (const chunk of chunks) {
    const res = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(chunk),
    });
    if (res.ok) totalSent += chunk.length;
  }

  return new Response(JSON.stringify({ sent: totalSent, type }));
});
