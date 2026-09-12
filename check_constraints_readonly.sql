-- Lecture seule : vérifie 2 points soulevés par l'audit RPC (pas de modification).
-- 1) La suppression de compte (delete_user) supprime-t-elle bien en cascade
--    profiles/user_ratings/user_badges/xp_logs etc., ou risque-t-elle de planter/laisser
--    des données orphelines ?
-- 2) profiles.pseudo a-t-il bien une contrainte UNIQUE (empêche 2 comptes avec le même
--    pseudo, y compris en cas d'inscriptions simultanées) ?

SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_schema AS references_schema,
  ccu.table_name AS references_table,
  ccu.column_name AS references_column,
  rc.delete_rule
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
  ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage ccu
  ON tc.constraint_name = ccu.constraint_name AND tc.table_schema = ccu.table_schema
JOIN information_schema.referential_constraints rc
  ON tc.constraint_name = rc.constraint_name AND tc.table_schema = rc.constraint_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND ccu.table_schema = 'auth' AND ccu.table_name = 'users'
ORDER BY tc.table_name;

SELECT tc.table_name, tc.constraint_type, kcu.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
  ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
WHERE tc.table_schema = 'public' AND tc.table_name = 'profiles'
  AND tc.constraint_type IN ('UNIQUE', 'PRIMARY KEY')
ORDER BY tc.constraint_type;
