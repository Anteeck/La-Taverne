-- Ajoute 24 rhums au catalogue (monde "rhum"), vérifiés un par un par recherche web
-- (ABV + propriétaire + pays) avant écriture — même méthode que pour les 100 whiskies.
-- Vérifié pour éviter tout doublon avec le catalogue existant (17 rhums au 03/09/2026).
--
-- Même règle que pour le whisky : aucun nom ne contient un âge en années isolé
-- ("7 Años", "12 Year") — l'âge reste un champ séparé rempli par l'utilisateur à la
-- dégustation. Les nombres qui restent sont soit des repères historiques réels
-- ("Angostura 1919"), soit des degrés de titrage ("Hamilton 151"), soit des noms de
-- gamme indissociables du produit ("Bacardi Ocho", à l'image de "Zacapa 23" déjà en base).
--
-- Repéré pendant la recherche : Plantation Rum s'appelle désormais "Planteray" (2022) —
-- non utilisé dans ce lot pour éviter la confusion avec "Plantation 3 Stars" déjà en base.
-- Chairman's Reserve (Sainte-Lucie) et Captain Morgan/Sailor Jerry (Îles Vierges des
-- États-Unis) écartés de ce lot : ces pays n'ont pas d'entrée dans countries.ts, ce qui
-- afficherait un globe générique au lieu du drapeau — à ajouter plus tard si besoin.

