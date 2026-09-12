-- Script ponctuel (test manuel) : réinitialise l'abonnement "Extra" du compte
-- antoine.fabrowski@gmail.com (compte réellement utilisé pour tester l'app — corrigé le
-- 11/09/2026, le script ciblait par erreur antoinefabpro@gmail.com, un compte différent, d'où
-- l'absence d'effet observée sur l'app lors des tests précédents) pour rejouer le flux d'achat
-- + choix du monde bonus depuis le début.
--
-- subscription_plan/has_subscription sont protégées par un trigger (voir
-- revoke_client_subscription_writes.sql) qui annule silencieusement toute modification de ces
-- colonnes tant qu'elle ne vient pas du rôle service_role — même ce script, exécuté depuis le
-- SQL Editor, serait bloqué sans le désactiver temporairement ici.
--
-- ⚠️ Ne touche pas à chosen_world (le monde principal reste inchangé) — seuls l'abonnement et
-- le monde bonus sont réinitialisés.
--
-- ⚠️ Si l'achat "Extra" est encore actif côté RevenueCat/App Store (sandbox), l'app peut le
-- resynchroniser tout seul au prochain lancement (syncPurchasesWithSupabase) et réécrire
-- subscription_plan='extra' — si ça se reproduit après ce script, il faut aussi annuler
-- l'abonnement sandbox lui-même (Réglages iOS > compte sandbox, ou Play Console).

ALTER TABLE public.profiles DISABLE TRIGGER trg_prevent_client_subscription_write;

UPDATE public.profiles
SET subscription_plan = NULL,
    has_subscription = false,
    extra_world = NULL
WHERE id = (SELECT id FROM auth.users WHERE email = 'antoine.fabrowski@gmail.com');

ALTER TABLE public.profiles ENABLE TRIGGER trg_prevent_client_subscription_write;

-- Vérification : doit afficher subscription_plan=NULL, has_subscription=false, extra_world=NULL
SELECT id, subscription_plan, has_subscription, chosen_world, extra_world
FROM public.profiles
WHERE id = (SELECT id FROM auth.users WHERE email = 'antoine.fabrowski@gmail.com');
