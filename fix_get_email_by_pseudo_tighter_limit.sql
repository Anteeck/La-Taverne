-- Trouvé par l'audit du 05/09/2026 : même après le throttling déjà en place (voir
-- fix_get_email_by_pseudo_rate_limit.sql), la limite globale de 100 tentatives/heure permet
-- encore à un script de désanonymiser jusqu'à ~2400 pseudos/jour (100 × 24h) en changeant de
-- pseudo ciblé à chaque appel — la limite par pseudo (5/24h) ne protège qu'une cible répétée,
-- pas un balayage large sur des pseudos différents.
--
-- Fix : limite globale resserrée à 20/heure (au lieu de 100). Reste largement suffisant pour
-- l'usage légitime réel de cette fonction (résoudre SON PROPRE pseudo en email, une fois, au
-- moment de se connecter) même en cas de pic simultané de connexions — pour une petite appli,
-- 20 connexions par pseudo en une heure serait déjà un pic très inhabituel. Réduit le volume
-- exploitable à ~480 pseudos/jour au lieu de ~2400, sans éliminer totalement le risque : fermer
-- complètement cette fuite demanderait de retirer la connexion par pseudo (email uniquement)
-- ou d'ajouter un CAPTCHA, ce qui est une décision produit distincte, pas appliquée ici.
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

  IF v_global_count > 20 THEN
    RAISE EXCEPTION 'Too many attempts, try again later';
  END IF;

  -- Limite par pseudo (24h glissantes) — inchangée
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
