-- Ajoute 10 rhums au catalogue (monde "rhum") : 5 connus en France, 5 connus en Belgique.
-- Vérifiés un par un par recherche web (ABV + propriétaire + pays), même méthode que les
-- lots précédents. Vérifié pour éviter tout doublon avec le catalogue existant + lots 1 à 5
-- (90 rhums au total avant ce lot, en comptant les lots 2 à 5 pas encore exécutés).
--
-- Nouveau pays pour le catalogue rhum : Belgique (5 marques belges, blends/craft — pas de
-- canne à sucre cultivée sur place, mais bien distillées/assemblées/embouteillées en
-- Belgique par des maisons belges, comme des "independent bottlers").
--
-- Côté France : Negrita (Bardinet), le rhum "gastronomique" le plus emblématique du pays
-- depuis 1857 ; Duquesne et Reimonenq, deux marques historiques très présentes en grande
-- distribution française mais moins connues hors de l'Hexagone que Damoiseau/Clément/HSE
-- déjà au catalogue.

WITH w AS (SELECT id FROM worlds WHERE slug = 'rum')
INSERT INTO drinks (world_id, name, brand, brewery, country, type, abv, description, search_name, category, style_category)
SELECT w.id, v.name, v.brand, v.brewery, v.country, v.type, v.abv, v.description, v.search_name, 'rum', v.style_category
FROM w, (VALUES

-- ===== FRANCE (5) =====
('Negrita', 'Negrita', 'Bardinet (La Martiniquaise)', 'France', 'Rhum ambré français', 40, 'Rhum français emblématique depuis 1857, médaille d''or à l''Exposition universelle de Paris de 1889.', 'negrita', 'Ambré'),
('Rhum Duquesne Blanc', 'Duquesne', 'Distillerie La Mauny (Rhumantilles, Campari Group)', 'Martinique', 'Rhum Agricole Blanc AOC Martinique', 50, 'Rhum agricole blanc martiniquais, distillé sur une colonne dédiée à la distillerie La Mauny.', 'rhum duquesne blanc', 'Agricole'),
('Rhum Duquesne Ambré', 'Duquesne', 'Distillerie La Mauny (Rhumantilles, Campari Group)', 'Martinique', 'Rhum Agricole Ambré AOC Martinique', 40, 'Rhum agricole ambré martiniquais, l''une des plus anciennes marques de rhum de l''île.', 'rhum duquesne ambre', 'Agricole'),
('Reimonenq Cœur de Chauffe', 'Reimonenq', 'Distillerie Reimonenq (famille Reimonenq)', 'Guadeloupe', 'Rhum Agricole Blanc de Guadeloupe', 50, 'Rhum blanc agricole de Guadeloupe, distillé par la maison familiale Reimonenq depuis 1916.', 'reimonenq coeur de chauffe', 'Agricole'),
('Damoiseau Ambré', 'Damoiseau', 'Distillerie Damoiseau (famille Damoiseau)', 'Guadeloupe', 'Rhum Agricole Ambré de Guadeloupe', 40, 'Rhum agricole ambré vieilli un an en fûts de chêne, référence incontournable de Guadeloupe.', 'damoiseau ambre', 'Agricole'),

-- ===== BELGIQUE (5) =====
('BelRoy''s Rum', 'BelRoy''s', 'BelRoy''s (Ben Belmans & Dieter Van Roy, Anvers)', 'Belgique', 'Assemblage belge de rhums de Trinité-et-Tobago et de Jamaïque', 40, 'Assemblage belge de rhums de Trinité-et-Tobago et de Jamaïque, distillé et embouteillé à Anvers.', 'belroy''s rum', 'Ambré'),
('MarlinSpike 888 HighSeas', 'MarlinSpike', 'MarlinSpike', 'Belgique', 'Assemblage belge de rhums vieillis', 40, 'Assemblage belge de rhums vieillis de la Barbade, de Trinité-et-Tobago et de Jamaïque.', 'marlinspike 888 highseas', 'Ambré'),
('HAVN MIA Miami', 'HAVN', 'HAVN Spirits', 'Belgique', 'Rhum overproof belge', 55, 'Rhum belge overproof à base blanche, conçu pour les cocktails, une pointe d''arôme tourbé.', 'havn mia miami', 'Overproof'),
('Rhum Ardent Bio', 'Ardent', 'Ardent Spirits', 'Belgique', 'Rhum belge biologique', 40, 'Rhum belge bio issu de jus de canne du Paraguay, double vieillissement en fûts de whisky belge puis de Muscat de Rivesaltes.', 'rhum ardent bio', 'Ambré'),
('Shack Super Spiced Rum', 'Shack', 'Buss Spirits (Serge Buss, Anvers)', 'Belgique', 'Rhum épicé belge', 40, 'Rhum épicé belge inspiré d''une recette haïtienne, assemblage de rhums de Trinité-et-Tobago, Barbade, Guatemala et Haïti.', 'shack super spiced rum', 'Épicé')

) AS v(name, brand, brewery, country, type, abv, description, search_name, style_category)
ON CONFLICT (world_id, search_name) DO NOTHING;

-- Vérification : nombre total de rhums après insertion.
SELECT count(*) AS total_rhums FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'rum');
