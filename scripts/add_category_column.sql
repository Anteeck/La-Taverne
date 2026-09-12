-- ============================================================
-- Ajout de la colonne category dans drinks
-- ============================================================
ALTER TABLE drinks
  ADD COLUMN IF NOT EXISTS category TEXT;

-- Remplissage à partir du slug du monde associé
UPDATE drinks
SET category = worlds.slug
FROM worlds
WHERE drinks.world_id = worlds.id;

-- Contrainte pour n'accepter que les valeurs connues
ALTER TABLE drinks DROP CONSTRAINT IF EXISTS drinks_category_check;
ALTER TABLE drinks
  ADD CONSTRAINT drinks_category_check
  CHECK (category IN ('beer', 'whisky', 'rum'));

-- Rendre la colonne obligatoire maintenant qu'elle est peuplée
ALTER TABLE drinks
  ALTER COLUMN category SET NOT NULL;
