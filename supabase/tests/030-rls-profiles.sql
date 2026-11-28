-- profiles: one row per user, created by the handle_new_user trigger when the
-- auth.users row is inserted. Users can read and update only their own row;
-- there is no INSERT or DELETE policy, so neither is possible through the API.

begin;
select plan(16);

-- Alice signs up with a name in her metadata, Bob without one.
select tests.create_user(tests.alice(), 'alice@example.test', 'Alice');
select tests.create_user(tests.bob(),   'bob.smith@example.test');

-- ---------------------------------------------------------------------------
-- The signup trigger
-- ---------------------------------------------------------------------------
select is((select count(*)::int from profiles where id = tests.alice()), 1,
  'signing up creates exactly one profile');
select is((select name from profiles where id = tests.alice()), 'Alice',
  'the profile name comes from the signup metadata');
select is((select name from profiles where id = tests.bob()), 'bob.smith',
  'with no name in the metadata, the profile name is the email prefix');
select is((select setup_complete from profiles where id = tests.alice()), false,
  'a new profile starts with setup_complete = false, so onboarding runs');

-- ---------------------------------------------------------------------------
-- Alice, signed in
-- ---------------------------------------------------------------------------
select tests.authenticate_as(tests.alice());

select results_eq('select id from profiles', array[tests.alice()],
  'Alice sees her own profile and no one else''s');

with u as (update profiles set name = 'Alice A.' where id = tests.alice() returning 1)
select is(count(*)::int, 1, 'Alice can update her own profile') from u;

with u as (update profiles set name = 'hacked' where id = tests.bob() returning 1)
select is(count(*)::int, 0, 'Alice cannot update Bob''s profile') from u;

select throws_ok(
  $$ update profiles set id = gen_random_uuid() where id = tests.alice() $$,
  '42501', null, 'Alice cannot change her profile id to someone else''s');

select throws_ok(
  $$ insert into profiles (id, name) values (gen_random_uuid(), 'Mallory') $$,
  '42501', null, 'a signed-in user cannot insert a profile directly');

with d as (delete from profiles where id = tests.alice() returning 1)
select is(count(*)::int, 0, 'Alice cannot delete her own profile directly') from d;

with d as (delete from profiles where id = tests.bob() returning 1)
select is(count(*)::int, 0, 'Alice cannot delete Bob''s profile') from d;

-- ---------------------------------------------------------------------------
-- A visitor who isn't signed in
-- ---------------------------------------------------------------------------
select tests.authenticate_as_anon();

select is((select count(*)::int from profiles), 0, 'an anonymous visitor sees no profiles');

with u as (update profiles set name = 'hacked' returning 1)
select is(count(*)::int, 0, 'an anonymous visitor cannot update any profile') from u;

select throws_ok(
  $$ insert into profiles (id, name) values (gen_random_uuid(), 'Mallory') $$,
  '42501', null, 'an anonymous visitor cannot insert a profile');

-- ---------------------------------------------------------------------------
-- What is actually stored
-- ---------------------------------------------------------------------------
select tests.reset_auth();

select results_eq(
  $$ select id, name from profiles where id in (tests.alice(), tests.bob()) order by name $$,
  $$ values (tests.alice(), 'Alice A.'), (tests.bob(), 'bob.smith') $$,
  'both profiles still exist; only Alice''s own edit landed');

-- Deleting the account (auth.users) is the one way a profile goes away.
delete from auth.users where id = tests.bob();
select is((select count(*)::int from profiles where id = tests.bob()), 0,
  'deleting the auth user deletes their profile');

select * from finish();
rollback;
