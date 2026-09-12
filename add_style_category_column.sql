-- Le filtre de style (AllDrinksScreen.tsx) comparait le texte libre très précis généré par
-- l'IA (ex. "Belgian Dark Strong Ale") au mot français affiché dans le filtre (ex. "Brune")
-- via un simple "contient" — ça ne matchait presque jamais (120 valeurs de style distinctes
-- pour 720 bières, quasi toutes en anglais et très spécifiques). "type" reste le style précis
-- affiché sur la fiche boisson (on n'y touche pas) ; "style_category" est une 2e étiquette,
-- invisible pour l'utilisateur, choisie parmi la liste fixe du filtre (Blonde/Ambrée/Brune/
-- IPA/etc.), remplie par l'IA en plus de "type" pour toute nouvelle boisson, et rattrapée ici
-- pour les boissons déjà en base.

ALTER TABLE drinks ADD COLUMN IF NOT EXISTS style_category TEXT;

-- ============================= BIÈRE =============================
-- Catégories : Blonde, Ambrée, Brune, Blanche / Witbier, IPA, Double IPA, Stout, Porter,
-- Lager, Pilsner, Trappiste, Saison, Kriek, Gueuze, Barleywine, Fruitée, Sans Alcool

UPDATE drinks SET style_category = 'Fruitée' WHERE category = 'beer' AND type IN (
  'Fruit Beer', 'Lambic Fruit', 'Herb & Spice Beer', 'Panaché', 'Sour', 'Spiced Beer',
  'Flavored Strong Ale', 'Pastry Sour', 'Oude Framboise'
);
UPDATE drinks SET style_category = 'Sans Alcool' WHERE category = 'beer' AND type IN (
  'Sans Alcool', 'Non-Alcoholic IPA'
);
UPDATE drinks SET style_category = 'Trappiste' WHERE category = 'beer' AND type IN (
  'Triple', 'Dubbel', 'Quadruple', 'Belgian Tripel', 'Belgian Dubbel', 'Belgian Quadruple',
  'Belgian Patersbier'
);
UPDATE drinks SET style_category = 'Blonde' WHERE category = 'beer' AND type IN (
  'Belgian Blonde Ale', 'Blonde Ale', 'Belgian Strong Golden Ale', 'Strong Blonde Ale',
  'Belgian Blonde Strong Ale', 'Blonde de fermentation haute bio', 'Summer Ale',
  'Bière blonde (bio)', 'Organic Blonde Ale', 'Blonde Wheat Ale', 'Golden Ale',
  'Strong Golden Ale', 'Rye Blonde Ale', 'Spring Ale', 'Triple blonde bio'
);
UPDATE drinks SET style_category = 'Ambrée' WHERE category = 'beer' AND type IN (
  'Bière de Garde', 'Pale Ale', 'Amber Ale', 'Belgian Pale Ale', 'Belgian Amber Ale',
  'Belgian Strong Ale', 'Red Ale', 'Ambrée belge (Belgian Strong Ale)', 'Belgian Ale',
  'Amber Lager', 'Strong Pale Ale', 'American Amber Ale', 'Oak & Hops Ale',
  'French Red Ale', 'Session Pale Ale', 'Hoppy Pale Ale', 'American Pale Ale'
);
UPDATE drinks SET style_category = 'Brune' WHERE category = 'beer' AND type IN (
  'Belgian Dark Strong Ale', 'Winter Ale', 'Dark Ale', 'Belgian Strong Dark Ale',
  'Strong Ale', 'Christmas Beer', 'Brown Ale', 'Flanders Red Brown Ale',
  'Belgian Brown Ale', 'Scotch Ale', 'Rauchbier', 'Cognac Cask-Aged', 'Oud Bruin',
  'Northern Brown Ale', 'Ruby Mild', 'Dunkelweizen', 'Czech Dark Lager',
  'Belgian Dark Ale', 'Barrel-Aged Strong Ale', 'Flanders Oud Bruin', 'Strong Dark Ale',
  'Barrel-Aged Beer'
);
UPDATE drinks SET style_category = 'Blanche / Witbier' WHERE category = 'beer' AND type IN (
  'Witbier', 'Weissbier', 'Lambic Wheat', 'Berliner Weisse', 'Wheat Beer',
  'Wheat Pale Ale', 'Hefeweizen', 'Wheat Ale'
);
UPDATE drinks SET style_category = 'IPA' WHERE category = 'beer' AND type IN (
  'IPA', 'NEIPA', 'Session IPA', 'West Coast IPA', 'Hazy IPA', 'Hoppy Ale',
  'India Pale Ale', 'White IPA', 'Session NEIPA', 'New Zealand IPA'
);
UPDATE drinks SET style_category = 'Double IPA' WHERE category = 'beer' AND type IN (
  'Double IPA', 'Double NEIPA'
);
UPDATE drinks SET style_category = 'Stout' WHERE category = 'beer' AND type IN (
  'Stout', 'Imperial Stout', 'Irish Stout', 'Irish Extra Stout', 'Lambic & Stout'
);
UPDATE drinks SET style_category = 'Porter' WHERE category = 'beer' AND type IN (
  'Porter'
);
UPDATE drinks SET style_category = 'Lager' WHERE category = 'beer' AND type IN (
  'Lager', 'Flavoured Lager', 'Pale Lager', 'Helles', 'Rice Lager',
  'Organic Light Lager', 'Hoppy Lager', 'Festbier', 'Gluten-Free Pale Lager',
  'Tropical Lager'
);
UPDATE drinks SET style_category = 'Pilsner' WHERE category = 'beer' AND type IN (
  'Pilsner', 'Czech Pale Lager', 'Italian Pilsner'
);
UPDATE drinks SET style_category = 'Saison' WHERE category = 'beer' AND type IN (
  'Saison', 'Grisette'
);
UPDATE drinks SET style_category = 'Kriek' WHERE category = 'beer' AND type IN (
  'Kriek'
);
UPDATE drinks SET style_category = 'Gueuze' WHERE category = 'beer' AND type IN (
  'Gueuze', 'Lambic', 'Lambic Faro', 'Lambic Botanical'
);
UPDATE drinks SET style_category = 'Barleywine' WHERE category = 'beer' AND type IN (
  'Barley Wine'
);

