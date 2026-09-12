-- Remplace le rating par la moyenne de toutes les entrées de l'utilisateur pour ce drink
DROP FUNCTION IF EXISTS get_community_comments(uuid);
CREATE OR REPLACE FUNCTION get_community_comments(p_drink_id uuid)
RETURNS TABLE(rating numeric, comment text, created_at timestamptz, pseudo text) AS $$
  SELECT
    (SELECT ROUND(AVG(ur2.rating)::numeric, 1)
     FROM user_ratings ur2
     WHERE ur2.user_id = ur.user_id AND ur2.drink_id = p_drink_id) AS rating,
    ur.comment,
    ur.created_at,
    p.pseudo
  FROM user_ratings ur
  LEFT JOIN profiles p ON p.id = ur.user_id
  WHERE ur.drink_id = p_drink_id AND ur.comment IS NOT NULL
  ORDER BY ur.created_at DESC;
$$ LANGUAGE sql STABLE;
