-- Energy + Meditation tracking
-- Run this in Supabase SQL Editor after migrations 0001 and 0002.

-- ============================================================================
-- ENERGY LOGS (one per day)
-- ============================================================================
create type energy_level as enum ('high', 'medium', 'low');

create table energy_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  level energy_level not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);
create index energy_logs_user_date_idx on energy_logs (user_id, date desc);
create trigger energy_logs_updated_at
  before update on energy_logs
  for each row execute function set_updated_at();

-- ============================================================================
-- MEDITATION LOGS (multiple sessions per day allowed)
-- ============================================================================
create table meditation_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  minutes int not null check (minutes > 0),
  source text not null default 'manual' check (source in ('manual', 'timer')),
  created_at timestamptz not null default now()
);
create index meditation_logs_user_date_idx on meditation_logs (user_id, date desc);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table energy_logs     enable row level security;
alter table meditation_logs enable row level security;

create policy "energy_select_own" on energy_logs for select using (auth.uid() = user_id);
create policy "energy_insert_own" on energy_logs for insert with check (auth.uid() = user_id);
create policy "energy_update_own" on energy_logs for update using (auth.uid() = user_id);
create policy "energy_delete_own" on energy_logs for delete using (auth.uid() = user_id);

create policy "meditation_select_own" on meditation_logs for select using (auth.uid() = user_id);
create policy "meditation_insert_own" on meditation_logs for insert with check (auth.uid() = user_id);
create policy "meditation_update_own" on meditation_logs for update using (auth.uid() = user_id);
create policy "meditation_delete_own" on meditation_logs for delete using (auth.uid() = user_id);
