-- Table to track unique login days per user (for "Fidèle" / login_days badges)
CREATE TABLE IF NOT EXISTS user_login_days (
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  login_date DATE NOT NULL DEFAULT CURRENT_DATE,
  PRIMARY KEY (user_id, login_date)
);

ALTER TABLE user_login_days ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own login days" ON user_login_days
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can select own login days" ON user_login_days
  FOR SELECT USING (auth.uid() = user_id);
