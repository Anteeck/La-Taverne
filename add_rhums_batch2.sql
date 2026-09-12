-- Ajoute 20 rhums au catalogue (monde "rhum"), vérifiés un par un par recherche web
-- (ABV + propriétaire + pays), même méthode que pour add_rhums_batch1.sql.
-- Vérifié pour éviter tout doublon avec le catalogue existant (40 rhums avant ce lot).
--
-- Même règle que les lots précédents : aucun nom ne contient un âge en années isolé.
-- Exceptions conservées (mêmes critères qu'avant) : repères historiques réels
-- ("Angostura 1919" = année d'un incendie célèbre du chai ; "Brugal 1888" = année de
-- fondation ; "Cacique 500" = 500e anniversaire du voyage de Christophe Colomb en 1992,
-- pas un âge) et degrés de titrage ("Wood's 100" = 100 proof, à l'image de "Hamilton 151"
-- déjà en base).
--
-- Repéré pendant la recherche (revente/changements de propriétaire récents à refléter) :
--   Cacique : marque cédée par Diageo à Bardinet / La Martiniquaise-Bardinet en janvier 2025.
--   Pampero : marque cédée par Diageo à Gruppo Montenegro en juillet 2024.
--   Angostura Holdings : maison mère CL Financial en liquidation depuis fin 2022, structure
--     actionnariale future incertaine — reflété tel quel plutôt que d'affirmer un repreneur.
-- "Havana Club Añejo" déjà en base correspond au même produit qu'"Havana Club Especial" —
-- non dupliqué ici, seule la Selección de Maestros (produit distinct, plus haut de gamme)
-- est ajoutée. Ron Matusalem écarté de ce lot : toutes ses gammes "Gran Reserva" portent un
-- chiffre d'âge indissociable du nom (15/18/23), aucune version sans âge trouvée.

WITH w AS (SELECT id FROM worlds WHERE slug = 'rum')
INSERT INTO drinks (world_id, name, brand, brewery, country, type, abv, description, search_name, category, style_category)
SELECT w.id, v.name, v.brand, v.brewery, v.country, v.type, v.abv, v.description, v.search_name, 'rum', v.style_category
FROM w, (VALUES

-- ===== VIEUX (5) =====
('Havana Club Selección de Maestros', 'Havana Club', 'Havana Club International S.A. (coentreprise Cuba Ron / Pernod Ricard)', 'Cuba', 'Rhum vieux cubain d''assemblage', 45, 'Assemblage des plus vieux rhums de la distillerie, sélectionné par les maîtres rhumiers cubains.', 'havana club seleccion de maestros', 'Vieux'),
('Mount Gay Black Barrel', 'Mount Gay', 'Mount Gay Distilleries Ltd. (Rémy Cointreau)', 'Barbade', 'Rhum vieux de la Barbade, fini en fûts de bourbon fortement chauffés', 43, 'Assemblage pot still et colonne, fini en fûts de bourbon fortement chauffés.', 'mount gay black barrel', 'Vieux'),
('Angostura Grand Reserve 1919', 'Angostura', 'Angostura Holdings Ltd. (ex-CL Financial, en liquidation depuis 2022)', 'Trinité-et-Tobago', 'Rhum vieux de Trinité-et-Tobago, assemblage de rhums âgés de 5 à 14 ans', 40, 'Assemblage de rhums vieillis de 5 à 14 ans, nommé en hommage à un incendie historique de 1932.', 'angostura grand reserve 1919', 'Vieux'),
('Brugal 1888', 'Brugal', 'Brugal & Co. (The Edrington Group)', 'République Dominicaine', 'Rhum vieux dominicain à double vieillissement', 40, 'Double vieillissement en fûts de chêne américain puis fûts de xérès espagnols, nommé en hommage à la fondation de la maison.', 'brugal 1888', 'Vieux'),
('Ron Barceló Imperial', 'Ron Barceló', 'Ron Barceló SRL (familles Barceló Díaz et García)', 'République Dominicaine', 'Rhum vieux dominicain fini en fûts de chêne français', 38, 'Rhum dominicain fini deux ans en fûts de chêne français couchés à l''horizontale.', 'ron barcelo imperial', 'Vieux'),

-- ===== AMBRÉ (4) =====
('Mount Gay Eclipse', 'Mount Gay', 'Mount Gay Distilleries Ltd. (Rémy Cointreau)', 'Barbade', 'Rhum ambré de la Barbade', 40, 'Rhum signature de la plus ancienne distillerie commerciale au monde, notes de vanille et de banane mûre.', 'mount gay eclipse', 'Ambré'),
('Brugal Añejo', 'Brugal', 'Brugal & Co. (The Edrington Group)', 'République Dominicaine', 'Rhum ambré dominicain', 40, 'Rhum dominicain sec vieilli jusqu''à cinq ans en fûts de bourbon.', 'brugal anejo', 'Ambré'),
('Cacique 500', 'Cacique', 'Destilerías Unidas S.A. (marque : Bardinet / La Martiniquaise-Bardinet Group)', 'Venezuela', 'Rhum ambré vénézuélien Gran Reserva', 40, 'Rhum vénézuélien lancé en 1992 pour le 500e anniversaire du voyage de Christophe Colomb.', 'cacique 500', 'Ambré'),
('Ron Pampero Aniversario', 'Pampero', 'Industrias Pampero (Gruppo Montenegro)', 'Venezuela', 'Rhum ambré vénézuélien d''assemblage', 40, 'Assemblage de rhums de 4 à 6 ans créé pour le 25e anniversaire de la distillerie.', 'ron pampero aniversario', 'Ambré'),

-- ===== AGRICOLE (3) =====
('Rhum Neisson Blanc', 'Neisson', 'Distillerie Neisson (famille Neisson)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 52.5, 'Rhum agricole blanc de la plus petite distillerie de Martinique, notes herbacées et fruitées.', 'rhum neisson blanc', 'Agricole'),
('Rhum Saint James Imperial Blanc', 'Saint James', 'Distillerie Saint James (Groupe La Martiniquaise)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 40, 'Rhum agricole blanc distillé sur colonne créole, frais et vif en bouche.', 'rhum saint james imperial blanc', 'Agricole'),
('Rhum Karukera Blanc', 'Karukera', 'Distillerie Espérance', 'Guadeloupe', 'Rhum Agricole Blanc de Guadeloupe (canne bleue)', 50, 'Rhum agricole issu de la canne bleue, cultivée sur les terres de la distillerie Espérance.', 'rhum karukera blanc', 'Agricole'),

-- ===== BLANC (2) =====
('Foursquare Probitas', 'Foursquare / Probitas', 'Foursquare Rum Distillery (R.L. Seale & Co.) & Hampden Estate', 'Barbade / Jamaïque', 'Rhum blanc d''assemblage pot still et colonne', 47, 'Premier assemblage collaboratif entre deux distilleries caribéennes, sans sucre ni colorant ajoutés.', 'foursquare probitas', 'Blanc'),
('Angostura Reserva', 'Angostura', 'Angostura Holdings Ltd. (ex-CL Financial, en liquidation depuis 2022)', 'Trinité-et-Tobago', 'Rhum blanc filtré de Trinité-et-Tobago', 40, 'Rhum blanc filtré au charbon après vieillissement, distillé sur colonne à cinq corps.', 'angostura reserva', 'Blanc'),

-- ===== OVERPROOF (3) =====
('Rum-Bar White Overproof', 'Rum-Bar', 'Worthy Park Estate (famille Clarke)', 'Jamaïque', 'Rhum blanc overproof jamaïcain, pur pot still', 63, 'Rhum blanc pur pot still de Worthy Park, dernière distillerie 100% jamaïcaine indépendante.', 'rum-bar white overproof', 'Overproof'),
('Hampden Estate Rum Fire', 'Hampden Estate', 'Hampden Estate (famille Hussey, Everglades Farms Ltd.)', 'Jamaïque', 'Rhum blanc overproof jamaïcain non vieilli', 63, 'Rhum blanc overproof non vieilli, riche en esters, signature du style jamaïcain le plus intense.', 'hampden estate rum fire', 'Overproof'),
('Wood''s 100 Old Navy Rum', 'Wood''s', 'Demerara Distillers Ltd. (embouteillé par William Grant & Sons)', 'Guyana', 'Rhum Demerara overproof du Guyana', 57, 'Assemblage de rhums Demerara du Guyana, titré à 100 proof selon la tradition de la marine britannique.', 'wood''s 100 old navy rum', 'Overproof'),

-- ===== DARK (1) =====
('Coruba Dark Rum', 'Coruba', 'J. Wray & Nephew Ltd. (Campari Group), distillé à Appleton Estate', 'Jamaïque', 'Rhum noir jamaïcain', 40, 'Rhum noir jamaïcain traditionnel, assemblage pot still et colonne.', 'coruba dark rum', 'Dark'),

-- ===== ÉPICÉ (2) =====
('Malibu Original', 'Malibu', 'West Indies Rum Distillery Ltd. (Pernod Ricard)', 'Barbade', 'Liqueur de rhum aromatisée à la noix de coco', 21, 'Liqueur de rhum blanc aromatisée à la noix de coco, née à la Barbade en 1978.', 'malibu original', 'Épicé'),
('Bumbu Original', 'Bumbu', 'West Indies Rum Distillery (Pernod Ricard)', 'Barbade', 'Rhum épicé de la Barbade', 40, 'Rhum épicé élaboré à la distillerie historique West Indies Rum Company, notes de vanille et d''épices.', 'bumbu original', 'Épicé')

) AS v(name, brand, brewery, country, type, abv, description, search_name, style_category)
ON CONFLICT (world_id, search_name) DO NOTHING;

-- Vérification : nombre total de rhums après insertion.
SELECT count(*) AS total_rhums FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'rum');
