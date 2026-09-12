-- Ajoute 8 rhums au catalogue (monde "rhum"), vérifiés un par un par recherche web
-- (ABV + propriétaire + pays), même méthode que les lots précédents. Revérifié sur sites
-- officiels après une première version à 9 entrées.
-- Vérifié pour éviter tout doublon avec le catalogue existant + lots 1 à 4 (82 rhums
-- au total avant ce lot, en comptant les lots 2, 3 et 4 pas encore exécutés).
--
-- Nouveau pays pour le catalogue rhum : Mexique.
--
-- Écartés de ce lot (âge en chiffres indissociable du nom, ou données insuffisantes) :
-- Ron Varadero (uniquement trouvé en version "Añejo 7 Años"), Flor de Caña Black Label
-- (toujours vendu avec la mention "5" ans malgré la communication de la marque autour
-- du retrait des âges), Ron Bermúdez (nom de produit précis et ABV non confirmables avec
-- assez de certitude sur les sources consultées).
--
-- Retiré après revérification officielle : "Ron Carúpano Reserva Privada" — le nom officiel
-- complet sur roncarupano.com est en fait "Carúpano 21 Reserva Privada" (le "21" est un âge
-- indissociable du nom), et l'autre gamme de la maison, "Reserva Exclusiva", porte le même
-- problème ("Reserva Exclusiva 12"). Toute la gamme Carúpano est nommée par âge, comme
-- Ron Matusalem déjà écarté au lot 3 pour la même raison.
-- "Blackwell Fine Jamaican Rum" renommé "Blackwell Black Gold Fine Jamaican Rum" pour
-- correspondre exactement au nom officiel du produit.

WITH w AS (SELECT id FROM worlds WHERE slug = 'rum')
INSERT INTO drinks (world_id, name, brand, brewery, country, type, abv, description, search_name, category, style_category)
SELECT w.id, v.name, v.brand, v.brewery, v.country, v.type, v.abv, v.description, v.search_name, 'rum', v.style_category
FROM w, (VALUES

-- ===== AGRICOLE (2) =====
('La Favorite L''Authentique Ambré', 'La Favorite', 'Distillerie La Favorite (famille Dormoy)', 'Martinique', 'Rhum Agricole Ambré AOC Martinique', 42.5, 'Rhum agricole ambré vieilli douze mois en foudres de chêne, dernière distillerie familiale indépendante de Martinique.', 'la favorite l authentique ambre', 'Agricole'),
('Rhum Père Labat 59°', 'Père Labat', 'Distillerie Poisson', 'Guadeloupe', 'Rhum Agricole Blanc de Marie-Galante', 59, 'Rhum agricole blanc de Marie-Galante, distillé par la maison Poisson depuis 1863.', 'rhum pere labat 59', 'Agricole'),

-- ===== BLANC (3) =====
('Palo Viejo White Rum', 'Palo Viejo', 'Destilería Serrallés', 'Porto Rico', 'Rhum blanc léger portoricain', 40, 'Rhum blanc léger portoricain, distillé par la maison Serrallés à Ponce.', 'palo viejo white rum', 'Blanc'),
('Ron Caney Carta Blanca Superior', 'Caney', 'Corporación Cuba Ron', 'Cuba', 'Rhum blanc cubain', 38, 'Rhum blanc cubain distillé au pied de la Sierra Maestra, à Santiago de Cuba.', 'ron caney carta blanca superior', 'Blanc'),
('Ron Huasteco Potosí Blanco', 'Huasteco Potosí', 'Destilerías Huasteco', 'Mexique', 'Rhum blanc mexicain', 38, 'Rhum mexicain historique de San Luis Potosí, distillé depuis 1938.', 'ron huasteco potosi blanco', 'Blanc'),

-- ===== AMBRÉ (2) =====
('Cockspur Fine Rum', 'Cockspur', 'West Indies Rum Distillery (Woodland Radicle)', 'Barbade', 'Rhum ambré de la Barbade', 40, 'Rhum ambré emblématique de la Barbade, distillé depuis 1884 par le capitaine Valdemar Hanschell.', 'cockspur fine rum', 'Ambré'),
('Ronrico Gold', 'Ronrico', 'Puerto Rico Distillers (Beam Suntory)', 'Porto Rico', 'Rhum doré portoricain', 40, 'Rhum doré portoricain vieilli en fûts de chêne, l''une des plus anciennes marques de l''île.', 'ronrico gold', 'Ambré'),

-- ===== DARK (1) =====
('Blackwell Black Gold Fine Jamaican Rum', 'Blackwell', 'J. Wray & Nephew Ltd. (marque créée par Chris Blackwell)', 'Jamaïque', 'Rhum noir jamaïcain', 40, 'Rhum noir jamaïcain créé par Chris Blackwell, distillé par J. Wray & Nephew selon une recette familiale.', 'blackwell black gold fine jamaican rum', 'Dark')

) AS v(name, brand, brewery, country, type, abv, description, search_name, style_category)
ON CONFLICT (world_id, search_name) DO NOTHING;

-- Vérification : nombre total de rhums après insertion.
SELECT count(*) AS total_rhums FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'rum');
