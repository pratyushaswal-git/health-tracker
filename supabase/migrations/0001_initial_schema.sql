-- Healthtracker initial schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query → paste → Run).

-- ============================================================================
-- ENUMS
-- ============================================================================
create type meal_type as enum ('breakfast', 'lunch', 'dinner', 'snack', 'supplement');
create type workout_type as enum ('strength', 'yoga', 'cardio', 'hiit', 'walk-run', 'mobility', 'striking', 'rest');
create type sleep_quality as enum ('deep', 'good', 'okay', 'broken');

-- ============================================================================
-- PROFILES (extends auth.users)
-- ============================================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  daily_calorie_target int not null default 2290,
  daily_protein_target int not null default 120,
  daily_carbs_target int not null default 245,
  daily_fat_target int not null default 70,
  daily_water_glasses_target int not null default 16,
  height_cm numeric,
  weight_kg_starting numeric,
  goal_weight_kg numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile row on signup
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================================
-- WATER LOGS
-- ============================================================================
create table water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  glasses_count int not null default 0 check (glasses_count >= 0),
  total_ml int generated always as (glasses_count * 250) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);
create index water_logs_user_date_idx on water_logs (user_id, date desc);

-- ============================================================================
-- FOODS (custom + shared library)
-- ============================================================================
create table foods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text,
  serving_size_g numeric not null,
  serving_description text,
  calories numeric not null,
  protein_g numeric not null default 0,
  carbs_g numeric not null default 0,
  fat_g numeric not null default 0,
  fiber_g numeric not null default 0,
  is_custom boolean not null default true,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index foods_name_idx on foods using gin (to_tsvector('simple', name));
create index foods_created_by_idx on foods (created_by);

-- ============================================================================
-- MEALS (each row = a logged eating event)
-- ============================================================================
create table meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  food_id uuid not null references foods(id) on delete restrict,
  date date not null,
  time timestamptz not null default now(),
  meal_type meal_type not null,
  serving_multiplier numeric not null default 1 check (serving_multiplier > 0),
  -- Denormalized at insert time (CLAUDE.md spec) so historical edits to a food
  -- don't retroactively rewrite logged calorie totals.
  calories numeric not null,
  protein_g numeric not null,
  carbs_g numeric not null,
  fat_g numeric not null,
  fiber_g numeric not null default 0,
  created_at timestamptz not null default now()
);
create index meals_user_date_idx on meals (user_id, date desc);

-- ============================================================================
-- WORKOUTS
-- ============================================================================
create table workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  type workout_type not null,
  duration_mins int check (duration_mins >= 0),
  notes text,
  created_at timestamptz not null default now()
);
create index workouts_user_date_idx on workouts (user_id, date desc);

-- ============================================================================
-- SLEEP
-- ============================================================================
create table sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  hours numeric not null check (hours >= 0 and hours <= 24),
  quality sleep_quality,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);
create index sleep_logs_user_date_idx on sleep_logs (user_id, date desc);

-- ============================================================================
-- WEIGHT
-- ============================================================================
create table weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  weight_kg numeric not null check (weight_kg > 0),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);
create index weight_logs_user_date_idx on weight_logs (user_id, date desc);

-- ============================================================================
-- BODY MEASUREMENTS
-- ============================================================================
create table measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  waist_cm numeric,
  chest_cm numeric,
  arms_cm numeric,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);
create index measurements_user_date_idx on measurements (user_id, date desc);

-- ============================================================================
-- DAILY SUMMARIES VIEW
-- ============================================================================
create or replace view daily_summaries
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
  -- distinct dates this user has any activity on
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
    sum(calories) as calories_total,
    sum(protein_g) as protein_total,
    sum(carbs_g)   as carbs_total,
    sum(fat_g)     as fat_total,
    sum(fiber_g)   as fiber_total
  from meals where user_id = p.id and date = d.date
) m on true
left join water_logs w  on w.user_id  = p.id and w.date  = d.date
left join lateral (
  select id from workouts where user_id = p.id and date = d.date and type <> 'rest' limit 1
) wo on true
left join sleep_logs s  on s.user_id  = p.id and s.date  = d.date
left join weight_logs wl on wl.user_id = p.id and wl.date = d.date;

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table profiles      enable row level security;
alter table water_logs    enable row level security;
alter table foods         enable row level security;
alter table meals         enable row level security;
alter table workouts      enable row level security;
alter table sleep_logs    enable row level security;
alter table weight_logs   enable row level security;
alter table measurements  enable row level security;

-- profiles: read/update only your own row
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);
-- (insert handled by trigger; delete handled by auth.users cascade)

-- generic per-user table policies
create policy "water_select_own"   on water_logs   for select using (auth.uid() = user_id);
create policy "water_insert_own"   on water_logs   for insert with check (auth.uid() = user_id);
create policy "water_update_own"   on water_logs   for update using (auth.uid() = user_id);
create policy "water_delete_own"   on water_logs   for delete using (auth.uid() = user_id);

create policy "meals_select_own"   on meals        for select using (auth.uid() = user_id);
create policy "meals_insert_own"   on meals        for insert with check (auth.uid() = user_id);
create policy "meals_update_own"   on meals        for update using (auth.uid() = user_id);
create policy "meals_delete_own"   on meals        for delete using (auth.uid() = user_id);

create policy "workouts_select_own" on workouts    for select using (auth.uid() = user_id);
create policy "workouts_insert_own" on workouts    for insert with check (auth.uid() = user_id);
create policy "workouts_update_own" on workouts    for update using (auth.uid() = user_id);
create policy "workouts_delete_own" on workouts    for delete using (auth.uid() = user_id);

create policy "sleep_select_own"   on sleep_logs   for select using (auth.uid() = user_id);
create policy "sleep_insert_own"   on sleep_logs   for insert with check (auth.uid() = user_id);
create policy "sleep_update_own"   on sleep_logs   for update using (auth.uid() = user_id);
create policy "sleep_delete_own"   on sleep_logs   for delete using (auth.uid() = user_id);

create policy "weight_select_own"  on weight_logs  for select using (auth.uid() = user_id);
create policy "weight_insert_own"  on weight_logs  for insert with check (auth.uid() = user_id);
create policy "weight_update_own"  on weight_logs  for update using (auth.uid() = user_id);
create policy "weight_delete_own"  on weight_logs  for delete using (auth.uid() = user_id);

create policy "measurements_select_own" on measurements for select using (auth.uid() = user_id);
create policy "measurements_insert_own" on measurements for insert with check (auth.uid() = user_id);
create policy "measurements_update_own" on measurements for update using (auth.uid() = user_id);
create policy "measurements_delete_own" on measurements for delete using (auth.uid() = user_id);

-- foods: shared (created_by IS NULL) visible to all authenticated users;
-- custom foods only visible to creator.
create policy "foods_select_shared_or_own" on foods
  for select using (
    auth.uid() is not null and (created_by is null or created_by = auth.uid())
  );
create policy "foods_insert_own" on foods
  for insert with check (auth.uid() = created_by);
create policy "foods_update_own" on foods
  for update using (auth.uid() = created_by);
create policy "foods_delete_own" on foods
  for delete using (auth.uid() = created_by);

-- ============================================================================
-- updated_at trigger helper
-- ============================================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at    before update on profiles    for each row execute function set_updated_at();
create trigger water_logs_updated_at  before update on water_logs  for each row execute function set_updated_at();
