-- Faille trouvée en audit : delete_user() ne supprimait QUE la ligne auth.users.
-- Confirmé par requête : aucune contrainte de clé étrangère nulle part dans la base ne
-- référence auth.users, donc rien n'était jamais supprimé en cascade. Un utilisateur qui
-- supprimait son compte gardait en réalité tout son profil, ses dégustations/commentaires
-- (avec son pseudo, visibles publiquement dans les avis communauté), ses badges, son XP,
-- etc. pour toujours en base — problème RGPD réel (droit à l'effacement non honoré), pas
-- juste un souci de propreté de données.
--
-- Fix : delete_user() efface maintenant explicitement les 9 tables liées à l'utilisateur
-- (trouvées par requête sur information_schema.columns) avant de couper la session
-- (auth.users en dernier). Pas de dépendance à des contraintes FK/cascade — chaque DELETE
-- est explicite, donc pas de risque d'oubli silencieux si une contrainte manque.
--
-- Limite connue, non corrigée ici (hors de portée de SQL) : les photos éventuellement
-- uploadées dans le bucket Storage "User_Pictures" (préfixées par l'id utilisateur) ne
-- sont PAS supprimées par cette fonction — Storage se pilote via l'API, pas du SQL. À
-- traiter séparément (Edge Function ou appel client juste avant ce RPC) si besoin.

CREATE OR REPLACE FUNCTION public.delete_user()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  DELETE FROM contact_messages WHERE user_id = v_user_id;
  DELETE FROM monthly_quest_awards WHERE user_id = v_user_id;
  DELETE FROM quest_baselines WHERE user_id = v_user_id;
  DELETE FROM user_badges WHERE user_id = v_user_id;
  DELETE FROM user_login_days WHERE user_id = v_user_id;
  DELETE FROM user_ratings WHERE user_id = v_user_id;
  DELETE FROM weekly_quest_picks WHERE user_id = v_user_id;
  DELETE FROM xp_logs WHERE user_id = v_user_id;
  DELETE FROM profiles WHERE id = v_user_id;
  DELETE FROM auth.users WHERE id = v_user_id;
END;
$function$;
