-- Adds micronutrient tracking (iron, calcium, B12, zinc) to foods + meals
-- and corresponding daily targets to profiles. Also surfaces fibre as a
-- proper goal-tracked macro (fibre column already existed; now there's a
-- target for it).
--
-- Run this in Supabase SQL Editor after migrations 0001-0003.

-- ============================================================================
-- FOODS — per-serving micronutrient amounts
-- ============================================================================
alter table foods add column if not exists iron_mg    numeric not null default 0;
alter table foods add column if not exists calcium_mg numeric not null default 0;
alter table foods add column if not exists b12_mcg    numeric not null default 0;
alter table foods add column if not exists zinc_mg    numeric not null default 0;

-- ============================================================================
-- MEALS — denormalised per-log values (computed at insert from food row)
-- ============================================================================
alter table meals add column if not exists iron_mg    numeric not null default 0;
alter table meals add column if not exists calcium_mg numeric not null default 0;
alter table meals add column if not exists b12_mcg    numeric not null default 0;
alter table meals add column if not exists zinc_mg    numeric not null default 0;

-- ============================================================================
-- PROFILES — daily targets
-- ============================================================================
alter table profiles add column if not exists daily_fiber_target       int     not null default 30;
alter table profiles add column if not exists daily_iron_target_mg     numeric not null default 8;
alter table profiles add column if not exists daily_calcium_target_mg  numeric not null default 1000;
alter table profiles add column if not exists daily_b12_target_mcg     numeric not null default 2.4;
alter table profiles add column if not exists daily_zinc_target_mg     numeric not null default 11;

-- ============================================================================
-- DAILY_SUMMARIES VIEW — rebuild to include the new totals
-- ============================================================================
drop view if exists daily_summaries;

create view daily_summaries
with (security_invoker = true)
as
select
  p.id as user_id,
  d.date,
  coalesce(m.calories_total, 0)   as calories_total,
  coalesce(m.protein_total, 0)    as protein_total,
  coalesce(m.carbs_total, 0)      as carbs_total,
  coalesce(m.fat_total, 0)        as fat_total,
  coalesce(m.fiber_total, 0)      as fiber_total,
  coalesce(m.iron_total, 0)       as iron_total,
  coalesce(m.calcium_total, 0)    as calcium_total,
  coalesce(m.b12_total, 0)        as b12_total,
  coalesce(m.zinc_total, 0)       as zinc_total,
  coalesce(w.total_ml, 0)         as water_ml,
  (coalesce(w.glasses_count, 0) >= p.daily_water_glasses_target) as water_goal_hit,
  (wo.id is not null)             as workout_done,
  s.hours                         as sleep_hours,
  wl.weight_kg                    as weight_kg
from profiles p
cross join lateral (
  select distinct date from (
    select date from meals       where user_id = p.id
    union select date from water_logs  where user_id = p.id
    union select date from workouts    where user_id = p.id
    union select date from sleep_logs  where user_id = p.id
    union select date from weight_logs where user_id = p.id
  ) all_dates
) d
left join lateral (
  select
    sum(calories)   as calories_total,
    sum(protein_g)  as protein_total,
    sum(carbs_g)    as carbs_total,
    sum(fat_g)      as fat_total,
    sum(fiber_g)    as fiber_total,
    sum(iron_mg)    as iron_total,
    sum(calcium_mg) as calcium_total,
    sum(b12_mcg)    as b12_total,
    sum(zinc_mg)    as zinc_total
  from meals where user_id = p.id and date = d.date
) m on true
left join water_logs w  on w.user_id  = p.id and w.date  = d.date
left join lateral (
  select id from workouts where user_id = p.id and date = d.date and type <> 'rest' limit 1
) wo on true
left join sleep_logs s  on s.user_id  = p.id and s.date  = d.date
left join weight_logs wl on wl.user_id = p.id and wl.date = d.date;

-- ============================================================================
-- Backfill known seeded foods with reasonable micro values.
-- Sources: standard food composition tables (USDA / Indian FCT averages)
-- and product labels for the supplements. Tweak as needed.
-- ============================================================================
update foods set calcium_mg = 600, zinc_mg = 7.5, b12_mcg = 0
  where name = 'Supracal';

update foods set b12_mcg = 1500, iron_mg = 0
  where name = 'B12 capsule';

update foods set calcium_mg = 300, b12_mcg = 0.5, zinc_mg = 1.0
  where name = 'Cow milk';

update foods set calcium_mg = 380, b12_mcg = 0.5, iron_mg = 1.4, zinc_mg = 1.5
  where name = 'Pintola Oats + 250ml cow milk';

update foods set calcium_mg = 320, b12_mcg = 0.5, zinc_mg = 1.2, iron_mg = 0.3
  where name = 'B-Protin + 250ml cow milk';

update foods set calcium_mg = 120, b12_mcg = 0.4, zinc_mg = 0.5
  where name = 'Curd (dahi, plain)';

update foods set iron_mg = 1.4, zinc_mg = 1.0
  where name = 'Pintola High Protein Oats — Chocolate';

update foods set iron_mg = 0.3, calcium_mg = 5
  where name = 'Banana (medium)';

update foods set iron_mg = 1.4, calcium_mg = 18, zinc_mg = 0.7
  where name = 'Roti (whole wheat)';

update foods set iron_mg = 4.5, calcium_mg = 50, zinc_mg = 2.5
  where name = 'Dal chawal (plate)';
