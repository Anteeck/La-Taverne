-- Vulnérabilité trouvée dans le 3e audit : remove_drink_from_collection(p_xp_to_remove)
-- ne validait jamais que p_xp_to_remove soit positif. Un client modifié (contournant
-- l'app et appelant le RPC directement) pouvait passer une valeur NÉGATIVE (ex. -100000)
-- pour se créditer de l'XP au lieu d'en retirer, puisque `xp - (négatif)` = addition, et
-- le GREATEST(0, ...) existant ne protège que contre un résultat négatif, pas contre une
-- entrée négative qui produit un résultat positif trop élevé.
--
-- Fix : on clampe p_xp_to_remove à 0 minimum AVANT de le soustraire, donc l'appel ne peut
-- plus jamais faire remonter l'XP, quelle que soit la valeur envoyée par le client.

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

  IF p_world_slug = 'whisky' THEN
    UPDATE profiles SET xp_whisky = GREATEST(0, xp_whisky - v_xp_to_remove) WHERE id = v_user_id;
  ELSIF p_world_slug = 'rum' THEN
    UPDATE profiles SET xp_rum = GREATEST(0, xp_rum - v_xp_to_remove) WHERE id = v_user_id;
  ELSE
    UPDATE profiles SET xp_beer = GREATEST(0, xp_beer - v_xp_to_remove) WHERE id = v_user_id;
  END IF;
END;
$$;
