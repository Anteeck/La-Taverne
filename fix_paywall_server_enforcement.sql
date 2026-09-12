-- Audit du 10/09/2026 : le déverrouillage des mondes (whisky/rhum verrouillés tant que non
-- choisis) et le plafond de 10 boissons/monde en gratuit n'étaient vérifiés QUE côté client
-- (commentaire du code lui-même dans AddDrinkScreen.tsx : "Filet de sécurité contre le
-- contournement de la limite gratuite"). Rien côté base n'empêchait un utilisateur d'appeler
-- l'API REST Supabase directement (clé anon + son propre JWT, tous deux triviaux à extraire
-- de l'APK) pour insérer des user_ratings sur whisky/rhum verrouillés, ou au-delà de 10
-- boissons distinctes sur un monde plafonné — contournement complet du paywall.
--
-- Fix : un trigger BEFORE INSERT sur user_ratings reproduit exactement la logique de
-- isLocked()/isUnlimited() de WorldSelectionScreen.tsx (mêmes 4 branches : plan 'extra',
-- plan 'current', has_subscription legacy pour plan 'all', et le monde gratuit choisi).
-- On ne bloque JAMAIS une note sur une boisson déjà présente dans la collection (ré-édition,
-- ajout d'un format/âge supplémentaire — cf. feedback_collection_count_pattern : on compte
-- des drink_id distincts, jamais les lignes brutes), seulement l'ajout d'une 11e boisson
-- distincte sur un monde plafonné, ou toute boisson sur un monde non déverrouillé.
--
-- Comme pour throttle_drinks_insert() (fix_drinks_insert_hardening.sql), les imports serveur
-- (service_role, ou l'éditeur SQL Studio qui n'a aucune session utilisateur) ne sont jamais
-- bloqués : auth.uid() y vaut NULL.

CREATE OR REPLACE FUNCTION public.enforce_world_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_world_slug text;
  v_chosen_world text;
  v_extra_world text;
  v_plan text;
  v_has_sub boolean;
  v_locked boolean;
  v_unlimited boolean;
  v_already_has boolean;
  v_distinct_count integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW; -- service_role / éditeur SQL Studio : jamais bloqué
  END IF;

  SELECT w.slug INTO v_world_slug
  FROM drinks d JOIN worlds w ON w.id = d.world_id
  WHERE d.id = NEW.drink_id;

  IF v_world_slug IS NULL THEN
    RETURN NEW; -- drink_id invalide : laissé à la FK / logique existante, pas notre rôle ici
  END IF;

  SELECT chosen_world, extra_world, subscription_plan, has_subscription
  INTO v_chosen_world, v_extra_world, v_plan, v_has_sub
  FROM profiles WHERE id = NEW.user_id;

  -- Réplique isLocked() de WorldSelectionScreen.tsx
  IF v_chosen_world IS NULL THEN
    v_locked := false;
  ELSIF v_plan = 'extra' THEN
    v_locked := (v_world_slug <> v_chosen_world AND v_world_slug <> v_extra_world);
  ELSIF v_plan = 'current' THEN
    v_locked := (v_world_slug <> v_chosen_world);
  ELSIF v_has_sub THEN
    v_locked := false;
  ELSIF v_chosen_world = v_world_slug THEN
    v_locked := false;
  ELSE
    v_locked := true;
  END IF;

  IF v_locked THEN
    RAISE EXCEPTION 'World % is locked for this user', v_world_slug;
  END IF;

  -- Réplique isUnlimited() de WorldSelectionScreen.tsx
  IF v_plan = 'extra' THEN
    v_unlimited := (v_world_slug = v_chosen_world OR v_world_slug = v_extra_world);
  ELSIF v_plan = 'current' THEN
    v_unlimited := (v_world_slug = v_chosen_world);
  ELSIF v_has_sub THEN
    v_unlimited := true;
  ELSE
    v_unlimited := false;
  END IF;

  IF v_unlimited THEN
    RETURN NEW;
  END IF;

  -- Monde gratuit plafonné à 10 boissons distinctes : une note sur une boisson déjà
  -- présente (nouveau format/âge, édition) reste toujours autorisée.
  SELECT EXISTS (
    SELECT 1 FROM user_ratings ur
    JOIN drinks d ON d.id = ur.drink_id
    JOIN worlds w ON w.id = d.world_id
    WHERE ur.user_id = NEW.user_id AND w.slug = v_world_slug AND ur.drink_id = NEW.drink_id
  ) INTO v_already_has;

  IF v_already_has THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(DISTINCT ur.drink_id) INTO v_distinct_count
  FROM user_ratings ur
  JOIN drinks d ON d.id = ur.drink_id
  JOIN worlds w ON w.id = d.world_id
  WHERE ur.user_id = NEW.user_id AND w.slug = v_world_slug;

  IF v_distinct_count >= 10 THEN
    RAISE EXCEPTION 'Free tier limit of 10 drinks reached for world %', v_world_slug;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_world_access ON public.user_ratings;
CREATE TRIGGER trg_enforce_world_access
BEFORE INSERT ON public.user_ratings
FOR EACH ROW
EXECUTE FUNCTION public.enforce_world_access();
