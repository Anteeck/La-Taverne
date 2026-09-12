-- Synchronisation exacte avec le fichier Bière La Taverne.xlsx

-- Colonne photo personnelle sur les notes utilisateur
ALTER TABLE user_ratings ADD COLUMN IF NOT EXISTS user_photo_url TEXT;

-- Suppression de 11 bières absentes du fichier
DELETE FROM drinks WHERE id = '3d5a9484-4dc5-43e4-b341-6dd91d7b6192'; -- 3 MONTS Brassin d'Hiver
DELETE FROM drinks WHERE id = '3d5e79ed-4fc1-45ba-a7b8-ef6fb82f6781'; -- 3 MONTS Saison Fraiche et Florale
DELETE FROM drinks WHERE id = 'ea04c7bf-0849-4028-9405-a99ad31c9298'; -- 3 MONTS Blonde Héritage Houblon
DELETE FROM drinks WHERE id = 'b8750e75-af0f-4061-ba64-0cd2870b5d25'; -- 3 MONTS Blonde Saisons (2 houblons)
DELETE FROM drinks WHERE id = '8549c597-2b37-4a97-a2a1-8796fda9654c'; -- 3 MONTS Blonde (Grande Réserve)
DELETE FROM drinks WHERE id = '7a3b0910-c780-4d0a-9388-c45a7d53b2af'; -- 3 MONTS Nouvelle
DELETE FROM drinks WHERE id = 'a2a716b6-0665-4d06-bbce-1cf3751769fb'; -- 3 MONTS Cuivrée
DELETE FROM drinks WHERE id = '7414ae85-8385-41fd-b152-ed73690facc8'; -- 3 MONTS Héritage Céréales
DELETE FROM drinks WHERE id = '35077a0a-695d-4107-918d-26b35e42c28f'; -- 3 MONTS Héritage Levure
DELETE FROM drinks WHERE id = '48b9cd3c-8fb6-43ab-9971-0b733e7de5f1'; -- Bacchus Kriek
DELETE FROM drinks WHERE id = '7bd62331-7f0f-448d-9633-2d1b26a1aefd'; -- Bacchus Kriek


DELETE FROM drinks WHERE id = '821cd1d7-d415-431a-89b7-11bd56cd189b'; -- doublon 3 MONTS Blonde

-- Insertion de 5 nouvelles bières
INSERT INTO drinks (world_id, name, brand, country, type, abv, search_name, category) VALUES
('3d52ea5a-4135-4065-8ee2-c6720584a0cf', '3 MONTS Hiver', 'Brasserie de Saint-Sylvestre', 'France', 'Triple', 8.5, '3 monts hiver', 'beer'),
('3d52ea5a-4135-4065-8ee2-c6720584a0cf', '3 MONTS Saison', 'Brasserie de Saint-Sylvestre', 'France', 'Saison', 6.5, '3 monts saison', 'beer'),
('3d52ea5a-4135-4065-8ee2-c6720584a0cf', '3 MONTS Printemps', 'Brasserie de Saint-Sylvestre', 'France', 'Blonde Ale', 5, '3 monts printemps', 'beer'),
('3d52ea5a-4135-4065-8ee2-c6720584a0cf', 'Bacchus Cerise', 'Brasserie Van Honsebrouck', 'Belgique', 'Fruitée', 5.8, 'bacchus cerise', 'beer'),
('3d52ea5a-4135-4065-8ee2-c6720584a0cf', 'Bacchus Vieille Brune Flamande', 'Brasserie Van Honsebrouck', 'Belgique', 'Flanders Oud Bruin', 4.5, 'bacchus vieille brune flamande', 'beer')
ON CONFLICT DO NOTHING;
