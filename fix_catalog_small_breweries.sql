-- Vérification des ~101 valeurs de brewery au format "Brasserie X" / "Brouwerij X" /
-- "Distillerie X" / "Ferme-Brasserie X" restant à contrôler (petites brasseries
-- artisanales belges/françaises, brand = brewery). Sources vérifiées par recherche
-- web avant chaque correction (2026-08-30). Piège recherché : marque de grand
-- groupe déguisée en petite brasserie indépendante (type Leffe/Grimbergen), nom
-- inexistant, ou faute d'orthographe.

-- 1) ERREUR RÉELLE — "Brasserie Cornet" n'existe pas en tant que brasserie : la
--    bière Cornet est brassée par la Brasserie Palm (Steenhuffel), elle-même
--    rachetée en 2016 (100% en 2021) par Swinkels Family Brewers (NL, ex-Bavaria).
UPDATE drinks SET brewery = 'Brasserie Palm (Swinkels Family Brewers)'
WHERE brand = 'Brasserie Cornet';

-- 2) ERREUR RÉELLE — faute d'orthographe sur le nom légal : "Brasserie The Piggy
--    Brewery Compagny" doit être "The Piggy Brewing Company" (Liverdun,
--    Meurthe-et-Moselle, lancée en 2015/2018). Ni "Brewery", ni "Compagny"
--    n'existent dans le vrai nom.
UPDATE drinks SET brewery = 'Brasserie The Piggy Brewing Company'
WHERE brand = 'Brasserie The Piggy Brewery Compagny';

-- 3) ERREUR RÉELLE — nom déformé : le nom officiel de la brasserie bio de
--    Villeneuve-d'Ascq (fondée 1999 par Mathieu Lepoutre, brasse Hellemus et la
--    gamme Moulins d'Ascq) est "Moulins d'Ascq" (pluriel), pas "du Moulin d'Ascq".
UPDATE drinks SET brewery = 'Brasserie Moulins d''Ascq'
WHERE brewery = 'Brasserie du Moulin d''Ascq';

-- 4) Incohérence de graphie — même brasserie (Hordain, Nord, famille Dhaussy
--    depuis 1885, renommée "Brasserie Artisanale La Choulette" en 1986) écrite
--    "Brasserie La Choulette" sur 2 boissons et "Brasserie de la Choulette" sur
--    2 autres. Le nom officiel n'a pas de "de". Uniformisation.
UPDATE drinks SET brewery = 'Brasserie La Choulette'
WHERE brewery = 'Brasserie de la Choulette';

-- 5) ERREUR RÉELLE (ownership caché) + incohérence de graphie — la Brasserie de
--    l'Espérance (Schiltigheim, Alsace, fondée 1746, brasse Ancre Pils ET Panach')
--    appartient au groupe Heineken depuis 1972 ; ce n'est pas une petite brasserie
--    indépendante. En base elle apparaît sous deux graphies différentes
--    ("l'Espérance" avec accent et "l'Esperance" sans accent, apostrophe courbe) :
--    uniformisation + mention du propriétaire.
UPDATE drinks SET brewery = 'Brasserie de l''Espérance (Heineken)'
WHERE brewery = 'Brasserie de l''Espérance';
UPDATE drinks SET brewery = 'Brasserie de l''Espérance (Heineken)'
WHERE id = 'cc67cd6b-d07b-4c2f-bfbc-753aca8beaf3'; -- "Brasserie de l’Esperance" (apostrophe courbe, sans accent) — Ancre Pils

-- 6) ERREUR RÉELLE (ownership caché, piège type Leffe/Grimbergen) — la Brasserie
--    Bosteels (Kwak, Tripel Karmeliet, Deus) a été rachetée par AB InBev en
--    septembre 2016 pour 210 M€ (intégrée à son réseau "Craft & Specialty"), tout
--    en gardant son nom et son image de petite brasserie familiale indépendante.
UPDATE drinks SET brewery = 'Brasserie Bosteels (Anheuser-Busch InBev)'
WHERE brewery = 'Brasserie Bosteels';
UPDATE drinks SET brewery = 'Brouwerij Bosteels (Anheuser-Busch InBev)'
WHERE brewery = 'Brouwerij Bosteels';

