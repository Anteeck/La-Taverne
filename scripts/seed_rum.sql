-- ============================================================
-- MIGRATION
-- ============================================================
ALTER TABLE drinks ADD COLUMN IF NOT EXISTS search_name TEXT;

-- ============================================================
-- SUPPRESSION et RÉIMPORT
-- ============================================================
DELETE FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'rum');

INSERT INTO drinks (world_id, category, name, search_name, brand, type, abv, country, description, image_url)
VALUES
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Havana Club 3 ans', 'Havana Club 3 ans', 'Havana Club', 'Rhum blanc cubain', 40.0, 'Cuba',
  '100% élaboré et vieilli à Cuba à partir de mélasses de canne à sucre locales. Nez : bouquet doux avec touches de chêne, mélasse et canne à sucre. Bouche bien équilibrée et complexe : saveur sucrée, douce et fruitée avec une légère note d''agrumes. Idéal pour Mojito et Daiquiri.',
  'https://images.openfoodfacts.org/images/products/801/660/000/5735/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Havana Club 7 ans', 'Havana Club 7 ans', 'Havana Club', 'Rhum ambré cubain', 40.0, 'Cuba',
  'Vieilli en fûts ex-bourbon, ce rhum révèle les saveurs du terroir cubain : tabac aromatique, fruits tropicaux sucrés, mélasse, épices et vanille issus du vieillissement continu. Nez exceptionnel et délicat avec notes de cacao, vanille, cèdre et tabac doux. Bouche intense, ronde et veloutée.',
  'https://images.openfoodfacts.org/images/products/801/660/000/5698/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Diplomatico Reserva Exclusiva', 'Diplomatico Reserva Exclusiva', 'Diplomático', 'Rhum ambré vénézuélien', 40.0, 'Venezuela',
  'Assemblage élégant de réserves de rhums vieillis jusqu''à 12 ans, principalement en pot still et alambic batch. Nez : écorce d''orange, toffee et réglisse. Bouche : notes de fudge, chêne et vanille pour une finale longue et persistante. N°1 mondial en volume dans la catégorie super premium.',
  'https://images.openfoodfacts.org/images/products/759/002/001/0014/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Appleton Estate 12 ans', 'Appleton Estate 12 ans', 'Appleton Estate', 'Rhum jamaïcain', 43.0, 'Jamaïque',
  'Assemblage de rhums pot still et colonne vieillis minimum 12 ans au climat tropical jamaïcain, eau filtrée sur calcaire, sans arômes ajoutés. Nez : chêne toasté, fruits secs et noisette. Bouche : cacao intense, mélasse, écorce d''orange, vanille riche et touches de café. Finale longue et amère-douce.',
  'https://images.openfoodfacts.org/images/products/500/000/700/7640/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Rhum Clément VSOP', 'Rhum Clément VSOP', 'Clément', 'Rhum agricole vieux AOC Martinique', 40.0, 'Martinique',
  'Rhum agricole AOC Martinique distillé à partir de jus de canne fraîche, vieilli 4 ans en fûts ex-bourbon et chêne français. Nez : mocha, cacao, orange confite et gousse de vanille. Bouche très douce et équilibrée, notes envahissantes de vanille boisée et noix de coco toastée.',
  'https://images.openfoodfacts.org/images/products/384/040/001/0065/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Rhum J.M Blanc 50', 'Rhum J.M Blanc 50', 'J.M', 'Rhum agricole blanc AOC Martinique', 50.0, 'Martinique',
  'Rhum agricole blanc AOC Martinique, distillé en colonne type Savalle à partir de jus de cannes cultivées sur les flancs du mont Pelée. Nez : citron vert frais, miel, fleur de canne et poivre blanc. Bouche onctueux et généreux. Vif, floral et fruité, idéal en Ti''Punch.',
  'https://images.openfoodfacts.org/images/products/384/040/000/0044/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Plantation 3 Stars', 'Plantation 3 Stars', 'Plantation', 'Rhum blanc assemblage', 41.2, 'Barbade / Jamaïque / Trinidad',
  'Hommage aux 3 grands terroirs caribéens : Barbade (richesse), Trinité (finesse) et Jamaïque (structure). Nez : sucre brun délicat, miel, grain de café, épices de pâtisserie, vanille et clou de girofle. Bouche biscuitée, douce-amère et légère. Finale rapide et raffinée. Parfait pour le Daiquiri.',
  'https://images.openfoodfacts.org/images/products/300/764/100/7151/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Bacardi Carta Blanca', 'Bacardi Carta Blanca', 'Bacardi', 'Rhum blanc léger', 37.5, 'Porto Rico',
  'Rhum léger et aromatique vieilli 1 à 3 ans en fûts de chêne américain, filtré sur charbon de bois pour une pureté et une douceur caractéristiques. Nez : floral et fruité, notes de fleur d''oranger et d''agrumes. Bouche : légère, fruits tropicaux, légère douceur et vanille subtile. Finale nette et fraîche.',
  'https://images.openfoodfacts.org/images/products/501/130/300/3817/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Mount Gay XO', 'Mount Gay XO', 'Mount Gay', 'Rhum extra-vieux de la Barbade', 43.0, 'Barbade',
  'Produit de la plus ancienne distillerie de rhum au monde (1703). Assemblage de rhums vieillis 5 à 17 ans en fûts bourbon, whiskey américain et cognac. Nez : caramel salé, figue rôtie, clou de girofle et chocolat noir. Bouche ronde et complexe. Médaille d''Or San Francisco World Spirits 2025.',
  'https://images.openfoodfacts.org/images/products/502/940/000/4072/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'rum'),
  'rum',
  'Zacapa 23', 'Zacapa 23', 'Ron Zacapa', 'Rhum guatémaltèque Sistema Solera', 40.0, 'Guatemala',
  'Distillé à partir du premier pressage de jus de canne fraîche et vieilli à 2300m d''altitude selon le Sistema Solera dans des fûts ex-bourbon, sherry et Pedro Ximénez. Nez : caramel doux, vanille, cacao, butterscotch, noix de cajou caramélisées. Bouche complexe, généreuse et corsée : fruits secs, abricot, chêne, noix de muscade et tabac.',
  'https://images.openfoodfacts.org/images/products/300/764/100/6048/front_fr.3.400.jpg'
);

-- Nettoyage des notes orphelines
DELETE FROM user_ratings WHERE drink_id NOT IN (SELECT id FROM drinks);
