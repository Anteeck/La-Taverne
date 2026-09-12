-- Sécurité : empêche un utilisateur de modifier lui-même has_subscription /
-- subscription_plan sur sa propre ligne profiles. La policy RLS
-- "update_own_profile" (auth.uid() = id) autorisait à modifier N'IMPORTE
-- QUELLE colonne de sa propre ligne, y compris ces deux-là — un utilisateur
-- connecté pouvait donc s'auto-attribuer un abonnement gratuit en appelant
-- directement supabase.from('profiles').update({has_subscription:true}).
--
-- Première tentative (REVOKE UPDATE (colonne) ... FROM authenticated) : ne
-- fonctionne PAS ici, car Supabase accorde déjà un GRANT UPDATE au niveau de
-- TOUTE la table à authenticated/anon (nécessaire pour PostgREST) — un REVOKE
-- ciblé sur une colonne ne retire rien tant que ce GRANT large existe encore
-- (vérifié en interrogeant information_schema.column_privileges : authenticated
-- et anon gardaient UPDATE sur has_subscription/subscription_plan malgré le
-- REVOKE). Solution robuste à la place : un trigger qui annule silencieusement
-- toute tentative de changer ces 2 colonnes, sauf si la requête vient du
-- rôle service_role (c'est-à-dire des Edge Functions revenuecat-webhook et
-- sync-subscription, jamais exposées à l'app cliente).
CREATE OR REPLACE FUNCTION public.prevent_client_subscription_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN
    IF NEW.has_subscription IS DISTINCT FROM OLD.has_subscription
       OR NEW.subscription_plan IS DISTINCT FROM OLD.subscription_plan THEN
      NEW.has_subscription := OLD.has_subscription;
      NEW.subscription_plan := OLD.subscription_plan;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_client_subscription_write ON public.profiles;
CREATE TRIGGER trg_prevent_client_subscription_write
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_client_subscription_write();
