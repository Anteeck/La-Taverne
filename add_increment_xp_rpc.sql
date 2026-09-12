-- Corrige un bug d'écriture non-atomique de l'XP (lecture-puis-écriture depuis le client
-- dans checkAndAwardQuests/checkAndAwardMonthlyQuests/revokeMonthlyQuestXPIfNeeded) :
-- deux appels concurrents (deux appareils sur le même compte, ou une simple course locale)
-- pouvaient lire la même valeur de départ et perdre l'un des deux gains d'XP à l'écriture.
--
-- SECURITY DEFINER + vérification explicite auth.uid() = p_user_id : la fonction contourne
-- les policies RLS habituelles, donc elle doit elle-même interdire à un appelant de modifier
-- l'XP de quelqu'un d'autre.

CREATE OR REPLACE FUNCTION increment_xp(p_user_id uuid, p_world_slug text, p_delta int)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  IF p_world_slug = 'whisky' THEN
    UPDATE profiles SET xp_whisky = GREATEST(0, COALESCE(xp_whisky, 0) + p_delta) WHERE id = p_user_id;
  ELSIF p_world_slug = 'rum' THEN
    UPDATE profiles SET xp_rum = GREATEST(0, COALESCE(xp_rum, 0) + p_delta) WHERE id = p_user_id;
  ELSE
    UPDATE profiles SET xp_beer = GREATEST(0, COALESCE(xp_beer, 0) + p_delta) WHERE id = p_user_id;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION increment_xp(uuid, text, int) TO authenticated;
