-- Corrige 2 bugs liés trouvés dans l'audit complet du code (CollectionScreen.tsx,
-- removeFromCollection) :
--
-- 1) Le flag "déjà récompensé cette semaine" (weekly_rewarded_<world>_<user>)
--    n'existait qu'en AsyncStorage, jamais synchronisé sur Supabase — contrairement
--    au même mécanisme déjà corrigé pour les quêtes mensuelles. Une suppression
--    faite depuis un autre appareil (ou après réinstallation) ne retrouvait pas ce
--    flag, donc ne retirait jamais les 30 XP hebdo bonus, laissant de l'XP fantôme.
--    Fix : on ajoute une colonne rewarded_ids sur weekly_quest_picks (déjà utilisée
--    pour synchroniser le tirage de la semaine) pour y stocker aussi les IDs déjà
--    récompensés.
--
-- 2) La suppression d'une boisson faisait 2 écritures séparées (DELETE user_ratings
--    puis UPDATE profiles pour l'XP) sans rollback : si la 2e écriture échouait
--    (coupure réseau), la boisson disparaissait de la collection mais l'XP restait
--    crédité pour toujours. Fix : une fonction Postgres qui fait les deux dans UNE
--    seule transaction — soit les deux réussissent, soit aucune des deux n'a lieu.

ALTER TABLE weekly_quest_picks ADD COLUMN IF NOT EXISTS rewarded_ids jsonb NOT NULL DEFAULT '[]'::jsonb;
-- Permet de mettre à jour rewarded_ids seul (sans repasser "picks") sans jamais
-- risquer une violation NOT NULL si aucune ligne n'existe encore pour cette semaine.
ALTER TABLE weekly_quest_picks ALTER COLUMN picks SET DEFAULT '[]'::jsonb;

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
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  DELETE FROM user_ratings WHERE user_id = v_user_id AND drink_id = p_drink_id;

  IF p_world_slug = 'whisky' THEN
    UPDATE profiles SET xp_whisky = GREATEST(0, xp_whisky - p_xp_to_remove) WHERE id = v_user_id;
  ELSIF p_world_slug = 'rum' THEN
    UPDATE profiles SET xp_rum = GREATEST(0, xp_rum - p_xp_to_remove) WHERE id = v_user_id;
  ELSE
    UPDATE profiles SET xp_beer = GREATEST(0, xp_beer - p_xp_to_remove) WHERE id = v_user_id;
  END IF;
END;
$$;
