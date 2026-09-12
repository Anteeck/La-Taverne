-- Lecture seule : liste toutes les tables du schéma public qui ont une colonne
-- plausiblement liée à un utilisateur (user_id, ou id pour profiles) — sert à préparer
-- un delete_user() qui efface vraiment toutes les données au lieu de laisser des
-- lignes orphelines derrière lui.
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (column_name = 'user_id' OR (table_name = 'profiles' AND column_name = 'id'))
ORDER BY table_name;
