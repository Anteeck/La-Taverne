ALTER TABLE user_ratings
  ADD COLUMN IF NOT EXISTS drink_age TEXT;
