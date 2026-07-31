-- Supprime la contrainte unique (user_id, drink_id) pour permettre plusieurs notes par boisson
ALTER TABLE user_ratings DROP CONSTRAINT IF EXISTS user_ratings_user_id_drink_id_key;
