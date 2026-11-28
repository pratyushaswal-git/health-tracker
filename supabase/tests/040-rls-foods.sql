-- foods: a shared library (created_by is null, seeded by the migrations) plus
-- each user's own custom foods (created_by = the user). Signed-in users see the
-- library and their own foods; only the creator may change or delete a custom
-- food; nobody can change the library or add to it through the API.

begin;
select plan(19);

select tests.create_user(tests.alice(), 'alice@example.test', 'Alice');
select tests.create_user(tests.bob(),   'bob@example.test',   'Bob');

-- Fixed ids: one library food plus a custom food for each user.
insert into foods (id, name, serving_size_g, calories, is_custom, created_by) values
  ('00000000-0000-4000-8000-00000000f001', 'Test library oats', 40, 150, false, null),
  ('aaaaaaaa-0000-4000-8000-00000000f00d', 'Alice''s protein shake', 300, 250, true, tests.alice()),
  ('bbbbbbbb-0000-4000-8000-00000000f00d', 'Bob''s secret curry', 250, 400, true, tests.bob());

create temp table library as
  select count(*)::int as n from foods where created_by is null;
grant select on library to public;

-- ---------------------------------------------------------------------------
-- Alice, signed in
-- ---------------------------------------------------------------------------
select tests.authenticate_as(tests.alice());

select cmp_ok((select n from library), '>', 1,
  'the seeded food library is present (so the next check means something)');

select is((select count(*)::int from foods), (select n from library) + 1,
  'Alice sees the whole library plus her one custom food');

select is((select count(*)::int from foods where id = 'aaaaaaaa-0000-4000-8000-00000000f00d'), 1,
  'Alice sees her own custom food');

select is((select count(*)::int from foods where created_by = tests.bob()
             or id = 'bbbbbbbb-0000-4000-8000-00000000f00d'), 0,
  'Alice cannot see Bob''s custom food');

with u as (update foods set calories = 1 where id = '00000000-0000-4000-8000-00000000f001' returning 1)
select is(count(*)::int, 0, 'Alice cannot edit a library food') from u;

with d as (delete from foods where created_by is null returning 1)
select is(count(*)::int, 0, 'Alice cannot delete library foods') from d;

with u as (update foods set calories = 1 where id = 'bbbbbbbb-0000-4000-8000-00000000f00d' returning 1)
select is(count(*)::int, 0, 'Alice cannot edit Bob''s custom food') from u;

with d as (delete from foods where id = 'bbbbbbbb-0000-4000-8000-00000000f00d' returning 1)
select is(count(*)::int, 0, 'Alice cannot delete Bob''s custom food') from d;

select throws_ok(
  format($$ insert into foods (name, serving_size_g, calories, created_by)
            values ('Planted food', 100, 100, %L) $$, tests.bob()),
  '42501', null, 'Alice cannot create a food in Bob''s name');

select throws_ok(
  $$ insert into foods (name, serving_size_g, calories, is_custom, created_by)
     values ('Fake library food', 100, 100, false, null) $$,
  '42501', null, 'Alice cannot add a food to the shared library (created_by null)');

select throws_ok(
  $$ update foods set created_by = null where id = 'aaaaaaaa-0000-4000-8000-00000000f00d' $$,
  '42501', null, 'Alice cannot turn her own food into a library food');

select throws_ok(
  format($$ update foods set created_by = %L where id = 'aaaaaaaa-0000-4000-8000-00000000f00d' $$, tests.bob()),
  '42501', null, 'Alice cannot hand her own food to Bob');

-- Positive control: her own custom foods are hers to manage.
select lives_ok(
  format($$ insert into foods (name, serving_size_g, calories, created_by)
            values ('Alice''s overnight oats', 200, 300, %L) $$, tests.alice()),
  'Alice can create her own custom food');

with u as (update foods set calories = 260 where id = 'aaaaaaaa-0000-4000-8000-00000000f00d' returning 1)
select is(count(*)::int, 1, 'Alice can edit her own custom food') from u;

with d as (delete from foods where id = 'aaaaaaaa-0000-4000-8000-00000000f00d' returning 1)
select is(count(*)::int, 1, 'Alice can delete her own custom food') from d;

-- ---------------------------------------------------------------------------
-- A visitor who isn't signed in
-- ---------------------------------------------------------------------------
select tests.authenticate_as_anon();

select is((select count(*)::int from foods), 0,
  'an anonymous visitor sees no foods, not even the library');

select throws_ok(
  $$ insert into foods (name, serving_size_g, calories, is_custom, created_by)
     values ('Spam food', 100, 100, false, null) $$,
  '42501', null, 'an anonymous visitor cannot add foods');

-- ---------------------------------------------------------------------------
-- What is actually stored
-- ---------------------------------------------------------------------------
select tests.reset_auth();

select results_eq(
  $$ select name, calories, created_by from foods
     where id in ('00000000-0000-4000-8000-00000000f001', 'bbbbbbbb-0000-4000-8000-00000000f00d')
     order by name $$,
  format($$ values ('Bob''s secret curry', 400::numeric, %L::uuid),
                   ('Test library oats',   150::numeric, null::uuid) $$, tests.bob()),
  'the library food and Bob''s food are untouched');

select is((select n from library), (select count(*)::int from foods where created_by is null),
  'the library has no more and no fewer foods than before');

select * from finish();
rollback;
