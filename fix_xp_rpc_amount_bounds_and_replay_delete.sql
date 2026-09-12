-- Trouvé par l'audit sécurité RLS du 07/09/2026 : les fixes anti-triche XP du 05/09
-- (revoke_client_xp_writes.sql, fix_quest_replay_exploit.sql) bloquent bien l'écriture
-- DIRECTE sur profiles/awarded_ids/rewarded_ids, mais laissent deux trous résiduels :
--
-- 1) increment_xp / award_monthly_quest_xp / award_weekly_bonus_xp vérifient bien
--    auth.uid() = p_user_id, mais ne bornent JAMAIS le montant fourni par le client
--    (p_delta / p_xp) — un utilisateur authentifié peut appeler directement
--    supabase.rpc('increment_xp', {p_user_id: moi, p_world_slug:'beer', p_delta: 999999999})
--    et s'auto-créditer un montant arbitraire. Valeurs légitimes actuelles (voir
--    src/lib/questRewards.ts COLLECT_XP=50, WEEKLY_XP=30, et src/lib/quests.ts, xp max=500) :
--    on borne avec une marge de sécurité généreuse plutôt que la valeur exacte, pour ne pas
--    casser un futur ajustement mineur des constantes côté app.
--
-- 2) quest_baselines et weekly_quest_picks gardaient leur policy FOR ALL d'origine
--    (add_quest_sync_tables.sql), qui autorise aussi le DELETE. Les triggers d'immuabilité
--    n'interceptent que l'UPDATE — un DELETE puis ré-INSERT (via l'upsert normal de l'app,
--    ou award_weekly_bonus_xp qui fait déjà un INSERT ON CONFLICT DO NOTHING) recrée la ligne
--    à l'état initial et permet de rejouer une récompense déjà obtenue ce mois/cette semaine.

-- ───────────────────────── 1) Bornes sur les montants XP ─────────────────────────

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
  IF p_delta < -100 OR p_delta > 100 THEN
    RAISE EXCEPTION 'Invalid XP amount';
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

CREATE OR REPLACE FUNCTION award_monthly_quest_xp(p_user_id uuid, p_world_slug text, p_month_key text, p_quest_id int, p_xp int)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_awarded jsonb;
BEGIN
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF p_xp < 0 OR p_xp > 1000 THEN
    RAISE EXCEPTION 'Invalid XP amount';
  END IF;

  INSERT INTO monthly_quest_awards (user_id, world_slug, month_key, awarded_ids)
  VALUES (p_user_id, p_world_slug, p_month_key, '[]'::jsonb)
  ON CONFLICT (user_id, world_slug, month_key) DO NOTHING;

  SELECT awarded_ids INTO v_awarded FROM monthly_quest_awards
    WHERE user_id = p_user_id AND world_slug = p_world_slug AND month_key = p_month_key
    FOR UPDATE;

  IF v_awarded @> jsonb_build_array(p_quest_id) THEN
    RETURN false;
  END IF;

  UPDATE monthly_quest_awards
  SET awarded_ids = v_awarded || jsonb_build_array(p_quest_id), updated_at = now()
  WHERE user_id = p_user_id AND world_slug = p_world_slug AND month_key = p_month_key;

  PERFORM set_config('app.allow_xp_write', 'on', true);
  IF p_world_slug = 'whisky' THEN
    UPDATE profiles SET xp_whisky = GREATEST(0, COALESCE(xp_whisky, 0) + p_xp) WHERE id = p_user_id;
  ELSIF p_world_slug = 'rum' THEN
    UPDATE profiles SET xp_rum = GREATEST(0, COALESCE(xp_rum, 0) + p_xp) WHERE id = p_user_id;
  ELSE
    UPDATE profiles SET xp_beer = GREATEST(0, COALESCE(xp_beer, 0) + p_xp) WHERE id = p_user_id;
  END IF;

  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION award_weekly_bonus_xp(p_user_id uuid, p_world_slug text, p_week_num int, p_drink_id text, p_xp int)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rewarded jsonb;
BEGIN
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF p_xp < 0 OR p_xp > 100 THEN
    RAISE EXCEPTION 'Invalid XP amount';
  END IF;

  PERFORM set_config('app.allow_quest_bookkeeping_write', 'on', true);

  INSERT INTO weekly_quest_picks (user_id, world_slug, week_num, picks, rewarded_ids)
  VALUES (p_user_id, p_world_slug, p_week_num, '[]'::jsonb, '[]'::jsonb)
  ON CONFLICT (user_id, world_slug, week_num) DO NOTHING;

  SELECT COALESCE(rewarded_ids, '[]'::jsonb) INTO v_rewarded FROM weekly_quest_picks
    WHERE user_id = p_user_id AND world_slug = p_world_slug AND week_num = p_week_num
    FOR UPDATE;

  IF v_rewarded @> jsonb_build_array(p_drink_id) THEN
    RETURN false;
  END IF;

  UPDATE weekly_quest_picks
  SET rewarded_ids = v_rewarded || jsonb_build_array(p_drink_id)
  WHERE user_id = p_user_id AND world_slug = p_world_slug AND week_num = p_week_num;

  PERFORM set_config('app.allow_xp_write', 'on', true);
  IF p_world_slug = 'whisky' THEN
    UPDATE profiles SET xp_whisky = GREATEST(0, COALESCE(xp_whisky, 0) + p_xp) WHERE id = p_user_id;
  ELSIF p_world_slug = 'rum' THEN
    UPDATE profiles SET xp_rum = GREATEST(0, COALESCE(xp_rum, 0) + p_xp) WHERE id = p_user_id;
  ELSE
    UPDATE profiles SET xp_beer = GREATEST(0, COALESCE(xp_beer, 0) + p_xp) WHERE id = p_user_id;
  END IF;

  RETURN true;
END;
$$;

-- ───────────────────── 2) Retire le DELETE client résiduel ─────────────────────
-- Remplace les policies FOR ALL par SELECT + INSERT + UPDATE explicites (identiques à avant
-- pour ces 3 opérations, `picks`/upsert continuent de fonctionner normalement), sans policy
-- DELETE — RLS refuse alors le DELETE par défaut (aucune policy ne le couvre).

DROP POLICY IF EXISTS "Users can manage their own baselines" ON quest_baselines;
CREATE POLICY "Users can read their own baselines" ON quest_baselines
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own baselines" ON quest_baselines
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own baselines" ON quest_baselines
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own weekly picks" ON weekly_quest_picks;
CREATE POLICY "Users can read their own weekly picks" ON weekly_quest_picks
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own weekly picks" ON weekly_quest_picks
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own weekly picks" ON weekly_quest_picks
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