-- 7) ERREUR RÉELLE (ownership caché) — "Brasserie du Pélican" est le nom
--    historique (1921, Lille) de ce qui est aujourd'hui un site de Brasseries
--    Heineken France (rattaché en 1986), qui y brasse notamment Pelforth. Le nom
--    ne laisse pas du tout deviner qu'il s'agit d'un site Heineken.
UPDATE drinks SET brewery = 'Brasserie du Pélican (Heineken France)'
WHERE brewery = 'Brasserie du Pélican';

-- 8) ERREUR RÉELLE (ownership caché, piège type Leffe/Grimbergen) — la marque
--    "Mort Subite" est commercialisée comme une tradition lambic artisanale, mais
--    la brasserie qui la produit (ex-De Keersmaeker, Kobbegem) appartient au
--    groupe Alken-Maes, lui-même intégré à Heineken depuis 2008.
UPDATE drinks SET brewery = 'Brasserie Mort Subite (Alken-Maes / Heineken)'
WHERE brewery = 'Brasserie Mort Subite';

-- 9) Cohérence avec la correction déjà appliquée ailleurs dans le catalogue
--    (valeur "Alken-Maes (Heineken)" déjà validée pour Grimbergen) : cette ligne
--    utilisait encore "Brasserie Alken-Maes" sans mention du propriétaire.
UPDATE drinks SET brewery = 'Brasserie Alken-Maes (Heineken)'
WHERE brewery = 'Brasserie Alken-Maes';

-- 10) ERREUR RÉELLE (ownership caché) — la Brasserie de la Valentine (Marseille,
--     site fondé en 1872) est exploitée par Heineken depuis 1988 (1,5 million
--     d'hectolitres/an) ; elle y brasse La Phocéenne. Rien dans le nom ne signale
--     qu'il s'agit d'un site industriel Heineken.
UPDATE drinks SET brewery = 'Brasserie de la Valentine (Heineken)'
WHERE id = '2aae65e4-5042-4413-a3c7-e6e705560e15';

-- 11) ERREUR RÉELLE — "Brasserie du Corbeau" (ancienne Brasserie Cordier de
--     Lecelles) n'existe plus : la marque "Bière du Corbeau" a été relancée par
--     Difcom (distributeur, pas une brasserie — cf. déjà corrigé pour "Rince
--     Cochon" dans fix_brewery_followup.sql) et est aujourd'hui brassée sous
--     contrat par la Brasserie Roman (Oudenaarde, Belgique).
UPDATE drinks SET brewery = 'Brasserie Roman'
WHERE brewery = 'Brasserie du Corbeau';

-- 12) PROBABLE ERREUR (confiance moyenne) — "La Papouille" est une marque
--     maison de l'enseigne V and B ; aucune trace d'une brasserie enregistrée
--     sous le nom "Brasserie La Papouille". La seule brasserie confirmée liée à
--     "La Papouille" par ses propres réseaux sociaux est la Brasserie de
--     l'Apocalypse (Bois-Jérôme-Saint-Ouen, Normandie), déjà utilisée dans ce
--     catalogue pour "La Papouille Blonde". Alignement des deux boissons de la
--     même gamme sur la même brasserie. À reconfirmer si possible.
UPDATE drinks SET brewery = 'Brasserie de l''Apocalypse'
WHERE id = '3cc2a37c-fb32-423e-8198-cf62ec052415'; -- La Papouille Ambrée

-- ---------------------------------------------------------------------------
-- NON CORRIGÉ — doute insuffisant pour trancher, à vérifier manuellement :
-- - "Brasserie de Licques" (Levrette Bio) : aucune brasserie enregistrée sous ce
--   nom trouvée à Licques (62). La marque Levrette a été créée par la Brasserie
--   Celtik (Cléguérec, Morbihan, rachetée en 2008 par Brasserie de Bretagne pour
--   la fabrication / V and B pour la distribution) ; les autres déclinaisons de
--   la gamme sont attribuées ailleurs dans ce catalogue à "Brasserie de Gayant"
--   et "Brasserie de Saint-Omer" (groupe Saint-Omer/Goudale/Gayant, qui a bien
--   racheté les Brasseurs de Gayant en 2010). Impossible de confirmer avec
--   certitude si "Brasserie de Licques" est une simple erreur de site de
--   production ou un site réel non indexé — à vérifier directement avec le
--   fournisseur/l'étiquette de la bouteille.
-- ---------------------------------------------------------------------------

