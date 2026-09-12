-- Bug signalé le 12/09/2026 : "je supprime des boissons, aucun xp n'est retiré" alors que le
-- log (xp_logs) affiche bien -50xp.
--
-- Cause : le trigger trg_prevent_client_xp_write (prevent_client_xp_write()) bloque
-- silencieusement toute écriture sur xp_beer/xp_rum/xp_whisky tant que le drapeau de session
-- app.allow_xp_write n'est pas explicitement mis à 'on' par la fonction appelante. increment_xp()
-- (utilisée à l'AJOUT d'une boisson) active bien ce drapeau — mais remove_drink_from_collection()
-- (utilisée à la SUPPRESSION) ne le fait pas : son UPDATE sur les colonnes xp_* est donc annulé
-- silencieusement par le trigger (NEW.xp_* remis à OLD.xp_*), sans erreur remontée au client.
-- La suppression de la note réussit quand même (DELETE FROM user_ratings non concerné par ce
-- trigger), donc l'app croit que tout s'est bien passé et log la baisse d'XP prévue — qui n'a
-- en réalité jamais été appliquée.
--
-- Fix : ajouter le même set_config('app.allow_xp_write', 'on', true) qu'increment_xp(), avant
-- les UPDATE. Le reste de la fonction est inchangé (clamp GREATEST(0, p_xp_to_remove) déjà
-- présent depuis fix_remove_drink_xp_injection.sql).

CREATE OR REPLACE FUNCTION public.remove_drink_from_collection(
  p_drink_id uuid,
  p_world_slug text,
  p_xp_to_remove integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_xp_to_remove integer := GREATEST(0, p_xp_to_remove);
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  DELETE FROM user_ratings WHERE user_id = v_user_id AND drink_id = p_drink_id;

  PERFORM set_config('app.allow_xp_write', 'on', true);

  IF p_world_slug = 'whisky' THEN
    UPDATE profiles SET xp_whisky = GREATEST(0, xp_whisky - v_xp_to_remove) WHERE id = v_user_id;
  ELSIF p_world_slug = 'rum' THEN
    UPDATE profiles SET xp_rum = GREATEST(0, xp_rum - v_xp_to_remove) WHERE id = v_user_id;
  ELSE
    UPDATE profiles SET xp_beer = GREATEST(0, xp_beer - v_xp_to_remove) WHERE id = v_user_id;
  END IF;
END;
$$;

-- Vérification après exécution : supprime une boisson dans l'app puis vérifie que xp_beer/
-- xp_whisky/xp_rum a bien baissé, par exemple :
-- select id, xp_beer, xp_whisky, xp_rum from public.profiles where id = auth.uid();
