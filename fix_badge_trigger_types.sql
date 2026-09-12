-- Corrige 4 badges dont le trigger_type ne correspond pas à leur objectif affiché.
-- Trouvé en vérifiant le comptage/décomptage des quêtes & badges (02/09/2026).

-- 1) "Boucanier" (rhum) et "Expert" (whisky) : objectif = "Collecter 50 rhums/whisky"
--    (nombre total de boissons), mais configurés en trigger_type='unique_styles'.
--    Impossible à obtenir tel quel : le monde rhum n'a que 16 styles distincts en tout,
--    le monde whisky seulement 8 — jamais 50. Remis en ratings_given (comme badge1/badge2
--    de ces mêmes mondes), pour matcher l'objectif réel.
UPDATE badges SET trigger_type = 'ratings_given' WHERE icon = 'badge3_rum';
UPDATE badges SET trigger_type = 'ratings_given' WHERE icon = 'badge3_whisky';

-- 2) "Maître du Rhum" (badge10_rum) et "Seigneur du Malt" (badge11_whisky) : objectif =
--    "Se connecter 100 jours différents", mais configurés en trigger_type='ratings_given'
--    (nombre de boissons collectées) au lieu de 'app_visits' (jours de connexion), comme
--    le fait déjà correctement badge8_beer pour le même type d'objectif.
UPDATE badges SET trigger_type = 'app_visits' WHERE icon = 'badge10_rum';
UPDATE badges SET trigger_type = 'app_visits' WHERE icon = 'badge11_whisky';

-- Vérification : les 4 doivent maintenant avoir le trigger_type attendu.
SELECT icon, name, trigger_type, trigger_value, objective
FROM badges
WHERE icon IN ('badge3_rum', 'badge3_whisky', 'badge10_rum', 'badge11_whisky')
ORDER BY icon;
