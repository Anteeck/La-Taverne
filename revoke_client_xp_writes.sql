-- Sécurité (trouvé par l'audit pré-bêta du 05/09/2026) : la policy RLS "update_own_profile"
-- (auth.uid() = id) autorise à modifier N'IMPORTE QUELLE colonne de sa propre ligne profiles,
-- y compris xp_beer / xp_rum / xp_whisky. Un utilisateur connecté peut donc s'auto-attribuer
-- de l'XP illimité en appelant directement :
--   supabase.from('profiles').update({ xp_beer: 999999999 }).eq('id', monId)
-- ...ce qui contourne entièrement increment_xp() (add_increment_xp_rpc.sql), qui vérifie bien
-- auth.uid() = p_user_id mais ne protège en rien contre une écriture directe sur la table.
--
-- Même schéma que revoke_client_subscription_writes.sql (déjà en place pour has_subscription/
-- subscription_plan) : un trigger qui annule silencieusement toute tentative de modifier ces
-- 3 colonnes, SAUF si la requête vient de service_role OU d'un appel légitime à increment_xp().
--
-- Contrairement au cas has_subscription (jamais modifié en dehors des Edge Functions), ici
-- l'appelant légitime (increment_xp) tourne lui-même avec le rôle 'authenticated' de
-- l'utilisateur (SECURITY DEFINER ne change pas auth.role(), seulement le rôle Postgres
-- d'exécution) — impossible de distinguer les deux uniquement via auth.role(). On utilise donc
-- un drapeau de transaction (set_config(..., true) = local à la transaction en cours,
-- jamais visible depuis une autre connexion/requête) que seul increment_xp() peut poser.

CREATE OR REPLACE FUNCTION public.prevent_client_xp_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role'
     AND current_setting('app.allow_xp_write', true) IS DISTINCT FROM 'on' THEN
    IF NEW.xp_beer IS DISTINCT FROM OLD.xp_beer
       OR NEW.xp_rum IS DISTINCT FROM OLD.xp_rum
       OR NEW.xp_whisky IS DISTINCT FROM OLD.xp_whisky THEN
      NEW.xp_beer := OLD.xp_beer;
      NEW.xp_rum := OLD.xp_rum;
      NEW.xp_whisky := OLD.xp_whisky;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_client_xp_write ON public.profiles;
CREATE TRIGGER trg_prevent_client_xp_write
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_client_xp_write();

-- increment_xp() pose désormais le drapeau (local à sa propre transaction) avant d'écrire,
-- pour que le trigger ci-dessus le laisse passer. Reste par ailleurs identique à
-- add_increment_xp_rpc.sql (même vérification auth.uid() = p_user_id, même clamp GREATEST(0,...)).
CREATE OR REPLACE FUNCTION increment_xp(p_user_id uuid, p_world_slug text, p_delta int)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  PERFORM set_config('app.allow_xp_write', 'on', true);

  IF p_world_slug = 'whisky' THEN
    UPDATE profiles SET xp_whisky = GREATEST(0, COALESCE(xp_whisky, 0) + p_delta) WHERE id = p_user_id;
  ELSIF p_world_slug = 'rum' THEN
    UPDATE profiles SET xp_rum = GREATEST(0, COALESCE(xp_rum, 0) + p_delta) WHERE id = p_user_id;
  ELSE
    UPDATE profiles SET xp_beer = GREATEST(0, COALESCE(xp_beer, 0) + p_delta) WHERE id = p_user_id;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION increment_xp(uuid, text, int) TO authenticated;

-- Le bouton dev "XP" de WorldSelectionScreen.tsx (visible uniquement pour le compte créateur,
-- isCreatorAccount()) faisait un update direct de ces 3 colonnes à 0 — bloqué par le trigger
-- ci-dessus comme toute autre écriture directe. On lui donne le même laissez-passer via un RPC
-- dédié plutôt que d'affaiblir le trigger pour ce seul cas.
CREATE OR REPLACE FUNCTION reset_own_xp()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM set_config('app.allow_xp_write', 'on', true);
  UPDATE profiles SET xp_beer = 0, xp_whisky = 0, xp_rum = 0 WHERE id = auth.uid();
END;
$$;

GRANT EXECUTE ON FUNCTION reset_own_xp() TO authenticated;
