-- Table historique XP
CREATE TABLE xp_logs (
  id          uuid         DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     uuid         REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  world_slug  text         NOT NULL,
  xp_delta    integer      NOT NULL,
  reason      text         NOT NULL,
  created_at  timestamptz  DEFAULT now()
);

CREATE INDEX xp_logs_user_world ON xp_logs(user_id, world_slug, created_at DESC);

ALTER TABLE xp_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own xp logs"   ON xp_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users insert own xp logs" ON xp_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
