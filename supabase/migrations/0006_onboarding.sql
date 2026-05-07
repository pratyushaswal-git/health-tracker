-- Adds columns for the onboarding wizard and first-login detection.

-- Flag to know whether a user has completed setup.
-- Default false so new signups are routed to the onboarding wizard.
alter table profiles
  add column if not exists setup_complete boolean not null default false;

-- Grandfather all existing profiles as already set up.
update profiles set setup_complete = true;

-- Age in years — needed for the Mifflin-St Jeor BMR formula.
alter table profiles
  add column if not exists age int;

-- Biological sex for the BMR formula.
alter table profiles
  add column if not exists sex text check (sex in ('male', 'female'));

-- Activity level — stored so the calculator can be re-run later.
alter table profiles
  add column if not exists activity_level text
  check (activity_level in (
    'sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'
  ));

-- Fitness goal — stored so the calculator can be re-run later.
alter table profiles
  add column if not exists fitness_goal text
  check (fitness_goal in (
    'lose_fast', 'lose_slow', 'maintain', 'gain_muscle'
  ));
