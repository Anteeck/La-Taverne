-- Baseline mensuelle des quêtes (synchro multi-appareils)
CREATE TABLE IF NOT EXISTS quest_baselines (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  world_slug text NOT NULL,
  month_key text NOT NULL,
  baseline jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, world_slug, month_key)
);

ALTER TABLE quest_baselines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own baselines"
  ON quest_baselines FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Picks hebdomadaires des quêtes (synchro multi-appareils)
CREATE TABLE IF NOT EXISTS weekly_quest_picks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  world_slug text NOT NULL,
  week_num integer NOT NULL,
  picks jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, world_slug, week_num)
);

ALTER TABLE weekly_quest_picks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own weekly picks"
  ON weekly_quest_picks FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
