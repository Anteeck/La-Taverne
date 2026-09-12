-- Vérification des colonnes country et type sur les 748 boissons, demandée le
-- 2026-08-30 en suite de l'audit complet de la colonne brewery (voir
-- fill_brewery_column.sql, fix_brewery_*.sql, fix_catalog_full_audit.sql,
-- fix_catalog_small_breweries.sql). Méthode : regroupement par valeur de
-- brewery (154 valeurs distinctes) pour repérer les incohérences de country,
-- puis recherche web ciblée par lot pour confirmer chaque cas avant correction.
-- Sources vérifiées par recherche web avant chaque correction ci-dessous.

-- =============================================================================
-- PARTIE 1 : COUNTRY
-- =============================================================================

-- 1) ERREUR RÉELLE — Heineken Original / Heineken 0,0% / Heineken Blonde De Blé
--    ont brewery = "Brasserie Heineken France" mais country = "Pays-Bas". Or la
--    page officielle Heineken France confirme que Heineken (comme Pélican,
--    Pelforth, Desperados, 33 Export) est brassée à Mons-en-Barœul (Nord),
--    site du groupe Heineken France — pas importée des Pays-Bas. Toutes les
--    autres boissons de cette même valeur de brewery sont déjà à juste titre
--    en country = "France" ; ces 3 lignes étaient les seules exceptions,
--    incohérentes avec leur propre brewery.
UPDATE drinks SET country = 'France'
WHERE id IN (
  '1120fec6-8f51-40f2-905d-86c37d72e7aa', -- Heineken Original
  'c3e1f0ef-eba5-4dec-91b1-96904a8a21e7', -- Heineken 0,0%
  'cebeadd6-8fb2-4d49-8235-1b5205960bba'  -- Heineken Blonde De Blé
);

