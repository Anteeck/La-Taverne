-- Corrige une race condition sur profiles.tours_seen : markTourSeen faisait un
-- SELECT tours_seen puis un UPDATE avec la liste complétée, depuis l'app (deux
-- appels non atomiques). Si deux tutoriels étaient marqués "vus" à quelques
-- millisecondes d'intervalle (cas courant : plusieurs tutoriels vus dans la même
-- session), les deux lisaient la même valeur de départ, et le 2e UPDATE à finir
-- écrasait l'ajout du 1er — un tutoriel déjà vu pouvait réapparaître après une
-- réinstallation de l'app, l'app pensant à tort qu'il n'avait jamais été vu.
--
-- Fix : une fonction Postgres qui lit ET écrit en une seule instruction SQL
-- (verrouillage de ligne implicite), donc plus de fenêtre où deux appels
-- concurrents peuvent se marcher dessus.
CREATE OR REPLACE FUNCTION public.add_tours_seen(p_tour_ids text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  UPDATE profiles
  SET tours_seen = (
    SELECT COALESCE(array_agg(DISTINCT elem), ARRAY[]::text[])
    FROM unnest(COALESCE(tours_seen, ARRAY[]::text[]) || p_tour_ids) AS elem
  )
  WHERE id = v_user_id;
END;
$$;
