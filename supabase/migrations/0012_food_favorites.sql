-- food_favorites: a user's starred foods. A join table is required because
-- foods are a shared global library (created_by IS NULL) plus per-user custom
-- foods — a favorite flag can't live on the foods row itself.
--
-- Run this in Supabase SQL Editor after migrations 0001-0011.

CREATE TABLE food_favorites (
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  food_id    uuid NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, food_id)
);

ALTER TABLE food_favorites ENABLE ROW LEVEL SECURITY;

-- Users only ever see and manage their own favorites.
CREATE POLICY "food_favorites_own" ON food_favorites
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_food_favorites_user ON food_favorites(user_id);
