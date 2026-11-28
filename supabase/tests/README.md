# Database tests

Automated tests for the row level security (RLS) policies on all 14 tables in
`public`, written in [pgTAP](https://pgtap.org/) and run by `supabase test db`.
The app-side checks (the reminders cron secret, where the service-role client
may be used) are Vitest tests in `/tests`.

Both run in GitHub Actions on every push and pull request
(`.github/workflows/tests.yml`), so nothing needs installing to get a result.

## What is covered

| File | What it checks |
|---|---|
| `000-setup-test-helpers.sql` | Installs the helpers (see below). Runs first. |
| `010-rls-guard-rails.sql` | Every table in `public` has RLS on and at least one policy; every view is `security_invoker`; the only `security definer` function is the signup trigger. These catch a future table or view nobody wrote a test for. |
| `020-rls-per-user-tables.sql` | The 12 tables keyed by `user_id`, 12 checks each, generated from one fixture list: another user can't read, insert as, update, take over (`update user_id`) or delete your rows; an anonymous visitor can't read or insert; your rows are byte-for-byte unchanged afterwards; and you *can* do all of it to your own rows (so a table that rejects everything can't pass by accident). `push_subscriptions` has no UPDATE policy, so even the owner can't update. A first check fails if a table with a `user_id` column is missing from the list. |
| `030-rls-profiles.sql` | Signup creates exactly one profile (name from metadata, else the email prefix; `setup_complete = false`); users read and update only their own; nobody can insert or delete a profile through the API; deleting the auth user removes it. |
| `040-rls-foods.sql` | Signed-in users see the shared library plus their own custom foods, never another user's; anonymous sees nothing; nobody can edit or delete library foods or another user's; nobody can add to the library, create a food in someone else's name, or turn their own food into a library food. |
| `050-foods-account-deletion.sql` | A deleted user's custom foods stay private, and users can't create foods that pass for library foods (regression test for the bug below). |

## Fixed bug: deleting an account published that user's custom foods

`foods.created_by` is `references profiles(id) on delete set null`, and the
select policy treated `created_by is null` as "shared library food". When a
user deleted their account, every custom food they created got
`created_by = null` and became visible to every signed-in user. A second route
to the same leak: a user could insert a food with `is_custom = false`, which
looks exactly like a library food once its creator is gone.

`050-foods-account-deletion.sql` reproduced both (CI against migrations
0001-0013: Bob saw 1 of Alice's foods, and the `is_custom = false` insert was
accepted). Migration `0014_private_foods_stay_private.sql` fixes it:

- every food with a creator is marked custom, and a check constraint
  (`created_by is null or is_custom`) keeps it that way;
- library foods are those with no creator **and** `is_custom = false`, so a
  deleted user's foods (`is_custom = true`) stay hidden.

Why not `on delete cascade`: `meals.food_id` is `on delete restrict`, so
cascading a user's foods could block deleting their account depending on the
order Postgres runs the cascades. With this fix the orphaned rows stay (old
meals keep pointing at them) but no one can see them. The app already inserts
custom foods with `is_custom: true` (`app/dashboard/meals/foods-actions.ts`),
so it needs no change. Foods already orphaned by past account deletions are
hidden as soon as the migration runs.

## Running them

**In CI:** push a branch. The `RLS policies (pgTAP)` job starts a throwaway
local Supabase with every migration applied and runs `supabase test db`; the
`App tests (Vitest)` job runs `npm test`.

**Locally** (needs Docker and the [Supabase CLI](https://supabase.com/docs/guides/cli)):

```bash
supabase start      # local Postgres + Auth with the migrations applied
supabase test db    # the pgTAP files in this folder
npm test            # the Vitest files in /tests
```

`supabase/config.toml` is only for this local stack; it changes nothing on the
hosted project. The tests never connect to the hosted project and use no keys.

## How the tests work

- Each file except `000` runs inside `begin; ... rollback;`, so nothing it
  writes survives.
- `000` creates a `tests` schema (never `public`) with helpers that do what the
  Supabase API does for a request: `tests.authenticate_as(uuid)` switches to the
  `authenticated` role and sets the JWT claims `auth.uid()` reads;
  `tests.authenticate_as_anon()` is a visitor with no session;
  `tests.reset_auth()` goes back to `postgres` (the table owner, which RLS
  doesn't apply to) for writing fixtures and inspecting what was really stored.
  `tests.alice()` and `tests.bob()` are the two fixed test users, and
  `tests.create_user()` signs one up by inserting into `auth.users`, so the real
  signup trigger runs.
- A denied write is checked two ways, because RLS answers differently:
  inserts and updates whose new row fails a policy raise `42501`, while updates
  and deletes of rows you can't see silently affect 0 rows.

### Adding a table

A new table in `public` fails `010` until it has RLS and a policy. If it has a
`user_id` column it also fails `020` until you add a row to
`tests.per_user_fixtures` there: an insert template (`{uid}`, `{date}`, `{n}`,
`{food}`, `{supdef}` are filled in), a harmless `set` clause, and whether it has
an UPDATE policy.