-- Vérifiées et confirmées CORRECTES (aucun changement) :
-- Brasserie 2 Caps, Brasserie 3 Fonteinen, Brasserie 744, Brasserie Arever,
-- Brasserie Artémus, Brasserie Au Baron, Brasserie Au Delà, Brasserie Azimut,
-- Brasserie BAM, Brasserie BAPBAP, Brasserie BAS, Brasserie Beer Berry,
-- Brasserie Belgoo, Brasserie Bellerose (nom commercial de Brasserie des
-- Sources, Saint-Amand-les-Eaux), Brasserie Bernard, Brasserie Bertinchamps,
-- Brasserie Big Mountain, Brasserie Bière des Amis, Brasserie Cambier,
-- Brasserie Castelain, Brasserie Caulier, Brasserie Chimay, Brasserie De
-- Dochter van de Korenaar, Brasserie De Dolle Brouwers, Brasserie De Ryck,
-- Brasserie Du Bocq, Brasserie Dubuisson, Brasserie Dupont, Brasserie Duvel,
-- Brasserie Duyck (Jenlain — 100% indépendante et familiale, vérifié), Brasserie
-- Effet Papillon, Brasserie Freddo Fox, Brasserie Grain d'Orge (brasserie belge
-- de Hombourg/Plombières, à ne pas confondre avec l'ancienne Brasserie Grain
-- d'Orge française du groupe Gayant, fermée en 2005), Brasserie Halve Maan,
-- Brasserie Het Anker, Brasserie Hoppy Road, Brasserie John Martin (véritable
-- entité brassicole, pas qu'un importateur — usine de Genval depuis 1934),
-- Brasserie Jolicoeur, Brasserie Kerkom, Brasserie La Bellaingeoise, Brasserie
-- La Binchoise, Brasserie La Débauche, Brasserie La Fabriq', Brasserie La
-- Goudale / Brasserie Goudale (même groupe Saint-Omer/Gayant), Brasserie La
-- Superbe, Brasserie Lefebvre, Brasserie Lepers (L'Angelus, brassée depuis 1978),
-- Brasserie Lilloise, Brasserie Lupulus, Brasserie L'Alsacienne Sans Culotte
-- (indépendante depuis 1995, Mulhouse), Brasserie Minne, Brasserie Mont Hardi,
-- Brasserie Mécanique, Brasserie Natz, Brasserie Nepo, Brasserie O'clock,
-- Brasserie Saint Germain (Page 24, Aix-Noulette), Brasserie Sainte Cru
-- (Colmar), Brasserie Timmermans (brasserie lambic réelle, appartient au groupe
-- John Martin depuis 1993 — pas un "grand groupe" du type AB InBev/Heineken),
-- Brasserie Van Steenberge, Brasserie d'Achelse Kluis, Brasserie d'Achouffe
-- (rachetée par Duvel Moortgat en 2006 — groupe brassicole belge familial
-- indépendant, pas un conglomérat multinational, cas jugé différent du piège
-- Leffe/Grimbergen), Brasserie d'Ebly, Brasserie de Brabandere, Brasserie de
-- Gayant, Brasserie de Saint-Omer, Brasserie de Saint-Sylvestre, Brasserie de
-- St-Feuillien, Brasserie de l'Abbaye des Rocs, Brasserie de la Valentine (voir
-- correction 10 ci-dessus), Brasserie des Carrières (Basècles, fondée 2012),
-- Brasserie des Fagnes, Brasserie du Castellet, Brasserie du Comté, Brasserie du
-- Grand Paris, Brasserie du Pays Flamand, Brasserie du Sorcier, Brouwerij Het
-- Nest, Distillerie Isautier (distillerie familiale indépendante depuis 1845,
-- La Réunion), Ferme-Brasserie La Rogère.
--
-- Cas particulier signalé mais non corrigé (nom honnête, pas un piège
-- d'indépendance déguisée) : "Brasserie Bavaria" (bières 8.6) est en réalité le
-- 2e brasseur des Pays-Bas (~6 millions d'hL/an, groupe familial Royal Swinkels)
-- — pas une petite brasserie artisanale, mais le nom "Bavaria" est un nom de
-- marque connu et ne se fait pas passer pour un petit indépendant (même
-- traitement que "Brasserie Beck's"/"Brasserie Moretti" déjà validés sans
-- annotation ailleurs dans ce fichier de vérifications).
