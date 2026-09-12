-- Trouvé par l'audit du 05/09/2026 : la policy INSERT de user_login_days n'imposait aucune
-- contrainte sur login_date — un utilisateur pouvait insérer directement 100 lignes avec des
-- dates passées arbitraires en un seul appel, débloquant instantanément les badges "100 jours
-- de fidélité" sans jamais s'être vraiment connecté ces jours-là.
--
-- Le client calcule toujours login_date via `new Date().toISOString().split('T')[0]`
-- (UTC), voir DrinkListScreen.tsx/CollectionScreen.tsx — donc comparer à
-- (now() AT TIME ZONE 'utc')::date côté serveur correspond exactement à un usage légitime,
-- sans risque de faux rejet lié au fuseau horaire de l'utilisateur. Bonus : ça bloque aussi
-- la triche "je change l'heure de mon téléphone", puisque now() côté serveur fait autorité.
DROP POLICY IF EXISTS "Users can insert own login days" ON user_login_days;
CREATE POLICY "Users can insert own login days" ON user_login_days
  FOR INSERT WITH CHECK (auth.uid() = user_id AND login_date = (now() AT TIME ZONE 'utc')::date);