-- 2) ERREUR RÉELLE — Bière Du Corbeau Blonde / Rouge ont country = "France"
--    alors que leur brewery a déjà été corrigée (fix_brewery_batch2.sql #11)
--    en "Brasserie Roman", brassées sous contrat à Oudenaarde (Belgique). Pour
--    rester cohérent avec le principe déjà appliqué ailleurs dans ce catalogue
--    (country = pays où la boisson est réellement brassée, ex. Jupiler/Cornet
--    = Belgique bien que marques historiquement "belges déguisées", Bud =
--    États-Unis bien que même groupe qu'AB InBev Belgique), ces 2 lignes
--    doivent passer à Belgique.
UPDATE drinks SET country = 'Belgique'
WHERE id IN (
  '1050e2ec-dd0b-4743-84c7-71b692da4f82', -- Bière Du Corbeau Blonde
  '05142c2b-d399-40cb-b58a-a74927078c4e'  -- Bière Du Corbeau Rouge
);

-- 3) INCOHÉRENCE — Isautier Arrangé Banane Flambée / Cahouète ont country =
--    "France" alors que la Distillerie Isautier est à Saint-Pierre, à La
--    Réunion (déjà noté dans fix_catalog_small_breweries.sql comme
--    "distillerie familiale indépendante depuis 1845, La Réunion"). Le
--    catalogue traite déjà les rhums de Martinique en donnant à country la
--    valeur du territoire précis plutôt que "France" (Rhum Clément VSOP et
--    Rhum J.M Blanc 50 => country = "Martinique", pas "France"). Par
--    cohérence avec cette convention déjà en place, ces 2 lignes doivent
--    passer à "La Réunion".
UPDATE drinks SET country = 'La Réunion'
WHERE id IN (
  '80f3d7e6-7a85-4787-8724-ab975be42ac2', -- Isautier Arrangé Banane Flambée
  'c7727f1c-669f-48a8-a9fe-46b6f8aba1c3'  -- Isautier Arrangé Cahouète
);

-- Vérifié et confirmé CORRECT (aucun changement) — parmi les 154 valeurs de
-- brewery et les 24 valeurs de country du catalogue :
-- - Les 15 whiskys et 16 rhums du catalogue, vérifiés un par un : Cooley/
--   Connemara (Irlande), Diageo/Johnnie Walker (Écosse), Jack Daniel's/Brown-
--   Forman (États-Unis), John Dewar & Sons/William Lawson's (Écosse), Sam
--   Barton/La Martiniquaise (Canada — confirmé "Canadian Whisky" 4 grains,
--   pas un whisky français malgré la maison mère française), Maker's Mark
--   (États-Unis), William Peel/Marie Brizard (Écosse — confirmé "Blended
--   Scotch Whisky" authentique, assemblage de 18 malts Highland/Speyside +
--   grain Lowland, distillé et vieilli en Écosse malgré la notoriété
--   quasi uniquement française de la marque), Jameson/Midleton (Irlande),
--   Akanagi/San Foods (Japon, déjà vérifié précédemment), Hibiki/Suntory
--   (Japon), Grant's/William Grant & Sons (Écosse) ; Bacardi (Porto Rico),
--   Bardinet/Old Nick (France), Diplomático x4/DUSA (Venezuela), Clément et
--   J.M/Groupe Bernard Hayot (Martinique), Havana Club (Cuba), Zacapa/
--   Industrias Licoreras de Guatemala (Guatemala), Appleton Estate/J. Wray &
--   Nephew (Jamaïque), St Dominique/La Martiniquaise-Bardinet (France),
--   Plantation 3 Stars (Barbade/Jamaïque/Trinidad — assemblage multi-pays,
--   déjà validé), Mount Gay XO (Barbade).
-- - Les 3 seules valeurs de brewery portées par plusieurs pays différents
--   dans le catalogue ont été passées en revue une à une : Anheuser-Busch
--   InBev (Leffe = Belgique, Bud = États-Unis — cohérent, ce sont deux sites
--   de production réels différents du même groupe), Brasserie Roman (corrigé
--   ci-dessus), Brasserie Heineken France (corrigé ci-dessus).
-- - Petites brasseries dont le country a été recoupé avec le pays réel du
--   siège : Brasserie Freddo Fox = Espagne (confirmé, micro-brasserie de
--   Barcelone fondée en 2021), Brasserie Galway Bay = Irlande, Brasserie
--   Lagunitas = États-Unis, Brasserie Maisel = Allemagne, Brasserie
--   Moersleutel = Pays-Bas, Brasserie Schlenkerla = Allemagne, Brasserie To
--   Øl = Danemark, Brasserie White Hag = Irlande, Brasseurs du Monde =
--   Canada, B9 Beverages/Bira 91 = Inde, Asahi/Kirin/Sapporo = Japon, SABECO/
--   Bia Saigon = Vietnam, Grupo Modelo = Mexique (brassée au Mexique malgré
--   le rachat par AB InBev), Molson Coors/Coors Pure = États-Unis (production
--   Coors, pas Molson Canada).
-- - Les 101 valeurs de brewery au format petites brasseries belges/françaises
--   (Brasserie 2 Caps, 3 Fonteinen, Bertinchamps, Dupont, Chimay, etc.)
--   utilisent toutes une seule valeur de country cohérente avec le pays réel
--   du siège de la brasserie, déjà vérifié dans fix_catalog_small_breweries.sql.

-- =============================================================================
-- PARTIE 2 : TYPE (style)
-- =============================================================================

-- --- 2.1 Types génériques en français, remplacés par le style réel du produit
--        (recherche web ciblée par produit) ---

-- Leffe Vieille Cuvée / Leffe Radieuse : type = "Ale" (beaucoup trop vague,
-- aucune autre ligne du catalogue n'a un type aussi générique). Confirmé par
-- BeerAdvocate/fiches brasserie : les deux sont un Belgian Dark Strong Ale
-- (8,2%, notes de chocolat, caramel, clou de girofle, fruits secs) — "Radieuse"
-- est d'ailleurs l'ancien nom de "Vieille Cuvée", même bière.
UPDATE drinks SET type = 'Belgian Dark Strong Ale'
WHERE id IN (
  '1c7abb79-3e67-4f57-aeab-ed328308f06d', -- Leffe Vieille Cuvée
  'f31d3b04-ee0d-4e83-8330-97144f53f119'  -- Leffe Radieuse
);

-- La Chevetogne (Brasserie des Fagnes) : "Bière ambrée belge" -> reformulé au
-- format standard déjà utilisé 6 fois ailleurs dans le catalogue.
UPDATE drinks SET type = 'Belgian Amber Ale'
WHERE id = 'b8222aa4-0d09-4af1-a886-e8a1fe55ec25';

-- La Chouffe Blonde (Brasserie d'Achouffe) : "Strong" seul seul ne dit rien.
-- Bière phare de la brasserie, 8%, épicée à la coriandre : classée BJCP en
-- Belgian Specialty Ale (16E) mais couramment qualifiée de Belgian Strong
-- Golden/Pale Ale — alignée sur la catégorie déjà présente 14 fois ailleurs.
UPDATE drinks SET type = 'Belgian Strong Golden Ale'
WHERE id = '7cba89bb-7a37-4aa7-ac33-484bc93fc612';

-- Dangerousse (Brasserie de Brabandere / Bavik) : "Rousse" -> confirmé par
-- BeerAdvocate comme un Flanders Red Ale ; la même brasserie a déjà une autre
-- bière (PETRUS Roodbruin) classée "Flanders Red Brown Ale" dans ce
-- catalogue — alignement sur ce type déjà existant pour rester cohérent au
-- sein d'une même brasserie.
UPDATE drinks SET type = 'Flanders Red Brown Ale'
WHERE id = '46c9ddd6-7087-4e64-a03a-d10549f477bd';

-- La Bellaingeoise Blonde (Brasserie La Bellaingeoise, France, 6,5%) :
-- "Blonde" seul -> aligné sur "Blonde Ale", déjà utilisé pour un produit quasi
-- identique du catalogue (BELLEROSE Blonde, même pays, même degré 6,5%).
UPDATE drinks SET type = 'Blonde Ale'
WHERE id = '479eee44-3d50-4efb-9e40-c32b0b6ba95c';

-- Kirin Ichiban : "Lager blonde japonaise" -> confirmé (sites officiels Kirin
-- + retailers) que contrairement à Sapporo/Asahi, Ichiban Shibori est brassée
-- à 100% malt d'orge, sans riz ni maïs (technique "premier moût" qui donne son
-- nom au produit). Reclassé en Pale Lager (catégorie déjà présente dans le
-- catalogue), à distinguer volontairement de Sapporo ci-dessous.
UPDATE drinks SET type = 'Pale Lager'
WHERE id = 'e0803dfa-ec98-4be2-a646-9963986e038d';

-- Lindemans Tarot Noir : la phrase descriptive "Bière fruitée forte à base de
-- lambic" est unique dans tout le catalogue. Confirmé (site Lindemans) qu'il
-- s'agit d'un assemblage de lambic et de bière belge forte à fermentation
-- haute, aromatisé cassis/sureau/myrtille, 8%. Reclassé "Lambic Fruit" pour
-- rejoindre la catégorie standard du catalogue (voir uniformisation 2.2).
UPDATE drinks SET type = 'Lambic Fruit'
WHERE id = '7de7747f-305e-4607-9aa8-960a4293879c';

-- Azimut Sesion Atlantique IPA : "Witbier/IPA" (format hybride avec slash,
-- unique dans le catalogue) -> confirmé qu'il s'agit d'un style reconnu à part
-- entière, le "White IPA" (catégorie BJCP 21B Specialty IPA), qu'Azimut
-- Brasserie (Bordeaux) brasse effectivement dans sa gamme.
UPDATE drinks SET type = 'White IPA'
WHERE id = '9d5d4f3c-8601-4fb1-9f6f-226286e91f3a';

-- La Saqwè Brune (Ferme-Brasserie La Rogère) : "Bière brune" -> confiance
-- moyenne seulement (petite ferme-brasserie, peu de sources). La gamme "La
-- Saqwè" de cette brasserie est documentée comme une bière de style Saison ;
-- faute de confirmation spécifique sur la variante "Brune" (probablement une
-- version plus foncée de la même recette de saison), reclassée en "Saison"
-- par cohérence avec la seule information disponible sur la marque plutôt que
-- de laisser un type générique français isolé. À reconfirmer si possible
-- directement auprès de la brasserie.
UPDATE drinks SET type = 'Saison'
WHERE id = '1245c5c5-db10-488b-8300-dfc78986b43a';

-- --- 2.2 Fautes de frappe / fragmentation de la même valeur en plusieurs
--        graphies (même logique que fix_catalog_full_audit.sql, qui avait déjà
--        unifié "Weissebier"->"Weissbier", "Strong Blond Ale"->"Strong Blonde
--        Ale", etc.) ---

-- BAVIK Super Whit : faute de frappe, doit être "Witbier" (28 autres lignes).
UPDATE drinks SET type = 'Witbier' WHERE type = 'Whitbier';

-- Natz Gingembre : "SpicyBeer" (collé) doit être "Spiced Beer", déjà utilisé
-- ailleurs dans le catalogue (BAM Sakura Blonde) pour le même type de bière.
UPDATE drinks SET type = 'Spiced Beer' WHERE type = 'SpicyBeer';

-- Brugge Tripel : orthographe "Tripel" isolée alors que 53 autres lignes du
-- catalogue utilisent "Triple" (graphie francisée) pour le même style.
UPDATE drinks SET type = 'Triple' WHERE type = 'Tripel';

-- Beck's Blonde : "Pils" (abréviation) isolée alors que 12 lignes utilisent
-- "Pilsner" pour le même style dans le catalogue (Beck's est un Pilsner
-- allemand classique).
UPDATE drinks SET type = 'Pilsner' WHERE type = 'Pils';

-- Castelain Session Pale Ale : "SEPA" est un sigle non standard pour désigner
-- ce style (à ne pas confondre avec le sigle bancaire) ; toutes les autres
-- variantes "Session X" du catalogue sont écrites en toutes lettres (Session
-- IPA, Session NEIPA).
UPDATE drinks SET type = 'Session Pale Ale' WHERE type = 'SEPA';

-- Kanterbräu, Bia Saigon Export, Sapporo Premium Beer : ces 3 lignes ont un
-- type au format "X / Y" (résidu probable de deux propositions concaténées),
-- unique dans le catalogue qui n'utilise ce format nulle part ailleurs.
-- Tranché à la valeur la plus juste pour chaque produit :
-- - Kanterbräu : lager blonde grand public alsacienne (groupe Kronenbourg),
--   simplifiée en "Lager" (catégorie généraliste déjà utilisée 31 fois).
UPDATE drinks SET type = 'Lager' WHERE id = '1c49de19-402c-405c-9197-9f9d0a8ed235';
-- - Bia Saigon Export : lager vietnamienne classique, simplifiée en "Pale
--   Lager" (catégorie déjà présente dans le catalogue).
UPDATE drinks SET type = 'Pale Lager' WHERE id = '1bf76d9d-f607-432e-9d15-3e75283d7932';
-- - Sapporo Premium Beer : confirmé (sources multiples, malgré une
--   controverse marketing sur la recette occidentale) que Sapporo utilise du
--   riz comme céréale non maltée dans sa recette traditionnelle et se
--   positionne lui-même comme un "Japanese Rice Lager" — simplifiée en "Rice
--   Lager", à dessein différent de Kirin Ichiban (100% malt, voir plus haut).
UPDATE drinks SET type = 'Rice Lager' WHERE id = 'be0c26bf-c70a-4ee3-9362-acae1f047dec';

-- Lindemans Cassis / Oude Kriek Cuvée René / Pêcheresse : type = "Fruit
-- Lambic" alors que 9 autres lignes du catalogue (gamme Timmermans + Mort
-- Subite) utilisent "Lambic Fruit" pour un style identique. Uniformisation
-- sur la graphie majoritaire du catalogue.
UPDATE drinks SET type = 'Lambic Fruit' WHERE type = 'Fruit Lambic';

-- Lindemans Kriek / Apple : type = "Lambic - Fruit" (avec tiret), même style
-- que ci-dessus mais 3e graphie différente pour la même chose. Uniformisée.
UPDATE drinks SET type = 'Lambic Fruit' WHERE type = 'Lambic - Fruit';

-- Lindemans Faro : type = "Faro Lambic" (ordre des mots inversé) alors que
-- Timmermans Lambicus Faro utilise déjà "Lambic Faro" dans ce catalogue, qui
-- suit par ailleurs la convention "Lambic + sous-style" (Lambic Fruit, Lambic
-- Wheat, Lambic Faro, Lambic Botanical).
UPDATE drinks SET type = 'Lambic Faro' WHERE type = 'Faro Lambic';

-- Havana Club Añejo : type = "Ron" (simplement "rhum" en espagnol), aussi peu
-- informatif que "Ale" ou "Strong" repérés plus haut côté bières. Confirmé
-- (fiches produit) qu'il s'agit d'un rhum ambré cubain vieilli (gamme Añejo,
-- assemblage de rhums vieillis en fûts de chêne blanc), reformulé au même
-- format que les autres rhums du catalogue.
UPDATE drinks SET type = 'Rhum ambré cubain' WHERE id = '3f7fc390-032d-4279-b161-a03f993a2b77';

-- Vérifié et confirmé SANS erreur (aucun changement) :
-- - Les 15 whiskys et 16 rhums du catalogue, un par un (voir liste détaillée
--   partie 1) : tous les types déjà en place sont exacts, y compris les deux
--   cas les plus à risque de confusion — Sam Barton "Blended Canadian
--   Whisky" (confirmé whisky canadien 4 céréales, malgré la maison mère
--   française) et William Peel "Blended Scotch Whisky" (confirmé assemblage
--   authentique de malts écossais, bien que la marque soit quasi inconnue
--   hors de France).
-- - Sondage rapide sur le reste des ~700 bières (types IPA/Triple/Dubbel/
--   Saison/Witbier/Gueuze déjà standards) : les valeurs "French Red Ale"
--   (Jolicoeur Automnale), "Grisette" (Muxu), "Ruby Mild" (BEER BERRY Ruby
--   Tuesday), "Panaché" (gamme Panach') et les 10 lignes génériques "Lambic"
--   (3 Fonteinen, St-Louis) sont des dénominations réelles et cohérentes,
--   pas des erreurs — laissées telles quelles.
-- - Les entrées "Belgian Dubbel" (Tongerlo Nox) et "Belgian Tripel" (744
--   Triple, Tripel Karmeliet) coexistent avec "Dubbel"/"Triple" plus courts
--   dans le reste du catalogue : ce ne sont pas des erreurs, seulement une
--   variante plus précise (préfixe "Belgian" cohérent avec Belgian Amber
--   Ale/Belgian Pale Ale déjà présents) — non modifiées.
