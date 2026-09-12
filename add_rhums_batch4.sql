-- Ajoute 7 rhums au catalogue (monde "rhum"), vérifiés un par un par recherche web
-- (ABV + propriétaire + pays), même méthode que les lots précédents. Revérifié sur sites
-- officiels après une première version à 8 entrées.
-- Vérifié pour éviter tout doublon avec le catalogue existant + lots 1, 2 et 3 (75 rhums
-- au total avant ce lot, en comptant les lots 2 et 3 pas encore exécutés).
--
-- Nouveaux pays pour le catalogue rhum : Thaïlande, États-Unis (Hawaï).
--
-- Écartés de ce lot (nom réel toujours lié à un âge en chiffres, ou ABV non confirmable
-- avec assez de certitude) : Ron Mocambo (toujours vendu avec un millésime d'âge, ex.
-- "20 Year"), Ron Prohibido (ABV introuvable avec certitude), Mhoba Rum (pas d'expression
-- de base unique et stable identifiée), Flor de Caña Extra Seco "4" (le chiffre était
-- historiquement un âge explicite), Beenleigh (seule expression trouvée porte "Three Year
-- Old" dans son nom), Ron Medellín (toutes les sources associent un nombre d'années précis
-- au nom du produit de base).
--
-- Retiré après revérification officielle : "Rhum Longueteau Blanc" (50°) — le site officiel
-- de la distillerie ne met en avant qu'un seul blanc phare, le "Rhum Blanc 62° Intemporel",
-- déjà présent dans le catalogue sous le nom "Longueteau L'Intemporel" (lot 1). Le 50° trouvé
-- chez un revendeur n'a pas pu être confirmé comme un produit officiel distinct.
-- "Isautier Blanc Traditionnel" renommé "... 49°" : le site officiel isautier.com liste deux
-- rhums blancs traditionnels distincts (40%vol et 49%vol) — le degré précise lequel des deux.

WITH w AS (SELECT id FROM worlds WHERE slug = 'rum')
INSERT INTO drinks (world_id, name, brand, brewery, country, type, abv, description, search_name, category, style_category)
SELECT w.id, v.name, v.brand, v.brewery, v.country, v.type, v.abv, v.description, v.search_name, 'rum', v.style_category
FROM w, (VALUES

-- ===== AGRICOLE (1) =====
('Depaz Blanc', 'Depaz', 'Distillerie Depaz (Bardinet / La Martiniquaise)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 55, 'Rhum agricole blanc de la distillerie historique au pied de la Montagne Pelée.', 'depaz blanc', 'Agricole'),

-- ===== BLANC (2) =====
('Kōloa Kauaʻi White Rum', 'Kōloa', 'Kōloa Rum Company', 'États-Unis', 'Rhum blanc hawaïen', 40, 'Rhum blanc distillé et embouteillé sur l''île de Kauaʻi, à partir de mélasse hawaïenne.', 'koloa kauai white rum', 'Blanc'),
('Isautier Blanc Traditionnel 49°', 'Isautier', 'Distillerie Isautier (famille Isautier)', 'La Réunion', 'Rhum traditionnel blanc de La Réunion', 49, 'Rhum traditionnel le plus consommé de La Réunion, distillé depuis 1845.', 'isautier blanc traditionnel 49', 'Blanc'),

-- ===== VIEUX (1) =====
('Ron del Barrilito Tres Estrellas', 'Ron del Barrilito', 'Hacienda Santa Ana (famille Fernández)', 'Porto Rico', 'Rhum vieux portoricain', 43, 'Plus ancienne marque de rhum encore en production à Porto Rico, distillée depuis 1880.', 'ron del barrilito tres estrellas', 'Vieux'),

-- ===== AMBRÉ (2) =====
('Sang Som Special Rum', 'Sang Som', 'SangSom Co. Ltd. (ThaiBev)', 'Thaïlande', 'Rhum ambré thaïlandais', 40, 'Rhum thaïlandais doré, vieilli en fûts de chêne, la référence des rhums d''Asie du Sud-Est.', 'sang som special rum', 'Ambré'),
('Ron Botrán Añejo Oro', 'Botrán', 'Industrias Licoreras de Guatemala (famille Botrán)', 'Guatemala', 'Rhum ambré guatémaltèque', 40, 'Rhum doré guatémaltèque, système Solera en fûts ayant contenu du bourbon et du xérès.', 'ron botran anejo oro', 'Ambré'),

-- ===== OVERPROOF (1) =====
('Don Q 151', 'Don Q', 'Destilería Serrallés (famille Serrallés)', 'Porto Rico', 'Rhum overproof portoricain', 75.5, 'Assemblage overproof de rhums clairs et foncés, vieillis jusqu''à trois ans en fûts de chêne américain.', 'don q 151', 'Overproof')

) AS v(name, brand, brewery, country, type, abv, description, search_name, style_category)
ON CONFLICT (world_id, search_name) DO NOTHING;

-- Vérification : nombre total de rhums après insertion.
SELECT count(*) AS total_rhums FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'rum');
