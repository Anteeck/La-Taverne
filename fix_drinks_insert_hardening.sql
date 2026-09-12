-- Trouvé par l'audit du 05/09/2026 : deux policies INSERT ouvertes sans aucune limite.
--
-- 1) drink_translations : la policy "Auth insert drink_translations" (WITH CHECK (true))
--    n'est utilisée par AUCUN code actuel (vérifié : aucun .from('drink_translations').insert
--    ni dans src/ ni dans supabase/functions/ — seulement des SELECT). C'est donc un vecteur de
--    vandalisme de contenu partagé (descriptions arbitraires visibles par tous) sans aucune
--    contre-partie fonctionnelle. Fix : simplement supprimer cette policy, sans risque de
--    casser quoi que ce soit puisqu'elle n'est exercée par aucune fonctionnalité existante.
DROP POLICY IF EXISTS "Auth insert drink_translations" ON drink_translations;

-- 2) drinks : la policy "Authenticated users can insert drinks" (WITH CHECK (true)), elle,
--    EST activement utilisée (AddDrinkScreen.tsx, ajout automatique d'une boisson trouvée par
--    l'IA absente du catalogue). On ne peut donc pas la supprimer, seulement la limiter en
--    débit pour borner un scénario de vandalisme scripté (des centaines d'insertions en
--    boucle), sans gêner l'usage légitime (quelques boissons par session de recherche IA,
--    voire une dizaine pour une marque avec beaucoup de variantes, ex. Isautier).
--    Limite choisie : 30 insertions / heure glissante / utilisateur — largement suffisant pour
--    un usage normal, même intensif, mais réduit un abus scripté à un filet plutôt qu'un déluge.
CREATE TABLE IF NOT EXISTS drink_insert_attempts (
  user_id uuid PRIMARY KEY,
  attempt_count integer NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.throttle_drinks_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count integer;
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW; -- imports serveur (ex. lots SQL exécutés directement) jamais limités
  END IF;

  INSERT INTO drink_insert_attempts (user_id, attempt_count, window_start)
  VALUES (auth.uid(), 1, now())
  ON CONFLICT (user_id) DO UPDATE SET
    attempt_count = CASE WHEN drink_insert_attempts.window_start < now() - interval '1 hour' THEN 1 ELSE drink_insert_attempts.attempt_count + 1 END,
    window_start   = CASE WHEN drink_insert_attempts.window_start < now() - interval '1 hour' THEN now() ELSE drink_insert_attempts.window_start END
  RETURNING attempt_count INTO v_count;

  IF v_count > 30 THEN
    RAISE EXCEPTION 'Too many drink insertions, try again later';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_throttle_drinks_insert ON public.drinks;
CREATE TRIGGER trg_throttle_drinks_insert
BEFORE INSERT ON public.drinks
FOR EACH ROW
EXECUTE FUNCTION public.throttle_drinks_insert();
