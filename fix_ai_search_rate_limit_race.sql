-- Corrige une race TOCTOU sur le quota anti-abus de ai-drink-search : le code précédent lisait
-- le compteur (SELECT), le comparait au plafond, puis l'écrivait (UPSERT) en deux étapes
-- séparées côté Edge Function. Deux appels concurrents du même utilisateur (double-tap rapide,
-- deux appareils connectés en même temps) pouvaient tous les deux lire le même compteur avant
-- qu'aucun n'ait encore écrit sa mise à jour, dépassant ainsi le plafond de RATE_LIMIT_MAX
-- appels — chaque appel déclenchant un appel Claude + Tavily payants. Audit sécurité du
-- 10/09/2026 (suite de add_ai_search_rate_limit.sql du 07/09/2026).
--
-- Cette fonction remplace le SELECT+UPSERT en deux temps par un unique INSERT ... ON CONFLICT
-- DO UPDATE : Postgres verrouille la ligne concernée pendant toute l'opération, donc deux appels
-- concurrents pour le même user_id sont sérialisés par le moteur lui-même (le second attend que
-- le premier ait fini avant de lire/écrire), éliminant la fenêtre de course. Le compteur est
-- systématiquement incrémenté avant vérification côté appelant (qui compare le count retourné
-- au plafond) — un appel qui dépasse le plafond est simplement rejeté après coup, sans jamais
-- perdre le décompte d'un autre appel concurrent.
create or replace function public.increment_ai_search_usage(p_user_id uuid, p_window_ms bigint)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_count int;
begin
  insert into public.ai_search_usage (user_id, window_start, count)
  values (p_user_id, v_now, 1)
  on conflict (user_id) do update set
    window_start = case
      when (extract(epoch from (v_now - ai_search_usage.window_start)) * 1000) > p_window_ms
      then v_now
      else ai_search_usage.window_start
    end,
    count = case
      when (extract(epoch from (v_now - ai_search_usage.window_start)) * 1000) > p_window_ms
      then 1
      else ai_search_usage.count + 1
    end
  returning count into v_count;

  return v_count;
end;
$$;

-- Aucune policy/grant à anon/authenticated : comme la table elle-même, cette fonction n'est
-- appelée que via la service_role key côté Edge Function (qui contourne RLS mais respecte
-- quand même les GRANT sur les fonctions) — revoke explicite par précaution.
revoke all on function public.increment_ai_search_usage(uuid, bigint) from public, anon, authenticated;
