-- Suite de la vérification brewery : nouvelles erreurs trouvées + normalisation
-- de formatage (mêmes entreprises écrites différemment selon la ligne).
-- Sources vérifiées par recherche web avant chaque correction (2026-08-30).

-- 1) ERREUR RÉELLE — "Bud" avait "Brasserie Budweiser" comme brewery : ce n'est
--    pas une brasserie qui existe, c'est juste le nom de la marque (même piège
--    que Leffe/Jupiler). Le vrai producteur est Anheuser-Busch (groupe AB InBev).
UPDATE drinks SET brewery = 'Anheuser-Busch InBev'
WHERE id = 'd9c30540-88ea-4a0d-a4c6-fca1fe92d06a';

-- 2) ERREUR RÉELLE plus grave — "Budweiser Budvar Originale" avait "Brasserie
--    Burweiser" (nom qui n'existe pas du tout). La vraie brasserie est
--    Budějovický Budvar (Budweiser Budvar Brewery), brasserie d'État tchèque à
--    České Budějovice — SANS AUCUN LIEN avec Anheuser-Busch (elles sont même en
--    conflit de marque depuis 1907 sur le nom "Budweiser"). Erreur importante à
--    corriger : ne pas confondre avec la correction n°1 ci-dessus.
UPDATE drinks SET brewery = 'Budějovický Budvar'
WHERE id = 'b3f2c1a9-8bf1-4ad4-b816-2bbfa80f48dc';

-- 3) Cosmétique — "Brasserie Grupo Modelo" mélange le mot français "Brasserie"
--    avec le nom d'une entreprise mexicaine ; Grupo Modelo (Corona) appartient à
--    Anheuser-Busch InBev depuis 2013. Reformatage au format standard du prompt
--    IA "Producteur (Propriétaire)".
UPDATE drinks SET brewery = 'Grupo Modelo (Anheuser-Busch InBev)'
WHERE brewery = 'Brasserie Grupo Modelo';

-- 4) Normalisation — même entreprise, écrite avec ou sans son propriétaire selon
--    la ligne (mélange entre les valeurs déjà présentes dans le fichier source et
--    celles remplies le 2026-08-30). Uniformise au format avec propriétaire.
UPDATE drinks SET brewery = 'Jack Daniel Distillery (Brown-Forman)'
WHERE brewery = 'Jack Daniel Distillery';

UPDATE drinks SET brewery = 'Cooley Distillery (Beam Suntory)'
WHERE brewery = 'Cooley Distillery';

UPDATE drinks SET brewery = 'Destilerías Unidas / DUSA (Brown-Forman)'
WHERE brewery = 'Destilerías Unidas S.A.';

-- 5) ERREUR RÉELLE — "Sam Barton Finest Reserve" avait "Les Grands Chais de
--    France" comme brewery : confusion entre deux groupes français distincts.
--    Le vrai producteur de Sam Barton est La Martiniquaise (Grands Chais de
--    France ne fait que du vin/J.P. Chenet, pas ce whisky).
UPDATE drinks SET brewery = 'La Martiniquaise'
WHERE id = '47fbc77c-837d-4f9a-b63c-341ab5c063e5';

-- 6) Grimbergen est brassée sur DEUX sites selon le pays de vente (Alken en
--    Belgique via Alken-Maes/Heineken, Obernai en France via Kronenbourg/
--    Carlsberg) — plutôt que de deviner lequel, on indique les deux.
UPDATE drinks SET brewery = 'Alken-Maes/Heineken (Belgique) ou Kronenbourg/Carlsberg (France) selon le site'
WHERE brand = 'Brasserie Grimbergen';

-- Vérifié et confirmé CORRECT (aucun changement nécessaire, levée du doute
-- laissé dans fill_brewery_column.sql) :
-- - "Akanagi" / San Foods Co. : San Foods (Koshu, Yamanashi) produit bien un
--   whisky japonais nommé "Akanagi Blended Japanese Whisky".
-- - "Ale De Hardy" / Brasseurs du Monde : brasserie réelle de Brossard (Québec,
--   Canada), bière aujourd'hui arrêtée mais bien de ce brasseur.
-- - "BELGIUM PEAK BEER Triple" / Brasserie Belgium Peak Beer : brasserie belge
--   réelle (Hautes Fagnes, fondée 2016), "Belgium Peak Beer" est son vrai nom
--   commercial, pas une marque déguisée.
-- - Old Nick / Bardinet, William Lawson's / John Dewar & Sons Ltd (Bacardi),
--   Kanterbräu / Kronenbourg SAS, William Peel / Marie Brizard Wine & Spirits,
--   Havana Club / Havana Club International, Ron Zacapa / Industrias Licoreras
--   de Guatemala, Appleton Estate / J. Wray & Nephew Ltd. : tous vérifiés
--   exacts, aucun changement.
