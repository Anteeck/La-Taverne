-- Ajoute 100 whiskies au catalogue (monde "whisky"), vérifiés un par un par recherche web
-- (ABV + propriétaire de chaque distillerie/marque) pour éviter toute erreur, et vérifiés
-- pour éviter tout doublon avec le catalogue existant (14 whiskies au 02/09/2026).
--
-- IMPORTANT : contrairement à un premier brouillon, AUCUN nom ne contient d'indication
-- d'âge ("12", "15 ans", etc.) — l'âge est un champ séparé rempli par l'utilisateur à la
-- dégustation (drink_age sur user_ratings, voir isAgeable dans DrinkDetailScreen.tsx), pas
-- une caractéristique fixe de la fiche catalogue. Les nombres qui restent dans certains
-- noms ne sont PAS des âges : "Wild Turkey 101"/"81" et "Old Forester 86" sont des degrés
-- (proof), "George Dickel No. 12" et "Girvan Patent Still No. 4" sont des numéros de
-- recette/alambic, "Uncle Nearest 1856" est une référence historique — tous font partie du
-- nom réel du produit, pas d'un âge de vieillissement.
--
-- Corrections faites suite à vérification (pas juste la mémoire) :
-- - Four Roses : racheté par E. & J. Gallo Winery début 2026 (plus Kirin Holdings)
-- - Cutty Sark : racheté par La Martiniquaise-Bardinet fin 2024 (plus Edrington)
-- - Famous Grouse : racheté par William Grant & Sons, finalisé juillet 2025 (plus Edrington)
-- - Glenmorangie Lasanta : reformulé à 46% ABV (pas 43%)
-- - Kavalan, Bunnahabhain, Laphroaig, Springbank, Nikka From The Barrel, 1792, Amrut Fusion,
--   Deanston, Tomatin, Highland Park : ABV confirmés sur sources officielles/retailers fiables

