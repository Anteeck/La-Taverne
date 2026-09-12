-- Limite le nombre d'appels à la fonction ai-drink-search (Claude + Tavily, payants) par
-- utilisateur — sans ça, un compte authentifié (création gratuite en libre-service) peut
-- boucler dessus sans aucune limite et faire exploser la facture Anthropic/Tavily du
-- développeur. Audit sécurité du 07/09/2026.
--
-- Cette table n'a AUCUNE policy RLS accordée à anon/authenticated : la fonction Edge l'utilise
-- via la service_role key (qui contourne RLS), donc un client ne peut ni la lire ni l'écrire
-- directement (impossible de réinitialiser son propre compteur).
create table if not exists public.ai_search_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null default now(),
  count int not null default 0
);

alter table public.ai_search_usage enable row level security;
-- Aucune policy créée volontairement : RLS activé + 0 policy = accès refusé à anon/authenticated,
-- seule la service_role key (utilisée par la fonction Edge) peut lire/écrire cette table.
