-- Correctif suite à vérification externe : "Brasserie Leffe" / "Brasserie Grimbergen" /
-- "Brasserie Jupiler" ne sont PAS de vraies brasseries indépendantes (piège "marque
-- habillée en brasserie", le même que celui déjà géré dans le prompt IA pour les abbayes) :
-- - Leffe : brassée par Anheuser-Busch InBev, aucune brasserie dédiée à ce nom.
-- - Grimbergen : brassée par Brouwerij Alken-Maes (groupe Heineken en Belgique).
-- - Jupiler : brassée à la Brasserie Piedboeuf (Jupille-sur-Meuse), groupe AB InBev —
--   corrigé pour plus de précision (le nom légal n'est pas littéralement "Brasserie Jupiler").
UPDATE drinks SET brewery = 'Anheuser-Busch InBev'
WHERE brand = 'Brasserie Leffe';

UPDATE drinks SET brewery = 'Brouwerij Alken-Maes (Heineken)'
WHERE brand = 'Brasserie Grimbergen';

UPDATE drinks SET brewery = 'Brasserie Piedboeuf (Anheuser-Busch InBev)'
WHERE brand = 'Brasserie Jupiler';
