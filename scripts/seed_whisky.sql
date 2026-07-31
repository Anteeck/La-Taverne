-- ============================================================
-- MIGRATION
-- ============================================================
ALTER TABLE drinks ADD COLUMN IF NOT EXISTS search_name TEXT;

-- ============================================================
-- SUPPRESSION et RÉIMPORT
-- ============================================================
DELETE FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'whisky');

INSERT INTO drinks (world_id, category, name, search_name, brand, type, abv, country, description, image_url)
VALUES
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Glenfiddich 12 ans', 'Glenfiddich 12 ans', 'Glenfiddich', 'Single Malt Scotch Speyside', 40.0, 'Écosse',
  'Vieilli en fûts bourbon et sherry. Nez fruité : poire fraîche, pomme verte, miel et vanille. Bouche souple et légèrement crémeuse avec des notes de fruits à noyau, beurre et cannelle. Finale courte et douce.',
  'https://images.openfoodfacts.org/images/products/508/002/170/0014/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Laphroaig 10 ans', 'Laphroaig 10 ans', 'Laphroaig', 'Single Malt Scotch Islay', 40.0, 'Écosse',
  'Single malt tourbé emblématique d''Islay. Nez médicinal avec tourbe, algues marines et miel de Manuka. Bouche douce et aromatique avec notes de toffee, sirop d''érable et chocolat noir. Finale longue et fumée.',
  'https://images.openfoodfacts.org/images/products/508/002/540/0017/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Macallan 12 ans Sherry Oak', 'Macallan 12 ans Sherry Oak', 'The Macallan', 'Single Malt Scotch Speyside', 40.0, 'Écosse',
  'Vieilli en fûts de chêne européen préalablement utilisés pour du sherry de Jerez. Nez : fruits secs, écorce d''orange confite, chêne, gingembre et muscade. Bouche : raisins de Corinthe, sirop de gingembre, cannelle et vanille.',
  'https://images.openfoodfacts.org/images/products/508/007/011/0019/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Johnnie Walker Black Label', 'Johnnie Walker Black Label', 'Johnnie Walker', 'Blended Scotch', 40.0, 'Écosse',
  'Assemblage de whiskies vieilli minimum 12 ans. Nez : fruits tropicaux sombres et vanille. Bouche : notes profondes développées en fûts de chêne avec toffee crémeux. Finale : fumée douce et réchauffante caractéristique de la maison Johnnie Walker.',
  'https://images.openfoodfacts.org/images/products/501/130/300/4005/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Jack Daniel''s Old No.7', 'Jack Daniel''s Old No.7', 'Jack Daniel''s', 'Tennessee Whiskey', 40.0, 'États-Unis',
  'Filtré goutte par goutte à travers 3 mètres de charbon d''érable et vieilli en fûts de chêne blanc neufs. Profil équilibré et rond avec notes de caramel, vanille et bois, souligné par un léger arôme fruité. Consistance remarquable d''une bouteille à l''autre.',
  'https://images.openfoodfacts.org/images/products/082/184/100/1740/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Maker''s Mark', 'Maker''s Mark', 'Maker''s Mark', 'Bourbon Kentucky', 45.0, 'États-Unis',
  'Bourbon de blé (froment rouge d''hiver en lieu du seigle). Nez : caramel doux, vanille, sucre brun et notes florales. Bouche légère et soyeuse avec caramel, vanille et cerises. Finale sèche avec poivre noir et léger fût de chêne.',
  'https://images.openfoodfacts.org/images/products/008/690/500/0013/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Jameson', 'Jameson', 'Jameson', 'Irish Whiskey', 40.0, 'Irlande',
  'Whiskey irlandais triple distillé, assemblage de pot still et grain. Nez : légère touche florale, bois épicé et notes douces. Bouche : équilibre parfait entre épices, noix, vanille et légères notes de sherry. Texture exceptionnellement souple.',
  'https://images.openfoodfacts.org/images/products/501/130/300/3329/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Hibiki Japanese Harmony', 'Hibiki Japanese Harmony', 'Suntory', 'Japanese Blended Whisky', 43.0, 'Japon',
  'Assemblage de malts et grains des distilleries Yamazaki, Hakushu et Chita, vieillis dans 5 types de fûts dont le rare chêne Mizunara. Nez : floral, rose, miel, yuzu et santal. Bouche soyeuse : pêche blanche, abricot, chocolat au lait et épices douces.',
  'https://images.openfoodfacts.org/images/products/400/060/000/1105/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Yamazaki 12 ans', 'Yamazaki 12 ans', 'Suntory', 'Japanese Single Malt', 43.0, 'Japon',
  'Premier single malt japonais, vieilli en fûts américains, espagnols (Oloroso sherry) et chêne japonais Mizunara. Nez : pêche, ananas, pamplemousse et jasmin. Bouche fruitée et épicée : abricot, noix de coco, girofle et incense de chêne Mizunara.',
  'https://images.openfoodfacts.org/images/products/400/060/000/1099/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Oban 14 ans', 'Oban 14 ans', 'Oban', 'Single Malt Scotch West Highland', 43.0, 'Écosse',
  'Single malt côtier emblématique, l''un des Classic Malts de Diageo. Nez : chaud et doux, fruité (fruits à noyau mûrs, cake aux fruits) avec notes de céréales et orange, puis légère salinité et fumée. Bouche dense et enveloppante : pain aux fruits, zeste d''orange, clou de girofle et pomme verte. Finale longue, tannins de chocolat noir.',
  'https://images.openfoodfacts.org/images/products/508/003/290/0014/front_fr.3.400.jpg'
),
(
  (SELECT id FROM worlds WHERE slug = 'whisky'),
  'whisky',
  'Akanagi', 'Akanagi', 'San Foods Co.', 'Japanese Blended Whisky', 40.0, 'Japon',
  'Blended whisky japonais produit par San Foods Co. dans la préfecture de Yamanashi. Nez léger et floral avec des notes fruitées. Bouche équilibrée entre notes boisées, florales et une touche fruitée légèrement miellée. Finale douce et discrète. Idéal en Highball avec de l''eau gazeuse et un zeste de citron.',
  'https://images.openfoodfacts.org/images/products/400/060/000/1099/front_fr.3.400.jpg'
);

-- Nettoyage des notes orphelines
DELETE FROM user_ratings WHERE drink_id NOT IN (SELECT id FROM drinks);
