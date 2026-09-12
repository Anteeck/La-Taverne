-- Trouvé par l'audit du 07/09/2026 : contact_messages (déclenche un email à
-- app.lataverne@gmail.com, cf. project_moderation_email_notifications) et comment_reports
-- (idem) sont insérables sans aucune limite de débit par un compte authentifié — un script
-- pourrait boucler dessus et faire suspendre la boîte Gmail du développeur (trop d'envois en
-- rafale) ou noyer la modération sous de faux signalements. Même pattern que
-- throttle_drinks_insert() (fix_drinks_insert_hardening.sql) : BEFORE INSERT, SECURITY
-- DEFINER, service_role toujours laissé passer, fenêtre glissante d'1h par utilisateur, clé sur
-- auth.uid() (jamais sur la colonne user_id/reporter_id fournie par le client). Audit du
-- 10/09/2026.

-- 1) contact_messages : déclenche un envoi d'email (coût externe + risque de suspension du
--    compte Gmail en cas de rafale) — limite basse : 5 messages / heure glissante / utilisateur,
--    largement suffisant pour un usage légitime (un formulaire de contact n'est pas censé être
--    spammé par un utilisateur normal).
CREATE TABLE IF NOT EXISTS contact_message_attempts (
  user_id uuid PRIMARY KEY,
  attempt_count integer NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.throttle_contact_messages_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count integer;
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  INSERT INTO contact_message_attempts (user_id, attempt_count, window_start)
  VALUES (auth.uid(), 1, now())
  ON CONFLICT (user_id) DO UPDATE SET
    attempt_count = CASE WHEN contact_message_attempts.window_start < now() - interval '1 hour' THEN 1 ELSE contact_message_attempts.attempt_count + 1 END,
    window_start   = CASE WHEN contact_message_attempts.window_start < now() - interval '1 hour' THEN now() ELSE contact_message_attempts.window_start END
  RETURNING attempt_count INTO v_count;

  IF v_count > 5 THEN
    RAISE EXCEPTION 'Too many contact messages, try again later';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_throttle_contact_messages_insert ON public.contact_messages;
CREATE TRIGGER trg_throttle_contact_messages_insert
BEFORE INSERT ON public.contact_messages
FOR EACH ROW
EXECUTE FUNCTION public.throttle_contact_messages_insert();

-- 2) comment_reports : coût plus faible (pas de pièce jointe, mais déclenche quand même un
--    email de modération) — limite plus large : 20 signalements / heure glissante / utilisateur,
--    pour ne pas gêner un utilisateur qui parcourt beaucoup de fiches en signalant plusieurs
--    commentaires légitimement problématiques dans la même session.
CREATE TABLE IF NOT EXISTS comment_report_attempts (
  user_id uuid PRIMARY KEY,
  attempt_count integer NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.throttle_comment_reports_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count integer;
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  INSERT INTO comment_report_attempts (user_id, attempt_count, window_start)
  VALUES (auth.uid(), 1, now())
  ON CONFLICT (user_id) DO UPDATE SET
    attempt_count = CASE WHEN comment_report_attempts.window_start < now() - interval '1 hour' THEN 1 ELSE comment_report_attempts.attempt_count + 1 END,
    window_start   = CASE WHEN comment_report_attempts.window_start < now() - interval '1 hour' THEN now() ELSE comment_report_attempts.window_start END
  RETURNING attempt_count INTO v_count;

  IF v_count > 20 THEN
    RAISE EXCEPTION 'Too many comment reports, try again later';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_throttle_comment_reports_insert ON public.comment_reports;
CREATE TRIGGER trg_throttle_comment_reports_insert
BEFORE INSERT ON public.comment_reports
FOR EACH ROW
EXECUTE FUNCTION public.throttle_comment_reports_insert();
