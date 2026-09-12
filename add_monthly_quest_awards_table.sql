-- Sauvegarde des quêtes mensuelles déjà récompensées (synchro multi-appareils).
-- Sans cette table, l'état "récompensé" ne vivait que dans AsyncStorage : une
-- réinstallation de l'app (ex. nouveau build EAS) le remettait à zéro et
-- re-créditait l'XP de quêtes déjà validées ce mois-ci.
CREATE TABLE IF NOT EXISTS monthly_quest_awards (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  world_slug text NOT NULL,
  month_key text NOT NULL,
  awarded_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, world_slug, month_key)
);

ALTER TABLE monthly_quest_awards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own monthly quest awards"
  ON monthly_quest_awards FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
