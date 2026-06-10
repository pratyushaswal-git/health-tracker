-- Removes micronutrient tracking (iron, calcium, B12, zinc) from the app.
-- Fibre stays — it remains a goal-tracked macro on meals + profile targets.
--
-- The daily_summaries view references the meals micro columns, so it must be
-- dropped before the columns and recreated without the micro totals.
--
-- Run this in Supabase SQL Editor after migrations 0001-0009.
-- NOTE: this permanently deletes all logged micro data.

-- ============================================================================
-- DAILY_SUMMARIES VIEW — rebuild without micro totals (fibre kept)
-- ============================================================================
drop view if exists daily_summaries;

-- ============================================================================
-- FOODS — drop per-serving micro amounts
-- ============================================================================
alter table foods drop column if exists iron_mg;
alter table foods drop column if exists calcium_mg;
alter table foods drop column if exists b12_mcg;
alter table foods drop column if exists zinc_mg;

-- ============================================================================
-- MEALS — drop denormalised micro values
-- ============================================================================
alter table meals drop column if exists iron_mg;
alter table meals drop column if exists calcium_mg;
alter table meals drop column if exists b12_mcg;
alter table meals drop column if exists zinc_mg;

-- ============================================================================
-- PROFILES — drop micro daily targets (daily_fiber_target stays)
-- ============================================================================
alter table profiles drop column if exists daily_iron_target_mg;
alter table profiles drop column if exists daily_calcium_target_mg;
alter table profiles drop column if exists daily_b12_target_mcg;
alter table profiles drop column if exists daily_zinc_target_mg;

-- ============================================================================
-- Recreate the view (same as 0004 minus iron/calcium/b12/zinc totals)
-- ============================================================================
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
    sum(fiber_g)    as fiber_total
  from meals where user_id = p.id and date = d.date
) m on true
left join water_logs w  on w.user_id  = p.id and w.date  = d.date
left join lateral (
  select id from workouts where user_id = p.id and date = d.date and type <> 'rest' limit 1
) wo on true
left join sleep_logs s  on s.user_id  = p.id and s.date  = d.date
left join weight_logs wl on wl.user_id = p.id and wl.date = d.date;
