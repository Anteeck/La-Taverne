-- Trouvé par l'audit du 05/09/2026 : la policy "FOR ALL" de quest_baselines donne à
-- l'utilisateur un contrôle total (lecture/écriture/suppression) sur sa propre baseline
-- mensuelle. En pratique, ensureMonthlyQuestBaseline() (src/lib/questRewards.ts) ne fait
-- qu'un upsert "insert-si-absent" : la baseline ne devrait jamais changer une fois posée pour
-- un (user, world, month) donné. Un utilisateur pouvait pourtant la réécrire directement
-- (ex. abaisser artificiellement son "total" déjà collecté) pour faire croire à l'app qu'il a
-- progressé plus que la réalité ce mois-ci, et débloquer une quête mensuelle prématurément.
--
-- Fix : un trigger qui rend `baseline` immuable après sa première écriture — n'importe quelle
-- tentative de la modifier est silencieusement annulée (revert à l'ancienne valeur), sans
-- toucher aux autres colonnes ni bloquer l'upsert "insert-si-absent" existant (le upsert avec
-- onConflict continue de fonctionner normalement pour l'INSERT initial ; seul un UPDATE qui
-- changerait vraiment la valeur de baseline est neutralisé).
CREATE OR REPLACE FUNCTION public.prevent_quest_baseline_rewrite()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND NEW.baseline IS DISTINCT FROM OLD.baseline THEN
    NEW.baseline := OLD.baseline;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_quest_baseline_rewrite ON public.quest_baselines;
CREATE TRIGGER trg_prevent_quest_baseline_rewrite
BEFORE UPDATE ON public.quest_baselines
FOR EACH ROW
EXECUTE FUNCTION public.prevent_quest_baseline_rewrite();
