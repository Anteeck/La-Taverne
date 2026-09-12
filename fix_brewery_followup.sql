-- Suite de la correction de la colonne brewery : doublons de boissons + fautes
-- d'orthographe de brasseries trouvées en vérifiant l'ensemble des données.
-- Vérifié au préalable : aucune des lignes supprimées ci-dessous n'a de note
-- utilisateur (user_ratings) — suppression sans risque pour une collection.

-- 1) Doublons exacts créés par une double insertion le 2026-07-14 (script exécuté
--    deux fois à 29 minutes d'intervalle) : on garde la première occurrence.
DELETE FROM drinks WHERE id = '8ebdf046-b672-4f5f-9ba4-00415315bd68'; -- 3 MONTS Hiver (doublon)
DELETE FROM drinks WHERE id = '99a71021-d3ca-4cae-acb4-57e3f09737ed'; -- 3 MONTS Printemps (doublon)
DELETE FROM drinks WHERE id = '2ee971a6-ef4f-4a01-804e-ac63341be163'; -- 3 MONTS Saison (doublon)
DELETE FROM drinks WHERE id = 'b7cc9214-1598-4d78-8154-d2b4af332959'; -- Bacchus Cerise (doublon)
DELETE FROM drinks WHERE id = '5ea6751a-898c-4af0-885c-e15976c98c7c'; -- Bacchus Vieille Brune Flamande (doublon)

-- 2) Ciney Brune en double (deux ajouts séparés, 14 et 19 juillet) : on garde
--    celui avec la brasserie déjà au bon format et supprime l'autre.
DELETE FROM drinks WHERE id = '014fd425-0084-431c-890e-f868bc207a13';

-- 3) Rhum arrangé St Dominique Vanille en double (créé deux fois aujourd'hui,
--    "St" et "St." non reconnus comme identiques) : on garde la fiche avec la
--    meilleure info et on complète le nom du propriétaire.
DELETE FROM drinks WHERE id = '2ff45e7b-1d4c-4359-81a2-7ac8d0bd4fbe';
UPDATE drinks SET brewery = 'La Martiniquaise-Bardinet' WHERE id = 'fc571500-07e7-4eba-86f9-665472151a52';

-- 4) Uniformisation orthographique (même brasserie, deux graphies différentes
--    dans brand ET brewery) — vérifié : "Huyghe" et "Van Honsebrouck" (avec
--    espace) sont les noms officiels.
UPDATE drinks SET brand = 'Brasserie Huyghe', brewery = 'Brasserie Huyghe' WHERE brand = 'Brasserie Huygue';
UPDATE drinks SET brand = 'Brasserie Van Honsebrouck', brewery = 'Brasserie Van Honsebrouck' WHERE brand = 'Brasserie Vanhonsebrouck';

-- 5) Rince Cochon : Difcom/DifCom est un distributeur, pas une brasserie — la
--    vraie brasserie (vérifiée) est Brasserie Haacht depuis 2010.
UPDATE drinks SET brewery = 'Brasserie Haacht' WHERE brewery IN ('Difcom', 'DifCom');
