-- Audit complet des 748 boissons (nom/doublons, brasserie, pays, style, degré)
-- demandé le 2026-08-30. Vérifications automatiques + recherche web pour
-- chaque cas trouvé. Résultat : PAS de doublon de nom, PAS d'erreur de degré
-- suspecte (les valeurs "extrêmes" détectées sont toutes réelles, voir rapport),
-- seulement quelques champs vides et incohérences de format ci-dessous.

-- 1) Champs vides trouvés (2 sur 748) — complétés par recherche web/site brasserie.
--    Arend Winter (Brasserie De Ryck) : 6,3% (source : site officiel de la brasserie).
UPDATE drinks SET abv = 6.3
WHERE id = 'fca2e147-2e9b-4bc6-a9c2-9a37b493339c';

--    Goudale BIO (Brasserie Goudale) : blonde bio à fermentation haute, 7,2%
--    (le degré était déjà renseigné, seul le style/type manquait).
UPDATE drinks SET type = 'Blonde de fermentation haute bio'
WHERE id = '7f63d318-838d-42b2-be1f-2d742db66d07';

-- 2) Incohérences de format sur "country" (pas des erreurs de fond, juste des
--    graphies différentes du reste du catalogue) :
--    - "Belgium" (anglais) au lieu de "Belgique" (Tripel Karmeliet).
UPDATE drinks SET country = 'Belgique'
WHERE id = '98038fb5-4a6b-4e21-a222-b3e1d82391c8';

--    - "Pays-Bas (Origin)" : résidu de texte visiblement généré automatiquement
--      (3 lignes Heineken), à nettoyer en "Pays-Bas".
UPDATE drinks SET country = 'Pays-Bas'
WHERE country = 'Pays-Bas (Origin)';

-- 3) Fautes de frappe / casse différente sur "type" (style) qui fragmentent un
--    filtre par style en base pour rien (même style, orthographe différente) :
UPDATE drinks SET type = 'Sans Alcool' WHERE type = 'Sans alcool';
UPDATE drinks SET type = 'Session IPA' WHERE type = 'SESSION IPA';
UPDATE drinks SET type = 'Weissbier' WHERE type = 'Weissebier'; -- faute de frappe
UPDATE drinks SET type = 'West Coast IPA' WHERE type = 'West Cost IPA'; -- faute de frappe
UPDATE drinks SET type = 'Strong Blonde Ale' WHERE type = 'Strong Blond Ale'; -- faute de frappe
UPDATE drinks SET type = 'Blended Scotch Whisky' WHERE type = 'Blended Scotch';

-- Vérifié et confirmé SANS erreur (aucun changement) :
-- - 0 doublon de nom (exact ou proche) sur les 748 lignes.
-- - Tous les degrés "0%"/très bas repérés comme outliers sont de vraies bières
--   sans alcool (Sans Alcool / 0,0% / Free / Virgin / Alkoholfrei dans le nom
--   ou le type) — aucune n'est une erreur de saisie.
-- - Mega Démon 16% et Gordon Finest Nickel 16% : degrés réels confirmés par
--   les sites des brasseries (bières "extra-fortes" volontairement à 16%).
-- - "Plantation 3 Stars" / country = "Barbade / Jamaïque / Trinidad" : pas une
--   erreur, c'est un vrai assemblage de rhums de ces 3 pays, format correct
--   pour ce cas précis (rhum multi-origine).
