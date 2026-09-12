-- Faille trouvée en audit (RPC public.get_email_by_pseudo) : aucune vérification
-- d'authentification ni de limite d'appels. Vérifié en direct : un appel avec la seule
-- clé anon, sans aucune connexion, réussit (HTTP 200). Combiné à get_community_comments
-- qui expose publiquement le pseudo de chaque utilisateur ayant commenté une boisson,
-- n'importe qui pouvait scripter une boucle pour désanonymiser les emails de tous les
-- utilisateurs (fuite de données personnelles à grande échelle, sans jamais se connecter).
--
-- Fix : deux limites de débit (throttling), sans casser le cas légitime (résoudre SON
-- PROPRE pseudo en email avant de se connecter) :
--   1) Par pseudo : max 5 tentatives / 24h glissantes — un usage légitime ne cherche son
--      propre pseudo qu'une ou deux fois dans sa vie, cette limite ne le gêne jamais.
--   2) Globale : max 100 tentatives / heure glissante, tous pseudos confondus — bloque un
--      balayage automatisé sur beaucoup de pseudos DIFFÉRENTS, que la limite par pseudo
--      seule ne peut pas empêcher (elle ne protège qu'une cible répétée, pas un scan large).
-- Les deux compteurs sont mis à jour de façon atomique (un seul UPDATE/INSERT...RETURNING
-- chacun), donc pas de race entre deux appels concurrents sur le même pseudo/la même fenêtre.

CREATE TABLE IF NOT EXISTS pseudo_lookup_attempts (
  pseudo text PRIMARY KEY,
  attempt_count integer NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pseudo_lookup_global (
  id int PRIMARY KEY DEFAULT 1,
  attempt_count integer NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now()
);
INSERT INTO pseudo_lookup_global (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.get_email_by_pseudo(p_pseudo text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email text;
  v_pseudo_count integer;
  v_global_count integer;
BEGIN
  -- Limite globale (1h glissante)
  UPDATE pseudo_lookup_global
  SET attempt_count = CASE WHEN window_start < now() - interval '1 hour' THEN 1 ELSE attempt_count + 1 END,
      window_start   = CASE WHEN window_start < now() - interval '1 hour' THEN now() ELSE window_start END
  WHERE id = 1
  RETURNING attempt_count INTO v_global_count;

  IF v_global_count > 100 THEN
    RAISE EXCEPTION 'Too many attempts, try again later';
  END IF;

  -- Limite par pseudo (24h glissantes)
  INSERT INTO pseudo_lookup_attempts (pseudo, attempt_count, window_start)
  VALUES (p_pseudo, 1, now())
  ON CONFLICT (pseudo) DO UPDATE SET
    attempt_count = CASE WHEN pseudo_lookup_attempts.window_start < now() - interval '24 hours' THEN 1 ELSE pseudo_lookup_attempts.attempt_count + 1 END,
    window_start   = CASE WHEN pseudo_lookup_attempts.window_start < now() - interval '24 hours' THEN now() ELSE pseudo_lookup_attempts.window_start END
  RETURNING attempt_count INTO v_pseudo_count;

  IF v_pseudo_count > 5 THEN
    RAISE EXCEPTION 'Too many attempts for this pseudo, try again later';
  END IF;

  SELECT u.email INTO v_email FROM auth.users u
  JOIN profiles p ON p.id = u.id
  WHERE p.pseudo = p_pseudo
  LIMIT 1;

  RETURN v_email;
END;
$function$;

GRANT EXECUTE ON FUNCTION public.get_email_by_pseudo(text) TO anon, authenticated;
