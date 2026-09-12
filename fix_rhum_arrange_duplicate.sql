-- Unifie "Rhum arrangé" (minuscule) sur "Rhum Arrangé" (majuscule, déjà utilisé par 2
-- boissons) : même style compté 2 fois dans les badges "styles différents" à cause d'une
-- simple différence de casse.
UPDATE drinks SET type = 'Rhum Arrangé'
WHERE id = 'fc571500-07e7-4eba-86f9-665472151a52';

-- Vérification : les 3 boissons "arrangé" doivent maintenant avoir exactement le même type.
SELECT id, name, type, style_category
FROM drinks
WHERE type ILIKE '%arrang%';
