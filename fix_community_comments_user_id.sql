-- get_community_comments identifiait "mon commentaire" par égalité de texte côté
-- client (deux utilisateurs différents écrivant le même commentaire, ex. "Très
-- bon !", se voyaient mutuellement le bouton "supprimer" au lieu de "signaler").
-- Ajoute user_id au résultat pour que le client compare par identité réelle.
DROP FUNCTION IF EXISTS get_community_comments(uuid);
CREATE OR REPLACE FUNCTION get_community_comments(p_drink_id uuid)
RETURNS TABLE(rating numeric, comment text, created_at timestamptz, pseudo text, user_id uuid) AS $$
  SELECT
    (SELECT ROUND(AVG(ur2.rating)::numeric, 1)
     FROM user_ratings ur2
     WHERE ur2.user_id = ur.user_id AND ur2.drink_id = p_drink_id) AS rating,
    ur.comment,
    ur.updated_at AS created_at,
    p.pseudo,
    ur.user_id
  FROM user_ratings ur
  LEFT JOIN profiles p ON p.id = ur.user_id
  WHERE ur.drink_id = p_drink_id AND ur.comment IS NOT NULL
  ORDER BY ur.updated_at DESC;
$$ LANGUAGE sql STABLE;
