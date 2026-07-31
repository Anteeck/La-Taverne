-- Colonne pays sur les profils
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS country text;

-- Colonne filtre pays sur les badges
ALTER TABLE badges ADD COLUMN IF NOT EXISTS filter_country text;

-- Badges Belgique – Bière
-- icônes : badge11_beer_belge = assets/badges_beer/Belgique/Badge11_beer_belge.png
--           badge12_beer_belge = assets/badges_beer/Belgique/Badge12_beer_belge.png
INSERT INTO badges (name, description, icon, trigger_type, trigger_value, filter_country) VALUES
  ('Amant de la Bière',   'Découvre 5 bières belges',      'badge11_beer_belge', 'home_country',  5, 'Belgique'),
  ('Maître Brasseur',     'Découvre 10 bières belges',     'badge12_beer_belge', 'home_country', 10, 'Belgique');

-- Badges France – Bière (déjà existants sous le nom Patriotes / Ambassadeur)
-- Mettre à jour leur filter_country pour les réserver aux utilisateurs français :
-- UPDATE badges SET filter_country = 'France' WHERE name IN ('Patriotes', 'Ambassadeur');
