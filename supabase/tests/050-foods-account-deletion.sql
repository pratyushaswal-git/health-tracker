-- Regression test: deleting an account must not publish that user's custom
-- foods.
--
-- foods.created_by references profiles(id) ON DELETE SET NULL, and before
-- migration 0014 the select policy treated "created_by is null" as "shared
-- library food". So when a user deleted their account, every custom food they
-- made got created_by = null and became visible to every other signed-in user.
-- Checks 3 and 4 failed against migrations 0001-0013 (CI, Nov 2026) and pass
-- with 0014 applied.

begin;
select plan(5);

select tests.create_user(tests.alice(), 'alice@example.test', 'Alice');
select tests.create_user(tests.bob(),   'bob@example.test',   'Bob');

-- Alice adds a private food the way the app does (as herself, through RLS).
select tests.authenticate_as(tests.alice());
insert into foods (name, serving_size_g, calories, is_custom, created_by)
values ('Alice''s private smoothie', 300, 280, true, tests.alice());

-- Before: Bob can't see it.
select tests.authenticate_as(tests.bob());
select is((select count(*)::int from foods where name = 'Alice''s private smoothie'), 0,
  'before deletion, Bob cannot see Alice''s custom food');

-- Alice deletes her account (what Supabase does: the auth.users row goes).
select tests.reset_auth();
delete from auth.users where id = tests.alice();

select is((select count(*)::int from profiles where id = tests.alice()), 0,
  'Alice''s account and profile are gone');

select tests.authenticate_as(tests.bob());

select is((select count(*)::int from foods where name = 'Alice''s private smoothie'), 0,
  'after Alice deletes her account, Bob still cannot see her custom food');

-- The same leak by another route: a food a user marks is_custom = false looks
-- exactly like a library food once its creator is gone. Users should not be
-- able to create such rows at all.
select throws_ok(
  format($$ insert into foods (name, serving_size_g, calories, is_custom, created_by)
            values ('Bob''s food marked as not custom', 100, 100, false, %L) $$, tests.bob()),
  null::char(5), null, 'a user cannot create a food marked is_custom = false');

-- Positive control: whatever the fix, Bob must still see the shared library.
select cmp_ok((select count(*)::int from foods where created_by is null and not is_custom), '>', 1,
  'Bob still sees the shared food library');

select * from finish();
rollback;