WITH w AS (SELECT id FROM worlds WHERE slug = 'rum')
INSERT INTO drinks (world_id, name, brand, brewery, country, type, abv, description, search_name, category, style_category)
SELECT w.id, v.name, v.brand, v.brewery, v.country, v.type, v.abv, v.description, v.search_name, 'rum', v.style_category
FROM w, (VALUES

-- ===== AGRICOLE (6) =====
('Damoiseau Blanc', 'Damoiseau', 'Distillerie Damoiseau (famille Damoiseau)', 'Guadeloupe', 'Rhum Agricole Blanc de Guadeloupe', 50, 'Référence du Ti''punch antillais, notes florales et épicées de canne fraîche.', 'damoiseau blanc', 'Agricole'),
('Trois Rivières Blanc Agricole', 'Trois Rivières', 'Distillerie La Mauny (Bellonie Bourdillon et Successeurs / BBS)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 50, 'Rhum agricole blanc titré à 50°, distillé à La Mauny, référence du Ti-Punch.', 'trois rivieres blanc agricole', 'Agricole'),
('La Favorite Coeur de Canne', 'La Favorite', 'Distillerie La Favorite (famille Dormoy)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 50, 'Dernière distillerie familiale indépendante de Martinique, blanc agricole vif et floral.', 'la favorite coeur de canne', 'Agricole'),
('Depaz Vieux Plantation', 'Depaz', 'Distillerie Depaz (Bardinet / La Martiniquaise)', 'Martinique', 'Rhum Agricole Vieux AOC Martinique', 45, 'Vieilli minimum 3 ans en fûts de chêne, distillerie historique au pied de la Montagne Pelée.', 'depaz vieux plantation', 'Agricole'),
('Rhum J.M VO', 'Rhum J.M', 'Distillerie J.M (Spiribam, Groupe Bernard Hayot)', 'Martinique', 'Rhum Agricole Vieux AOC Martinique', 43, 'Vieilli 3 ans en fûts de chêne américain neuf toasté, notes épicées.', 'rhum j.m vo', 'Agricole'),
('Rhum J.M XO', 'Rhum J.M', 'Distillerie J.M (Spiribam, Groupe Bernard Hayot)', 'Martinique', 'Rhum Agricole Très Vieux AOC Martinique', 45, 'Très vieux agricole, six ans en fûts de bourbon rechâtés, terroir volcanique de Macouba.', 'rhum j.m xo', 'Agricole'),

-- ===== AMBRÉ (4) =====
('Ron Santiago de Cuba Añejo', 'Santiago de Cuba', 'Corporación Cuba Ron (distribution internationale : Diageo)', 'Cuba', 'Ron Añejo Cubain', 40, 'Rhum cubain vieilli, notes de vanille et de tabac doux.', 'ron santiago de cuba anejo', 'Ambré'),
('Ron Abuelo Añejo', 'Ron Abuelo', 'Varela Hermanos', 'Panama', 'Ron Añejo Panaméen', 40, 'Rhum panaméen vieilli en petits fûts de chêne, notes de toffee et de cannelle.', 'ron abuelo anejo', 'Ambré'),
('Don Papa', 'Don Papa', 'Bleeding Heart Rum Company (Diageo)', 'Philippines', 'Rhum ambré des Philippines', 40, 'Rhum ambré des Philippines, vieilli en fûts de chêne américain.', 'don papa', 'Ambré'),
('El Dorado', 'El Dorado', 'Demerara Distillers Ltd.', 'Guyana', 'Rhum Demerara ambré du Guyana', 40, 'Rhum Demerara du Guyana, distillé sur les célèbres alambics historiques de Diamond.', 'el dorado', 'Ambré'),

-- ===== VIEUX (4) =====
('Bacardi Ocho', 'Bacardi', 'Bacardi Limited', 'Porto Rico', 'Ron Añejo de Porto Rico', 40, 'Rhum ambré vieilli minimum huit ans, recette familiale depuis 1862.', 'bacardi ocho', 'Vieux'),
('Appleton Estate Rare Casks', 'Appleton Estate', 'J. Wray & Nephew Ltd. (Campari Group)', 'Jamaïque', 'Rhum traditionnel jamaïcain vieilli', 43, 'Assemblage de rhums pot still et colonne vieillis sous climat tropical jamaïcain.', 'appleton estate rare casks', 'Vieux'),
('Doorly''s XO', 'Doorly''s', 'Foursquare Rum Distillery (R.L. Seale & Co.)', 'Barbade', 'Rhum vieux de la Barbade', 43, 'Assemblage vieilli minimum six ans, fini en fûts de xérès Oloroso.', 'doorly''s xo', 'Vieux'),
('Rhum Barbancourt Estate Reserve', 'Barbancourt', 'Rhum Barbancourt (famille Gardère)', 'Haïti', 'Rhum vieux haïtien', 43, 'Rhum vieux haïtien, distillerie familiale fondée en 1862.', 'rhum barbancourt estate reserve', 'Vieux'),

-- ===== DARK (3) =====
('Myers''s Original Dark', 'Myers''s', 'Sazerac Company (production : Clarendon Distillery, Jamaïque)', 'Jamaïque', 'Rhum noir jamaïcain', 40, 'Rhum noir jamaïcain riche et corsé, incontournable du Dark ''n'' Stormy.', 'myers''s original dark', 'Dark'),
('Old Monk', 'Old Monk', 'Mohan Meakin Limited', 'Inde', 'Rhum noir indien', 42.8, 'Rhum indien emblématique depuis 1954, notes de vanille et d''épices.', 'old monk', 'Dark'),
('Bundaberg Original', 'Bundaberg', 'Bundaberg Distilling Company (Diageo)', 'Australie', 'Rhum traditionnel australien', 37, 'Rhum traditionnel australien, notes de mélasse et de caramel.', 'bundaberg original', 'Dark'),

-- ===== OVERPROOF (4) =====
('Wray & Nephew White Overproof', 'Wray & Nephew', 'J. Wray & Nephew Ltd. (Campari Group)', 'Jamaïque', 'Rhum blanc overproof jamaïcain', 63, 'Rhum blanc non vieilli, très corsé, pilier du cocktail jamaïcain.', 'wray & nephew white overproof', 'Overproof'),
('Smith & Cross', 'Smith & Cross', 'Hampden Estate (importé par Haus Alpenz)', 'Jamaïque', 'Rhum overproof pot still jamaïcain', 57, 'Assemblage pot still de Hampden Estate, style jamaïcain traditionnel à forte teneur en esters.', 'smith & cross', 'Overproof'),
('Hamilton 151', 'Hamilton', 'Diamond Distillery, Demerara Distillers (embouteillé par Ed Hamilton)', 'Guyana', 'Rhum overproof du Guyana', 75.5, 'Rhum Demerara à très haut titrage, sans colorant ni sucre ajouté.', 'hamilton 151', 'Overproof'),
('Longueteau L''Intemporel', 'Longueteau', 'Distillerie Longueteau (famille Longueteau)', 'Guadeloupe', 'Rhum Agricole Blanc Overproof de Guadeloupe', 62, 'Rhum blanc overproof de Guadeloupe, distillerie familiale depuis 1895.', 'longueteau l''intemporel', 'Overproof'),

-- ===== ÉPICÉ (2) =====
('Kraken Black Spiced', 'Kraken', 'Proximo Spirits', 'Trinité-et-Tobago', 'Rhum épicé des Caraïbes', 47, 'Rhum épicé des Caraïbes additionné de onze épices.', 'kraken black spiced', 'Épicé'),
('Bacardi Spiced', 'Bacardi', 'Bacardi Limited', 'Porto Rico', 'Rhum épicé de Porto Rico', 35, 'Rhum épicé, assemblage de rhums vieillis et non vieillis aux épices naturelles.', 'bacardi spiced', 'Épicé')

) AS v(name, brand, brewery, country, type, abv, description, search_name, style_category)
ON CONFLICT (world_id, search_name) DO NOTHING;

-- Vérification : nombre total de rhums après insertion.
SELECT count(*) AS total_rhums FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'rum');
