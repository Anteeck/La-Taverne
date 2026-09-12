-- Corrige le trigger contact_messages -> notify-contact-message, qui répondait 401 en boucle
-- (visible uniquement dans l'onglet "Invocations" de la fonction, jamais dans "Logs" — piège
-- déjà documenté pour comment_reports_notify). supabase_functions.http_request() n'ajoute
-- JAMAIS l'en-tête Authorization tout seul : la clé doit être collée à la main ci-dessous.
--
-- 1) Remplace <SECRET_KEY> par ta clé secrète actuelle : Project Settings → API Keys →
--    Secret keys → default (icône œil pour la révéler).
-- 2) Exécute ce script dans le SQL Editor.
-- 3) Une fois exécuté, RETIRE la clé de ce fichier (ne jamais la laisser en clair dans un
--    fichier versionné) — remets <SECRET_KEY> ou supprime simplement le fichier.

-- Supprime tout trigger existant sur contact_messages (quel que soit son nom actuel, y
-- compris s'il a été mal recréé/dupliqué) avant d'en recréer un propre.
DO $$
DECLARE
  trig record;
BEGIN
  FOR trig IN
    SELECT trigger_name FROM information_schema.triggers
    WHERE event_object_table = 'contact_messages'
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.contact_messages', trig.trigger_name);
  END LOOP;
END $$;

CREATE TRIGGER "contact_messages_notify"
AFTER INSERT ON public.contact_messages
FOR EACH ROW EXECUTE FUNCTION supabase_functions.http_request(
  'https://lcclkidaezrpnxmbwwqe.supabase.co/functions/v1/notify-contact-message',
  'POST',
  '{"Content-type":"application/json","Authorization":"Bearer <SECRET_KEY>"}',
  '{}',
  '5000'
);