-- ============================= WHISKY =============================
-- Catégories : Single Malt, Blended, Bourbon, Rye, Tennessee, Irish, Japonais, Single Grain

UPDATE drinks SET style_category = 'Blended' WHERE category = 'whisky' AND type IN (
  'Blended Scotch Whisky', 'Blended Canadian Whisky', 'Japanese Blended Whisky',
  'Whiskey Liqueur'
);
UPDATE drinks SET style_category = 'Irish' WHERE category = 'whisky' AND type IN (
  'Peated Single Malt Irish Whiskey', 'Irish Whiskey'
);
UPDATE drinks SET style_category = 'Japonais' WHERE category = 'whisky' AND type IN (
  'Japanese Blended Whisky'
);
UPDATE drinks SET style_category = 'Tennessee' WHERE category = 'whisky' AND type IN (
  'Tennessee Whiskey'
);
UPDATE drinks SET style_category = 'Bourbon' WHERE category = 'whisky' AND type IN (
  'Bourbon Kentucky'
);

-- ============================= RHUM =============================
-- Catégories : Blanc, Ambré, Vieux, Agricole, Épicé, Arrangé, Dark, Overproof

UPDATE drinks SET style_category = 'Arrangé' WHERE category = 'rum' AND type IN (
  'Rhum Arrangé', 'Rhum arrangé'
);
UPDATE drinks SET style_category = 'Blanc' WHERE category = 'rum' AND type IN (
  'Rhum blanc traditionnel (mélasse, Antilles)', 'White Rum', 'Rhum blanc léger',
  'Rhum blanc assemblage'
);
UPDATE drinks SET style_category = 'Dark' WHERE category = 'rum' AND type IN (
  'Rhum traditionnel jamaïcain', 'Dark Rum'
);
UPDATE drinks SET style_category = 'Ambré' WHERE category = 'rum' AND type IN (
  'Rhum ambré cubain', 'Rhum de colonne Barbet', 'Rhum ambré vénézuélien'
);
UPDATE drinks SET style_category = 'Vieux' WHERE category = 'rum' AND type IN (
  'Rhum extra-vieux de la Barbade', 'Rhum guatémaltèque Sistema Solera'
);
UPDATE drinks SET style_category = 'Agricole' WHERE category = 'rum' AND type IN (
  'Rhum agricole vieux AOC Martinique', 'Rhum agricole blanc AOC Martinique'
);

-- ============================= Vérification =============================
-- Doit renvoyer 0 lignes si tout a été catégorisé.
SELECT category, type, count(*) FROM drinks
WHERE style_category IS NULL
GROUP BY category, type
ORDER BY count(*) DESC;