WITH w AS (SELECT id FROM worlds WHERE slug = 'whisky')
INSERT INTO drinks (world_id, name, brand, brewery, country, type, abv, description, search_name, category, style_category)
SELECT w.id, v.name, v.brand, v.brewery, v.country, v.type, v.abv, v.description, v.search_name, 'whisky', v.style_category
FROM w, (VALUES

-- ===== SINGLE MALT ÉCOSSAIS (36) =====
('Glenlivet', 'The Glenlivet', 'The Glenlivet Distillery (Chivas Brothers, Pernod Ricard)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Single malt Speyside classique, notes de fruits frais et de vanille.', 'glenlivet', 'Single Malt'),
('Glenlivet French Oak Reserve', 'The Glenlivet', 'The Glenlivet Distillery (Chivas Brothers, Pernod Ricard)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Vieilli en fûts de chêne français, notes épicées et fruits secs.', 'glenlivet french oak reserve', 'Single Malt'),
('Glenfiddich', 'Glenfiddich', 'Glenfiddich Distillery (William Grant & Sons)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Single malt Speyside le plus vendu au monde, notes de poire et de chêne.', 'glenfiddich', 'Single Malt'),
('Glenfiddich Solera Reserve', 'Glenfiddich', 'Glenfiddich Distillery (William Grant & Sons)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Vieillissement en système solera, rond et épicé.', 'glenfiddich solera reserve', 'Single Malt'),
('Macallan Sherry Oak', 'The Macallan', 'The Macallan Distillery (Edrington)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 43, 'Vieilli en fûts de xérès espagnols, fruits secs et épices douces.', 'macallan sherry oak', 'Single Malt'),
('Macallan Double Cask', 'The Macallan', 'The Macallan Distillery (Edrington)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Assemblage fûts de xérès américains et européens, vanille et gingembre.', 'macallan double cask', 'Single Malt'),
('Balvenie DoubleWood', 'The Balvenie', 'The Balvenie Distillery (William Grant & Sons)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Fini en fûts de xérès après le vieillissement principal, miel et fruits secs.', 'balvenie doublewood', 'Single Malt'),
('Balvenie Caribbean Cask', 'The Balvenie', 'The Balvenie Distillery (William Grant & Sons)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 43, 'Fini en fûts ayant contenu du rhum des Caraïbes, notes tropicales.', 'balvenie caribbean cask', 'Single Malt'),
('Aberlour Double Cask', 'Aberlour', 'Aberlour Distillery (Chivas Brothers, Pernod Ricard)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Assemblage fûts de bourbon et de xérès, pomme et cannelle.', 'aberlour double cask', 'Single Malt'),
('Glenfarclas', 'Glenfarclas', 'J. & G. Grant (Glenfarclas Distillery, indépendante)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 43, 'Distillerie familiale indépendante, sherry riche et fruité.', 'glenfarclas', 'Single Malt'),
('Glen Grant', 'Glen Grant', 'Glen Grant Distillery (Campari Group)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Léger et fruité, non vieilli en xérès, notes de pomme verte.', 'glen grant', 'Single Malt'),
('Cragganmore', 'Cragganmore', 'Cragganmore Distillery (Diageo)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Notes fumées discrètes et fruitées, distillerie emblématique de Diageo.', 'cragganmore', 'Single Malt'),
('Cardhu', 'Cardhu', 'Cardhu Distillery (Diageo)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 40, 'Doux et fruité, pilier historique des blends Johnnie Walker.', 'cardhu', 'Single Malt'),
('Tamdhu', 'Tamdhu', 'Tamdhu Distillery (Ian Macleod Distillers)', 'Écosse', 'Speyside Single Malt Scotch Whisky', 43, 'Maturation exclusivement en fûts de xérès, rond et épicé.', 'tamdhu', 'Single Malt'),
('Glenmorangie Original', 'Glenmorangie', 'Glenmorangie Distillery (Moët Hennessy)', 'Écosse', 'Highland Single Malt Scotch Whisky', 40, 'Les plus hauts alambics d''Écosse, notes d''agrumes et de vanille.', 'glenmorangie original', 'Single Malt'),
('Glenmorangie Quinta Ruban', 'Glenmorangie', 'Glenmorangie Distillery (Moët Hennessy)', 'Écosse', 'Highland Single Malt Scotch Whisky', 46, 'Fini en fûts de porto portugais, chocolat et fruits rouges.', 'glenmorangie quinta ruban', 'Single Malt'),
('Glenmorangie Lasanta', 'Glenmorangie', 'Glenmorangie Distillery (Moët Hennessy)', 'Écosse', 'Highland Single Malt Scotch Whisky', 46, 'Fini en fûts de xérès, notes de raisin sec et d''épices.', 'glenmorangie lasanta', 'Single Malt'),
('Dalmore', 'The Dalmore', 'The Dalmore Distillery (Whyte and Mackay, Emperador)', 'Écosse', 'Highland Single Malt Scotch Whisky', 40, 'Fûts de bourbon puis de xérès Matusalem, orange et chocolat.', 'dalmore', 'Single Malt'),
('Oban', 'Oban', 'Oban Distillery (Diageo)', 'Écosse', 'Highland Single Malt Scotch Whisky', 43, 'Petite distillerie côtière, équilibre entre fumé et fruité.', 'oban', 'Single Malt'),
('Old Pulteney', 'Old Pulteney', 'Old Pulteney Distillery (International Beverage Holdings, ThaiBev)', 'Écosse', 'Highland Single Malt Scotch Whisky', 40, 'Distillerie la plus au nord du continent écossais, notes salines.', 'old pulteney', 'Single Malt'),
('Tomatin', 'Tomatin', 'Tomatin Distillery Co. (Takara Shuzo & Marubeni Corp)', 'Écosse', 'Highland Single Malt Scotch Whisky', 43, 'Vieilli en fûts de bourbon, léger et miellé.', 'tomatin', 'Single Malt'),
('Deanston', 'Deanston', 'Deanston Distillery (CVH Spirits / Capevin Holdings)', 'Écosse', 'Highland Single Malt Scotch Whisky', 46.3, 'Non filtré à froid, ancienne filature de coton reconvertie en distillerie.', 'deanston', 'Single Malt'),
('Highland Park Viking Honour', 'Highland Park', 'Highland Park Distillery (Edrington)', 'Écosse', 'Island Single Malt Scotch Whisky', 40, 'Distillerie des Orcades, tourbe douce et miel de bruyère.', 'highland park viking honour', 'Single Malt'),
('Highland Park Viking Pride', 'Highland Park', 'Highland Park Distillery (Edrington)', 'Écosse', 'Island Single Malt Scotch Whisky', 43, 'Version plus riche et épicée que le Viking Honour, fumée équilibrée.', 'highland park viking pride', 'Single Malt'),
('Talisker', 'Talisker', 'Talisker Distillery (Diageo)', 'Écosse', 'Island Single Malt Scotch Whisky', 45.8, 'Seule distillerie de l''île de Skye, notes poivrées et iodées.', 'talisker', 'Single Malt'),
('Talisker Skye', 'Talisker', 'Talisker Distillery (Diageo)', 'Écosse', 'Island Single Malt Scotch Whisky', 45.8, 'Plus doux que le classique, fumé et légèrement sucré.', 'talisker skye', 'Single Malt'),
('Ardbeg', 'Ardbeg', 'Ardbeg Distillery (Moët Hennessy)', 'Écosse', 'Islay Single Malt Scotch Whisky', 46, 'Très tourbé, réputé l''un des whiskies les plus fumés d''Islay.', 'ardbeg', 'Single Malt'),
('Ardbeg Uigeadail', 'Ardbeg', 'Ardbeg Distillery (Moët Hennessy)', 'Écosse', 'Islay Single Malt Scotch Whisky', 54.2, 'Assemblage fûts de bourbon et de xérès, fumée intense et douceur.', 'ardbeg uigeadail', 'Single Malt'),
('Laphroaig', 'Laphroaig', 'Laphroaig Distillery (Beam Suntory)', 'Écosse', 'Islay Single Malt Scotch Whisky', 40, 'Très tourbé et iodé, notes médicinales caractéristiques.', 'laphroaig', 'Single Malt'),
('Lagavulin', 'Lagavulin', 'Lagavulin Distillery (Diageo)', 'Écosse', 'Islay Single Malt Scotch Whisky', 43, 'Icône tourbée d''Islay, fumée profonde et notes de xérès.', 'lagavulin', 'Single Malt'),
('Bowmore', 'Bowmore', 'Bowmore Distillery (Beam Suntory)', 'Écosse', 'Islay Single Malt Scotch Whisky', 40, 'Plus ancienne distillerie légale d''Islay, équilibre fumé et fruité.', 'bowmore', 'Single Malt'),
('Bunnahabhain', 'Bunnahabhain', 'Bunnahabhain Distillery (CVH Spirits / Capevin Holdings)', 'Écosse', 'Islay Single Malt Scotch Whisky', 46.3, 'Non tourbé contrairement à la plupart des Islay, non filtré à froid.', 'bunnahabhain', 'Single Malt'),
('Bruichladdich Classic Laddie', 'Bruichladdich', 'Bruichladdich Distillery (Rémy Cointreau)', 'Écosse', 'Islay Single Malt Scotch Whisky', 50, 'Non tourbé, orge écossaise, vieilli en fûts de bourbon.', 'bruichladdich classic laddie', 'Single Malt'),
('Auchentoshan', 'Auchentoshan', 'Auchentoshan Distillery (Beam Suntory)', 'Écosse', 'Lowland Single Malt Scotch Whisky', 40, 'Triple distillation, léger et doux, notes d''agrumes.', 'auchentoshan', 'Single Malt'),
('Glenkinchie', 'Glenkinchie', 'Glenkinchie Distillery (Diageo)', 'Écosse', 'Lowland Single Malt Scotch Whisky', 43, 'Distillerie proche d''Édimbourg, herbacé et floral.', 'glenkinchie', 'Single Malt'),
('Springbank', 'Springbank', 'J. & A. Mitchell & Co. (indépendante)', 'Écosse', 'Campbeltown Single Malt Scotch Whisky', 46, 'Distillé, vieilli et mis en bouteille sur place, style Campbeltown salin.', 'springbank', 'Single Malt'),

-- ===== BLENDED ÉCOSSAIS (10) =====
('Johnnie Walker Red Label', 'Johnnie Walker', 'Diageo', 'Écosse', 'Blended Scotch Whisky', 40, 'Blend le plus vendu au monde dans sa catégorie, épicé et fumé léger.', 'johnnie walker red label', 'Blended'),
('Johnnie Walker Double Black', 'Johnnie Walker', 'Diageo', 'Écosse', 'Blended Scotch Whisky', 40, 'Version plus fumée et intense du Black Label.', 'johnnie walker double black', 'Blended'),
('Chivas Regal', 'Chivas Regal', 'Chivas Brothers (Pernod Ricard)', 'Écosse', 'Blended Scotch Whisky', 40, 'Blend Speyside emblématique, rond et fruité.', 'chivas regal', 'Blended'),
('Monkey Shoulder', 'Monkey Shoulder', 'William Grant & Sons', 'Écosse', 'Blended Malt Scotch Whisky', 40, 'Blend de malts purs (Glenfiddich, Balvenie, Kininvie), sans whisky de grain.', 'monkey shoulder', 'Blended'),
('Ballantine''s Finest', 'Ballantine''s', 'Chivas Brothers (Pernod Ricard)', 'Écosse', 'Blended Scotch Whisky', 40, 'Blend accessible, léger et floral.', 'ballantine''s finest', 'Blended'),
('J&B Rare', 'J&B', 'Diageo', 'Écosse', 'Blended Scotch Whisky', 40, 'Assemblage de 42 malts et whiskies de grain, léger et floral.', 'j&b rare', 'Blended'),
('Dewar''s White Label', 'Dewar''s', 'John Dewar & Sons (Bacardi)', 'Écosse', 'Blended Scotch Whisky', 40, 'Double vieillissement (double aged), doux et miellé.', 'dewar''s white label', 'Blended'),
('Famous Grouse', 'The Famous Grouse', 'William Grant & Sons', 'Écosse', 'Blended Scotch Whisky', 40, 'Blend le plus vendu en Écosse, équilibré et fruité.', 'famous grouse', 'Blended'),
('Cutty Sark', 'Cutty Sark', 'La Martiniquaise-Bardinet', 'Écosse', 'Blended Scotch Whisky', 40, 'Blend léger à la robe pâle, créé en 1923.', 'cutty sark', 'Blended'),
('Whyte and Mackay Special', 'Whyte and Mackay', 'Whyte and Mackay (Emperador)', 'Écosse', 'Blended Scotch Whisky', 40, 'Double maturation, rond et légèrement sherry.', 'whyte and mackay special', 'Blended'),

-- ===== IRLANDAIS (10) =====
('Bushmills Original', 'Bushmills', 'Old Bushmills Distillery (Proximo Spirits)', 'Irlande', 'Blended Irish Whiskey', 40, 'Plus ancienne distillerie licenciée au monde (1608), léger et fruité.', 'bushmills original', 'Irish'),
('Bushmills Black Bush', 'Bushmills', 'Old Bushmills Distillery (Proximo Spirits)', 'Irlande', 'Blended Irish Whiskey', 40, 'Forte proportion de malt vieilli en fûts de xérès, riche et fruité.', 'bushmills black bush', 'Irish'),
('Jameson Black Barrel', 'Jameson', 'Midleton Distillery (Irish Distillers, Pernod Ricard)', 'Irlande', 'Blended Irish Whiskey', 40, 'Fûts de bourbon rechâtés au charbon, plus riche que le Jameson original.', 'jameson black barrel', 'Irish'),
('Redbreast', 'Redbreast', 'Midleton Distillery (Irish Distillers, Pernod Ricard)', 'Irlande', 'Single Pot Still Irish Whiskey', 40, 'Whiskey pot still traditionnel, épicé et crémeux.', 'redbreast', 'Irish'),
('Powers Gold Label', 'Powers', 'Midleton Distillery (Irish Distillers, Pernod Ricard)', 'Irlande', 'Single Pot Still Irish Whiskey', 43.2, 'Whiskey pot still robuste, favori historique irlandais.', 'powers gold label', 'Irish'),
('Green Spot', 'Green Spot', 'Midleton Distillery (Irish Distillers, Pernod Ricard)', 'Irlande', 'Single Pot Still Irish Whiskey', 40, 'Une des dernières marques historiques de la gamme Spot, fruité et épicé.', 'green spot', 'Irish'),
('Tullamore D.E.W.', 'Tullamore D.E.W.', 'Tullamore Distillery (William Grant & Sons)', 'Irlande', 'Blended Irish Whiskey', 40, 'Blend triple distillé, léger et facile à boire.', 'tullamore d.e.w.', 'Irish'),
('Teeling Small Batch', 'Teeling', 'Teeling Whiskey Company (Bacardi, participation majoritaire depuis 2023)', 'Irlande', 'Blended Irish Whiskey', 46, 'Fini en fûts de rhum, distillerie dublinoise fondée en 2015.', 'teeling small batch', 'Irish'),
('Kilbeggan', 'Kilbeggan', 'Kilbeggan Distillery (Beam Suntory)', 'Irlande', 'Blended Irish Whiskey', 40, 'L''une des plus anciennes marques irlandaises encore produites.', 'kilbeggan', 'Irish'),
('Slane Irish Whiskey', 'Slane', 'Slane Distillery (Brown-Forman)', 'Irlande', 'Blended Irish Whiskey', 40, 'Triple assemblage vieilli sur le domaine du château de Slane.', 'slane irish whiskey', 'Irish'),

-- ===== BOURBON (15) =====
('Buffalo Trace', 'Buffalo Trace', 'Buffalo Trace Distillery (Sazerac)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 45, 'Bourbon polyvalent et abordable, notes de vanille et de caramel.', 'buffalo trace', 'Bourbon'),
('Eagle Rare', 'Eagle Rare', 'Buffalo Trace Distillery (Sazerac)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 45, 'Bourbon élégant de Buffalo Trace, notes de cuir et d''orange.', 'eagle rare', 'Bourbon'),
('Wild Turkey 101', 'Wild Turkey', 'Wild Turkey Distillery (Campari Group)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 50.5, 'Titrage élevé, épicé et robuste.', 'wild turkey 101', 'Bourbon'),
('Wild Turkey 81', 'Wild Turkey', 'Wild Turkey Distillery (Campari Group)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 40.5, 'Version plus douce du 101, caramel et seigle.', 'wild turkey 81', 'Bourbon'),
('Woodford Reserve', 'Woodford Reserve', 'Woodford Reserve Distillery (Brown-Forman)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 45.2, 'Distillé en petit lot, notes de fruits secs et d''épices.', 'woodford reserve', 'Bourbon'),
('Four Roses Yellow Label', 'Four Roses', 'Four Roses Distillery (E. & J. Gallo Winery)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 40, 'Assemblage de dix recettes différentes, fruité et léger.', 'four roses yellow label', 'Bourbon'),
('Four Roses Small Batch', 'Four Roses', 'Four Roses Distillery (E. & J. Gallo Winery)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 45, 'Sélection de quatre recettes, plus rond que le Yellow Label.', 'four roses small batch', 'Bourbon'),
('Knob Creek', 'Knob Creek', 'Jim Beam Distillery (Beam Suntory)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 50, 'Bourbon corsé et robuste, notes de caramel et de chêne.', 'knob creek', 'Bourbon'),
('Bulleit Bourbon', 'Bulleit', 'Bulleit Distilling Co. (Diageo)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 45, 'Forte proportion de seigle, épicé et sec.', 'bulleit bourbon', 'Bourbon'),
('Jim Beam White Label', 'Jim Beam', 'Jim Beam Distillery (Beam Suntory)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 40, 'Bourbon le plus vendu au monde, doux et vanillé.', 'jim beam white label', 'Bourbon'),
('Elijah Craig Small Batch', 'Elijah Craig', 'Heaven Hill Distillery', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 47, 'Nommé d''après celui considéré comme le père du bourbon, riche et boisé.', 'elijah craig small batch', 'Bourbon'),
('Old Forester 86', 'Old Forester', 'Old Forester Distillery (Brown-Forman)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 43, 'Première marque de bourbon vendue exclusivement en bouteille scellée.', 'old forester 86', 'Bourbon'),
('1792 Small Batch', '1792', 'Barton 1792 Distillery (Sazerac)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 46.85, 'Titrage élevé, épicé et légèrement sucré.', '1792 small batch', 'Bourbon'),
('Evan Williams Black Label', 'Evan Williams', 'Heaven Hill Distillery', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 43, 'Bon rapport qualité-prix, notes de caramel et de vanille.', 'evan williams black label', 'Bourbon'),
('Basil Hayden''s', 'Basil Hayden''s', 'Jim Beam Distillery (Beam Suntory)', 'États-Unis', 'Kentucky Straight Bourbon Whiskey', 40, 'Bourbon léger à forte proportion de seigle, épicé et doux.', 'basil hayden''s', 'Bourbon'),

-- ===== RYE (5) =====
('Bulleit Rye', 'Bulleit', 'Bulleit Distilling Co. (Diageo)', 'États-Unis', 'Straight Rye Whiskey', 45, '95% de seigle, épicé et sec.', 'bulleit rye', 'Rye'),
('Sazerac Rye', 'Sazerac', 'Buffalo Trace Distillery (Sazerac)', 'États-Unis', 'Straight Rye Whiskey', 45, 'Base historique du cocktail Sazerac, poivré et fruité.', 'sazerac rye', 'Rye'),
('Rittenhouse Rye', 'Rittenhouse', 'Heaven Hill Distillery', 'États-Unis', 'Straight Rye Whiskey', 50, 'Rye 100 proof apprécié des bartenders, épicé et robuste.', 'rittenhouse rye', 'Rye'),
('WhistlePig', 'WhistlePig', 'WhistlePig Farm', 'États-Unis', 'Straight Rye Whiskey', 50, '100% seigle, distillé dans le Vermont.', 'whistlepig', 'Rye'),
('Knob Creek Rye', 'Knob Creek', 'Jim Beam Distillery (Beam Suntory)', 'États-Unis', 'Straight Rye Whiskey', 50, 'Rye corsé, notes de poivre et de menthe.', 'knob creek rye', 'Rye'),

-- ===== TENNESSEE (3) =====
('George Dickel No. 12', 'George Dickel', 'Cascade Hollow Distilling Co. (Diageo)', 'États-Unis', 'Tennessee Whiskey', 45, 'Filtré à froid sur charbon d''érable, plus doux qu''un bourbon classique.', 'george dickel no. 12', 'Tennessee'),
('Jack Daniel''s Single Barrel Select', 'Jack Daniel''s', 'Jack Daniel Distillery (Brown-Forman)', 'États-Unis', 'Tennessee Whiskey', 47, 'Sélection fût unique, plus intense que le Old No.7.', 'jack daniel''s single barrel select', 'Tennessee'),
('Uncle Nearest 1856', 'Uncle Nearest', 'Uncle Nearest, Inc.', 'États-Unis', 'Tennessee Whiskey', 50, 'Hommage à Nathan Nearest Green, filtré sur charbon d''érable.', 'uncle nearest 1856', 'Tennessee'),

-- ===== JAPONAIS (7) =====
('Yamazaki', 'Yamazaki', 'Suntory (Yamazaki Distillery)', 'Japon', 'Japanese Single Malt Whisky', 43, 'Premier single malt japonais, notes de fruits et de santal.', 'yamazaki', 'Japonais'),
('Hakushu', 'Hakushu', 'Suntory (Hakushu Distillery)', 'Japon', 'Japanese Single Malt Whisky', 43, 'Distillerie de montagne, notes vertes et légèrement fumées.', 'hakushu', 'Japonais'),
('Nikka From The Barrel', 'Nikka', 'Nikka Whisky (Asahi Group)', 'Japon', 'Japanese Blended Whisky', 51.4, 'Titrage élevé, assemblage riche et intense.', 'nikka from the barrel', 'Japonais'),
('Nikka Coffey Grain', 'Nikka', 'Nikka Whisky (Asahi Group)', 'Japon', 'Japanese Single Grain Whisky', 45, 'Distillé sur alambics à colonne Coffey historiques, doux et fruité.', 'nikka coffey grain', 'Japonais'),
('Nikka Days', 'Nikka', 'Nikka Whisky (Asahi Group)', 'Japon', 'Japanese Blended Whisky', 40, 'Blend léger et floral pensé pour les cocktails.', 'nikka days', 'Japonais'),
('Suntory Toki', 'Suntory', 'Suntory', 'Japon', 'Japanese Blended Whisky', 43, 'Assemblage de trois distilleries Suntory, léger et épicé.', 'suntory toki', 'Japonais'),
('Mars Iwai Tradition', 'Mars Iwai', 'Hombo Shuzo (Mars Shuzo)', 'Japon', 'Japanese Blended Whisky', 40, 'Blend accessible du groupe Mars Shuzo, doux et rond.', 'mars iwai tradition', 'Japonais'),

-- ===== SINGLE GRAIN (3) =====
('Haig Club', 'Haig Club', 'Cameronbridge Distillery (Diageo)', 'Écosse', 'Single Grain Scotch Whisky', 40, 'Whisky de grain en bouteille bleue, doux et vanillé.', 'haig club', 'Single Grain'),
('Compass Box Hedonism', 'Compass Box', 'Compass Box Whisky Company', 'Écosse', 'Blended Grain Scotch Whisky', 43, 'Assemblage de whiskies de grain rares, vanille et noix de coco.', 'compass box hedonism', 'Single Grain'),
('Girvan Patent Still No. 4', 'Girvan', 'Girvan Distillery (William Grant & Sons)', 'Écosse', 'Single Grain Scotch Whisky', 42, 'Whisky de grain léger, notes de vanille et de fruits blancs.', 'girvan patent still no. 4', 'Single Grain'),

-- ===== AUTRES PAYS (11) =====
('Amrut Fusion', 'Amrut', 'Amrut Distilleries', 'Inde', 'Indian Single Malt Whisky', 50, 'Assemblage d''orge indienne et écossaise tourbée, épicé et fruité.', 'amrut fusion', 'Single Malt'),
('Paul John Brilliance', 'Paul John', 'John Distilleries', 'Inde', 'Indian Single Malt Whisky', 46, 'Non tourbé, orge de Goa, notes de miel et de fruits tropicaux.', 'paul john brilliance', 'Single Malt'),
('Kavalan Classic', 'Kavalan', 'Kavalan Distillery (King Car Group)', 'Taïwan', 'Taiwanese Single Malt Whisky', 40, 'Climat tropical accélérant le vieillissement, fruité et onctueux.', 'kavalan classic', 'Single Malt'),
('Kavalan Concertmaster', 'Kavalan', 'Kavalan Distillery (King Car Group)', 'Taïwan', 'Taiwanese Single Malt Whisky', 40, 'Fini en fûts de vin de Porto, notes de fruits rouges.', 'kavalan concertmaster', 'Single Malt'),
('Mackmyra Svensk Rök', 'Mackmyra', 'Mackmyra Svensk Whisky (No. 1 Capital AB, depuis 2024)', 'Suède', 'Swedish Single Malt Whisky', 46.1, 'Fumé au genévrier suédois plutôt qu''à la tourbe.', 'mackmyra svensk rok', 'Single Malt'),
('Penderyn Legend', 'Penderyn', 'Penderyn Distillery (The Welsh Whisky Company)', 'Pays de Galles', 'Welsh Single Malt Whisky', 40, 'Seule distillerie de whisky gallois historique, léger et fruité.', 'penderyn legend', 'Single Malt'),
('The English Original', 'The English', 'The English Distillery (anciennement St George''s Distillery)', 'Angleterre', 'English Single Malt Whisky', 46, 'Premier single malt anglais moderne, non filtré à froid, notes de malt et de fruits.', 'the english original', 'Single Malt'),
('Starward Nova', 'Starward', 'Starward Distillery', 'Australie', 'Australian Single Malt Whisky', 41, 'Vieilli en fûts de vin rouge australien, fruité et épicé.', 'starward nova', 'Single Malt'),
('Bakery Hill Classic Malt', 'Bakery Hill', 'Bakery Hill Distillery', 'Australie', 'Australian Single Malt Whisky', 46, 'Une des distilleries pionnières du whisky australien.', 'bakery hill classic malt', 'Single Malt'),
('Puni Alba', 'Puni', 'Puni Distillery', 'Italie', 'Italian Single Malt Whisky', 43, 'Première distillerie de whisky italienne, dans le Tyrol du Sud.', 'puni alba', 'Single Malt'),
('Armorik Double Maturation', 'Armorik', 'Distillerie Warenghem', 'France', 'French Single Malt Whisky', 46, 'Whisky breton, double maturation en fûts de chêne français et américains.', 'armorik double maturation', 'Single Malt')

) AS v(name, brand, brewery, country, type, abv, description, search_name, style_category)
ON CONFLICT (world_id, search_name) DO NOTHING;

-- Vérification : nombre total de whiskies après insertion.
SELECT count(*) AS total_whiskies FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'whisky');
