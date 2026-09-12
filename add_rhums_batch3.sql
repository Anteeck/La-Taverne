-- Ajoute 15 rhums au catalogue (monde "rhum"), vérifiés un par un par recherche web
-- (ABV + propriétaire + pays), même méthode que les lots précédents.
-- Vérifié pour éviter tout doublon avec le catalogue existant + lots 1 et 2 (60 rhums
-- au total avant ce lot, en comptant le lot 2 pas encore exécuté par l'utilisateur).
--
-- Écarté de ce lot : "Ron Zaya" — déplacé de Guatemala à Trinidad en 2008 (conflit
-- commercial avec Zacapa, racheté par Diageo la même année), toujours vendu sous un nom
-- portant un âge indissociable ("Gran Reserva 12") ; trop d'ambiguïté sur le pays et le
-- nom réel pour respecter nos deux règles à la fois.
--
-- Point d'attention Cartavio (Pérou) : à ne pas confondre avec "Destilerías Unidas S.A."
-- (DUSA) au Venezuela, déjà utilisé pour Diplomático/Cacique dans ce catalogue — Cartavio
-- appartient à un groupe différent, l'IF Group / Fierro Group (Espagne, depuis 1994).

WITH w AS (SELECT id FROM worlds WHERE slug = 'rum')
INSERT INTO drinks (world_id, name, brand, brewery, country, type, abv, description, search_name, category, style_category)
SELECT w.id, v.name, v.brand, v.brewery, v.country, v.type, v.abv, v.description, v.search_name, 'rum', v.style_category
FROM w, (VALUES

-- ===== AGRICOLE (8) =====
('Bologne Blanc', 'Bologne', 'Distillerie Bologne', 'Guadeloupe', 'Rhum Agricole Blanc de Guadeloupe', 55, 'Rhum agricole blanc distillé au pied de la Soufrière, sur un sol volcanique unique en Guadeloupe.', 'bologne blanc', 'Agricole'),
('Bielle Blanc', 'Bielle', 'Distillerie Bielle', 'Guadeloupe', 'Rhum Agricole Blanc de Marie-Galante', 59, 'Rhum agricole blanc de Marie-Galante, titré à 59° comme le veut la tradition de l''île.', 'bielle blanc', 'Agricole'),
('Séverin Blanc', 'Séverin', 'Distillerie Séverin (famille Marsolle)', 'Guadeloupe', 'Rhum Agricole Blanc de Guadeloupe', 50, 'Rhum agricole blanc distillé sur colonne créole, notes végétales et de fruits exotiques.', 'severin blanc', 'Agricole'),
('Montebello Blanc', 'Montebello', 'Distillerie Montebello (famille Carrère)', 'Guadeloupe', 'Rhum Agricole Blanc de Guadeloupe', 50, 'Rhum agricole traditionnel de Guadeloupe, distillé par la maison Carrère depuis 1930.', 'montebello blanc', 'Agricole'),
('La Mauny Blanc', 'La Mauny', 'Distillerie La Mauny (Bellonie Bourdillon et Successeurs / BBS, La Martiniquaise)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 50, 'Rhum agricole blanc emblématique de Martinique, distillé depuis 1749.', 'la mauny blanc', 'Agricole'),
('Dillon Blanc', 'Dillon', 'Distillerie Dillon (La Martiniquaise-Bardinet)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 55, 'Rhum agricole blanc de Martinique, notes d''agrumes et de canne fraîchement coupée.', 'dillon blanc', 'Agricole'),
('HSE Rhum Blanc Agricole', 'HSE (Habitation Saint-Étienne)', 'Rhumerie du Simon (Groupe Bernard Hayot)', 'France (Martinique)', 'Rhum Agricole Blanc AOC Martinique', 40, 'Rhum agricole blanc AOC Martinique, distillé à la Rhumerie du Simon.', 'hse rhum blanc agricole', 'Agricole'),
('Rhum Clément Canne Bleue', 'Clément', 'Habitation Clément (Groupe Bernard Hayot)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique monovariétal', 50, 'Rhum issu d''une unique variété de canne à la teinte bleu-violet, premier rhum monovariétal au monde.', 'rhum clement canne bleue', 'Agricole'),

-- ===== BLANC (3) =====
('Charrette Blanc Traditionnel', 'Charrette', 'Assemblage collectif : Savanna, Rivière du Mât, Isautier', 'La Réunion', 'Rhum traditionnel blanc de La Réunion', 49, 'Rhum traditionnel emblématique de La Réunion, assemblage des trois distilleries de l''île.', 'charrette blanc traditionnel', 'Blanc'),
('Savanna Intense Blanc Traditionnel', 'Savanna', 'Distillerie de Savanna', 'La Réunion', 'Rhum traditionnel blanc de La Réunion', 40, 'Rhum traditionnel réunionnais issu de la mélasse, distillerie fondée il y a plus de 150 ans.', 'savanna intense blanc traditionnel', 'Blanc'),
('Don Q Cristal', 'Don Q', 'Destilería Serrallés (famille Serrallés)', 'Porto Rico', 'Rhum blanc portoricain multi-distillé', 40, 'Rhum blanc portoricain multi-distillé, référence historique pour le daiquiri et le mojito.', 'don q cristal', 'Blanc'),

-- ===== AMBRÉ (4) =====
('Rivière du Mât Grande Réserve', 'Rivière du Mât', 'Distillerie de Rivière du Mât (Groupe Quartier Français)', 'La Réunion', 'Rhum vieux traditionnel de La Réunion', 40, 'Rhum vieux réunionnais aux notes de fruits secs, de miel et d''épices.', 'riviere du mat grande reserve', 'Ambré'),
('Rhum Barbancourt Blanc', 'Barbancourt', 'Rhum Barbancourt (famille Gardère)', 'Haïti', 'Rhum blanc haïtien', 43, 'Rhum blanc haïtien distillé à partir de jus de canne frais, sur alambics traditionnels en cuivre.', 'rhum barbancourt blanc', 'Ambré'),
('Ron Viejo de Caldas', 'Viejo de Caldas', 'Industria Licorera de Caldas', 'Colombie', 'Rhum ambré colombien', 37.5, 'Rhum colombien vieilli en fûts de chêne blanc, recette créée en 1928.', 'ron viejo de caldas', 'Ambré'),
('Ron Cartavio Superior', 'Cartavio', 'Cartavio Rum Company (IF Group / Fierro Group)', 'Pérou', 'Rhum ambré péruvien', 40, 'Rhum péruvien de la distillerie historique de Cartavio, fondée en 1929.', 'ron cartavio superior', 'Ambré')

) AS v(name, brand, brewery, country, type, abv, description, search_name, style_category)
ON CONFLICT (world_id, search_name) DO NOTHING;

-- Vérification : nombre total de rhums après insertion.
SELECT count(*) AS total_rhums FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'rum');
