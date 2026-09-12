-- Complète delete_user() (fix_delete_user_cascade.sql, déjà en prod) : deux catégories de
-- données restaient orphelines après suppression de compte, trouvées par l'audit du 07/09/2026.
--
-- 1) comment_reports.reporter_id n'était pas dans la liste des 9 tables déjà nettoyées —
--    signalé mais jamais corrigé jusqu'ici. Un signalement de commentaire fait par l'utilisateur
--    restait donc en base après suppression de son compte (RGPD : droit à l'effacement partiel
--    non honoré, même si le contenu du signalement n'est pas public).
--
-- 2) Les 3 tables de throttle par utilisateur (drink_insert_attempts, contact_message_attempts,
--    comment_report_attempts — voir fix_drinks_insert_hardening.sql et
--    fix_contact_report_throttle.sql) et ai_search_usage (add_ai_search_rate_limit.sql) ne sont
--    pas non plus nettoyées : simple hygiène de données (pas un souci RGPD en soi, ce ne sont
--    que des compteurs sans contenu personnel autre que l'id), mais un id utilisateur supprimé
--    puis réutilisé... n'arrive jamais en pratique (UUID généré par Supabase), donc le seul
--    vrai effet est une accumulation de lignes mortes au fil du temps.
--
-- Toujours pas traité ici (hors de portée de SQL, documenté dans fix_delete_user_cascade.sql) :
-- les photos éventuellement uploadées dans le bucket Storage "User_Pictures".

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
  DELETE FROM comment_reports WHERE reporter_id = v_user_id;
  DELETE FROM monthly_quest_awards WHERE user_id = v_user_id;
  DELETE FROM quest_baselines WHERE user_id = v_user_id;
  DELETE FROM user_badges WHERE user_id = v_user_id;
  DELETE FROM user_login_days WHERE user_id = v_user_id;
  DELETE FROM user_ratings WHERE user_id = v_user_id;
  DELETE FROM weekly_quest_picks WHERE user_id = v_user_id;
  DELETE FROM xp_logs WHERE user_id = v_user_id;
  DELETE FROM drink_insert_attempts WHERE user_id = v_user_id;
  DELETE FROM contact_message_attempts WHERE user_id = v_user_id;
  DELETE FROM comment_report_attempts WHERE user_id = v_user_id;
  DELETE FROM ai_search_usage WHERE user_id = v_user_id;
  DELETE FROM profiles WHERE id = v_user_id;
  DELETE FROM auth.users WHERE id = v_user_id;
END;
$function$;
