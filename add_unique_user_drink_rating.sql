-- Supprime les doublons éventuels (garde le plus récent par paire user_id/drink_id)
DELETE FROM user_ratings
WHERE id NOT IN (
  SELECT DISTINCT ON (user_id, drink_id) id
  FROM user_ratings
  ORDER BY user_id, drink_id, created_at DESC
);

-- Ajoute la contrainte unique
ALTER TABLE user_ratings
  ADD CONSTRAINT user_ratings_user_drink_unique UNIQUE (user_id, drink_id);
