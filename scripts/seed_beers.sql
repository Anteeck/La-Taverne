-- ============================================================
-- MIGRATION
-- ============================================================
ALTER TABLE drinks ADD COLUMN IF NOT EXISTS search_name TEXT;

-- ============================================================
-- SUPPRESSION et RÉIMPORT
-- ============================================================
DELETE FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'beer');

INSERT INTO drinks (world_id, category, name, search_name, brand, type, abv, country, description, image_url)
VALUES
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'La Chouffe Blonde', 'La Chouffe Blonde', 'd''Achouffe', 'Blonde forte', 8.0, 'Belgique',
  'Blonde artisanale refermentée en bouteille, notes d''agrumes, coriandre et levure.',
  'https://images.openfoodfacts.org/images/products/541/076/910/0081/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Leffe Blonde', 'Leffe Blonde', 'Leffe', 'Abbaye / Blonde', 6.6, 'Belgique',
  'Bière d''abbaye dorée aux arômes fruités et épicés, légère douceur maltée.',
  'https://images.openfoodfacts.org/images/products/541/022/814/2089/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Hoegaarden Blanche', 'Hoegaarden Blanche', 'Hoegaarden', 'Blanche / Witbier', 4.9, 'Belgique',
  'Bière blanche non filtrée, notes d''orange et coriandre, très désaltérante.',
  'https://images.openfoodfacts.org/images/products/541/022/814/1785/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Heineken', 'Heineken', 'Heineken', 'Lager / Pilsner', 5.0, 'Pays-Bas',
  'Lager fraîche et légèrement amère, icône de la bière internationale.',
  'https://images.openfoodfacts.org/images/products/871/480/031/0427/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Grimbergen Blonde', 'Grimbergen Blonde', 'Grimbergen', 'Abbaye / Blonde', 6.7, 'Belgique',
  'Blonde d''abbaye certifiée, arômes de miel, fruits et houblon floral.',
  'https://images.openfoodfacts.org/images/products/308/021/603/4508/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Chimay Bleue', 'Chimay Bleue', 'Chimay', 'Trappiste / Brune', 9.0, 'Belgique',
  'Grande bière trappiste à la robe acajou, arômes complexes de fruits secs et épices.',
  'https://images.openfoodfacts.org/images/products/541/090/800/0036/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Duvel', 'Duvel', 'Duvel Moortgat', 'Blonde forte', 8.5, 'Belgique',
  'Blonde forte belge à haute fermentation, mousse généreuse et amertume sèche distinctive.',
  'https://images.openfoodfacts.org/images/products/541/168/101/4005/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Tripel Karmeliet', 'Tripel Karmeliet', 'Bosteels', 'Triple', 8.4, 'Belgique',
  'Triple brassée avec trois céréales (orge, froment, avoine), arômes de vanille et fruits.',
  'https://images.openfoodfacts.org/images/products/541/001/305/0082/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Orval', 'Orval', 'Brasserie d''Orval', 'Trappiste / Ambrée', 6.2, 'Belgique',
  'Trappiste unique, refermentée avec des levures sauvages, amertume sèche et fruitée.',
  'https://images.openfoodfacts.org/images/products/541/109/801/0005/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'beer'),
  'beer',
  'Guinness Draught', 'Guinness Draught', 'Guinness', 'Stout', 4.2, 'Irlande',
  'Stout emblématique à la mousse crémeuse, arômes de café et chocolat noir.',
  'https://images.openfoodfacts.org/images/products/501/130/300/9826/front_fr.3.400.jpg'
);

-- Nettoyage des notes orphelines
DELETE FROM user_ratings WHERE drink_id NOT IN (SELECT id FROM drinks);
