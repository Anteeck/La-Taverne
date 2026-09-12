-- Vérification rapide : la colonne lang existe-t-elle bien sur profiles ?
-- (add_profile_lang_column.sql a-t-il été exécuté ?)
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'lang';
