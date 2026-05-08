-- supplement_definitions: the user's personal list of pills to track
CREATE TABLE supplement_definitions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name       text NOT NULL,
  dosage     text,
  notes      text,
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE supplement_definitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "supdef_select_own" ON supplement_definitions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "supdef_insert_own" ON supplement_definitions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "supdef_update_own" ON supplement_definitions
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "supdef_delete_own" ON supplement_definitions
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_supplement_definitions_user ON supplement_definitions(user_id);

-- supplement_logs: daily check-offs (one row per pill per day when taken)
CREATE TABLE supplement_logs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  supplement_id   uuid NOT NULL REFERENCES supplement_definitions(id) ON DELETE CASCADE,
  date            date NOT NULL,
  taken_at        timestamptz DEFAULT now(),
  UNIQUE (user_id, supplement_id, date)
);

ALTER TABLE supplement_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "suplog_select_own" ON supplement_logs
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "suplog_insert_own" ON supplement_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "suplog_update_own" ON supplement_logs
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "suplog_delete_own" ON supplement_logs
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_supplement_logs_user_date ON supplement_logs(user_id, date);
