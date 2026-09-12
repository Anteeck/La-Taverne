-- Corrige throttle_drinks_insert() (voir fix_drinks_insert_hardening.sql du 05/09/2026) :
-- la garde ne testait que auth.role() = 'service_role', pensée pour les appels via clé
-- service_role (Edge Functions). Mais l'éditeur SQL de Supabase Studio exécute en tant que
-- rôle postgres sans JWT du tout : auth.role() et auth.uid() valent NULL, donc la garde ne
-- matchait pas et l'INSERT plantait sur la contrainte NOT NULL de drink_insert_attempts.user_id.
-- Fix : élargir la garde à "pas de session utilisateur authentifiée" (auth.uid() IS NULL),
-- ce qui couvre à la fois service_role ET l'éditeur SQL/postgres — ces deux contextes sont déjà
-- des accès privilégiés (clé service ou compte propriétaire du projet), donc les exempter du
-- débit ne réintroduit pas le vecteur de vandalisme visé par le fix initial (client anon/auth JWT).

CREATE OR REPLACE FUNCTION public.throttle_drinks_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW; -- service_role, éditeur SQL Studio ou tout contexte sans session utilisateur : jamais limité
  END IF;

  INSERT INTO drink_insert_attempts (user_id, attempt_count, window_start)
  VALUES (auth.uid(), 1, now())
  ON CONFLICT (user_id) DO UPDATE SET
    attempt_count = CASE WHEN drink_insert_attempts.window_start < now() - interval '1 hour' THEN 1 ELSE drink_insert_attempts.attempt_count + 1 END,
    window_start   = CASE WHEN drink_insert_attempts.window_start < now() - interval '1 hour' THEN now() ELSE drink_insert_attempts.window_start END
  RETURNING attempt_count INTO v_count;

  IF v_count > 30 THEN
    RAISE EXCEPTION 'Too many drink insertions, try again later';
  END IF;

  RETURN NEW;
END;
$$;
