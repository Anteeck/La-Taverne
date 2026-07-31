-- ============================================================
-- SEED translations FR (copie depuis drinks.description)
-- ============================================================
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fr', description FROM drinks
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
