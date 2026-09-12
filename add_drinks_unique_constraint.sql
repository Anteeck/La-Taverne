-- Empêche la création d'un doublon dans le catalogue partagé "drinks" si deux
-- utilisateurs ajoutent la même boisson (inexistante) au même moment : la vérification
-- côté client ("est-ce que cette boisson existe déjà ?") n'est pas atomique, deux requêtes
-- simultanées peuvent toutes les deux conclure "non" et insérer chacune leur propre ligne.
-- La contrainte UNIQUE ci-dessous fait respecter cette règle au niveau de la base, qui est
-- le seul endroit où ça peut être garanti de façon fiable.

-- 1) Vérification (lecture seule) : cherche d'éventuels doublons DÉJÀ existants avant
--    d'ajouter la contrainte. Si cette requête renvoie des lignes, l'ALTER TABLE plus bas
--    échouera — il faudra d'abord fusionner/supprimer les doublons listés ici avant de
--    pouvoir l'exécuter.
select world_id, search_name, count(*) as nb, array_agg(id) as duplicate_ids, array_agg(name) as names
from drinks
where search_name is not null
group by world_id, search_name
having count(*) > 1;

-- 2) Si la requête ci-dessus n'a renvoyé AUCUNE ligne, exécute cette partie séparément :
-- alter table drinks add constraint drinks_world_search_name_unique unique (world_id, search_name);
