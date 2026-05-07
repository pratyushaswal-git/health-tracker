-- Compound indexes on (user_id, date) for all 8 tracker tables.
-- Every dashboard and tracker query filters by exactly these two columns.
-- Without compound indexes Postgres does a per-user scan and then filters
-- by date. With them it jumps straight to the matching rows.
-- Negligible now (small data), but query time grows linearly without these
-- as logs accumulate — 365+ rows/year per table × 8 tables.

CREATE INDEX IF NOT EXISTS idx_water_logs_user_date      ON water_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_meals_user_date           ON meals(user_id, date);
CREATE INDEX IF NOT EXISTS idx_workouts_user_date        ON workouts(user_id, date);
CREATE INDEX IF NOT EXISTS idx_sleep_logs_user_date      ON sleep_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_weight_logs_user_date     ON weight_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_measurements_user_date    ON measurements(user_id, date);
CREATE INDEX IF NOT EXISTS idx_energy_logs_user_date     ON energy_logs(user_id, date);
CREATE INDEX IF NOT EXISTS idx_meditation_logs_user_date ON meditation_logs(user_id, date);
