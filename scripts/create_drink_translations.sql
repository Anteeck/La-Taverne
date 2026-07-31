-- ============================================================
-- TABLE drink_translations
-- ============================================================
CREATE TABLE IF NOT EXISTS drink_translations (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  drink_id    UUID NOT NULL REFERENCES drinks(id) ON DELETE CASCADE,
  lang        TEXT NOT NULL,
  description TEXT NOT NULL,
  UNIQUE(drink_id, lang)
);

-- Index pour les lookups fréquents
CREATE INDEX IF NOT EXISTS idx_drink_translations_drink_lang
  ON drink_translations(drink_id, lang);

-- RLS
ALTER TABLE drink_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read drink_translations"
  ON drink_translations FOR SELECT
  USING (true);

CREATE POLICY "Auth insert drink_translations"
  ON drink_translations FOR INSERT
  TO authenticated
  WITH CHECK (true);
