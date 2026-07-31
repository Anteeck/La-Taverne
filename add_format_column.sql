-- Ajouter la colonne format dans user_ratings
ALTER TABLE user_ratings
  ADD COLUMN IF NOT EXISTS format TEXT CHECK (format IN ('bottle', 'can', 'draft'));
