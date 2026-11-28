-- The 12 per-user tables: every row belongs to one user (user_id) and only
-- that user may read or change it.
--
-- The same 12 checks run against each table, generated from the fixture list
-- below rather than written out by hand. For each table:
--   Bob (another signed-in user) cannot see, insert as, update, take over or
--   delete Alice's rows; an anonymous visitor cannot read or insert anything;
--   Alice's rows are byte-for-byte unchanged afterwards; and Alice CAN do all
--   of it on her own rows (the positive control, so a table that rejects
--   everything can't pass by accident).
--
-- A first check makes sure the list covers every table with a user_id column,
-- so a new per-user table fails here until it is added.

begin;
select plan(1 + 12 * 12);

-- ---------------------------------------------------------------------------
-- Fixtures shared by the templates (written as postgres, outside RLS)
-- ---------------------------------------------------------------------------
select tests.create_user(tests.alice(), 'alice@example.test', 'Alice');
select tests.create_user(tests.bob(),   'bob@example.test',   'Bob');

-- Shared library foods with fixed ids, for meals and food_favorites.
create function tests.shared_food(n int) returns uuid language sql immutable as
  $$ select ('00000000-0000-4000-8000-0000000f00' || lpad(n::text, 2, '0'))::uuid $$;
insert into foods (id, name, serving_size_g, calories, is_custom, created_by)
select tests.shared_food(n), 'Test shared food ' || n, 100, 100, false, null
from generate_series(1, 5) n;

-- One supplement per user, for supplement_logs to point at.
create function tests.supdef_for(p_user uuid) returns uuid language sql immutable as $$
  select case when p_user = tests.alice() then 'a0000000-0000-4000-8000-000000000001'::uuid
              else 'b0000000-0000-4000-8000-000000000001'::uuid end
$$;
insert into supplement_definitions (id, user_id, name) values
  (tests.supdef_for(tests.alice()), tests.alice(), 'Magnesium'),
  (tests.supdef_for(tests.bob()),   tests.bob(),   'Magnesium');

-- Fill an insert template: {uid} owner, {date}, {n} a number unique to this
-- insert, {food} a shared food, {supdef} the owner's supplement.
create function tests.fill(tpl text, p_user uuid, p_date date, n int) returns text
language sql stable as $$
  select replace(replace(replace(replace(replace(tpl,
    '{uid}',    quote_literal(p_user)),
    '{date}',   quote_literal(p_date)),
    '{n}',      n::text),
    '{food}',   quote_literal(tests.shared_food(n))),
    '{supdef}', quote_literal(tests.supdef_for(p_user)))
$$;

-- One row per table: how to insert a row, a harmless change for UPDATE, and
-- whether the table has an UPDATE policy at all. Ordered so that a table is
-- tested before any table its rows depend on (supplement_logs before
-- supplement_definitions), since Alice's delete at the end cascades.
create table tests.per_user_fixtures (ord int, tbl text, ins text, upd text, can_update boolean);
insert into tests.per_user_fixtures values
  (1,  'water_logs',
       $$insert into water_logs (user_id, date, glasses_count) values ({uid}, {date}, 3)$$,
       'glasses_count = glasses_count + 1', true),
  (2,  'meals',
       $$insert into meals (user_id, food_id, date, meal_type, calories, protein_g, carbs_g, fat_g)
         values ({uid}, {food}, {date}, 'lunch', 500, 20, 60, 15)$$,
       'calories = calories + 1', true),
  (3,  'workouts',
       $$insert into workouts (user_id, date, type, duration_mins) values ({uid}, {date}, 'yoga', 30)$$,
       $$notes = 'changed'$$, true),
  (4,  'sleep_logs',
       $$insert into sleep_logs (user_id, date, hours, quality) values ({uid}, {date}, 7.5, 'good')$$,
       'hours = 1', true),
  (5,  'weight_logs',
       $$insert into weight_logs (user_id, date, weight_kg) values ({uid}, {date}, 70)$$,
       'weight_kg = weight_kg + 1', true),
  (6,  'measurements',
       $$insert into measurements (user_id, date, waist_cm) values ({uid}, {date}, 80)$$,
       'waist_cm = 1', true),
  (7,  'energy_logs',
       $$insert into energy_logs (user_id, date, level) values ({uid}, {date}, 'high')$$,
       $$level = 'low'$$, true),
  (8,  'meditation_logs',
       $$insert into meditation_logs (user_id, date, minutes) values ({uid}, {date}, 10)$$,
       'minutes = minutes + 1', true),
  (9,  'supplement_logs',
       $$insert into supplement_logs (user_id, supplement_id, date) values ({uid}, {supdef}, {date})$$,
       $$taken_at = '2000-01-01'$$, true),
  (10, 'supplement_definitions',
       $$insert into supplement_definitions (user_id, name, dosage) values ({uid}, 'Vitamin D', '1000 IU')$$,
       $$name = 'changed'$$, true),
  (11, 'push_subscriptions',
       $$insert into push_subscriptions (user_id, endpoint, p256dh, auth)
         values ({uid}, 'https://push.example.test/{n}', 'p256dh-key', 'auth-key')$$,
       $$auth = 'changed'$$, false),
  (12, 'food_favorites',
       $$insert into food_favorites (user_id, food_id) values ({uid}, {food})$$,
       $$created_at = '2000-01-01'$$, true);
grant select on tests.per_user_fixtures to public;

-- ---------------------------------------------------------------------------
-- The 12 checks for one table
-- ---------------------------------------------------------------------------
create function tests.check_per_user_table(t text, ins text, upd text, can_update boolean)
returns setof text language plpgsql as $$
declare
  alice constant uuid := tests.alice();
  bob   constant uuid := tests.bob();
  alice_rows int;
  before_hash text;
  after_hash text;
  n int;
  rows_hash constant text :=
    'select md5(coalesce(string_agg(to_jsonb(x)::text, %L order by to_jsonb(x)::text), %L))
       from %I x where user_id = %L';
begin
  -- Fixtures: one row each for Alice and Bob, on different dates.
  perform tests.reset_auth();
  execute tests.fill(ins, alice, '2030-01-01', 1);
  execute tests.fill(ins, bob,   '2030-01-02', 2);
  execute format('select count(*) from %I where user_id = %L', t, alice) into alice_rows;
  execute format(rows_hash, ',', '', t, alice) into before_hash;

  -- Bob, signed in, going after Alice's data.
  perform tests.authenticate_as(bob);

  execute format('select count(*) from %I where user_id = %L', t, alice) into n;
  return next is(n, 0, t || ': Bob cannot see Alice''s rows');

  return next throws_ok(tests.fill(ins, alice, '2031-01-01', 3), '42501', null,
    t || ': Bob cannot insert a row with user_id = Alice');

  execute format('with u as (update %I set %s where user_id = %L returning 1) select count(*) from u',
                 t, upd, alice) into n;
  return next is(n, 0, t || ': Bob''s update of Alice''s rows changes nothing');

  if can_update then
    return next throws_ok(format('update %I set user_id = %L where user_id = %L', t, alice, bob),
      '42501', null, t || ': Bob cannot hand his own row to Alice (update user_id)');
  else
    execute format('with u as (update %I set user_id = %L where user_id = %L returning 1) select count(*) from u',
                   t, alice, bob) into n;
    return next is(n, 0, t || ': Bob cannot hand his own row to Alice (no UPDATE policy, so no update)');
  end if;

  execute format('with d as (delete from %I where user_id = %L returning 1) select count(*) from d',
                 t, alice) into n;
  return next is(n, 0, t || ': Bob cannot delete Alice''s rows');

  -- A visitor who isn't signed in.
  perform tests.authenticate_as_anon();

  execute format('select count(*) from %I', t) into n;
  return next is(n, 0, t || ': an anonymous visitor sees no rows at all');

  return next throws_ok(tests.fill(ins, alice, '2033-01-01', 5), '42501', null,
    t || ': an anonymous visitor cannot insert');

  -- Nothing of Alice's moved, whatever the errors above said.
  perform tests.reset_auth();
  execute format(rows_hash, ',', '', t, alice) into after_hash;
  return next is(after_hash, before_hash, t || ': Alice''s rows are unchanged after Bob and anon tried');

  -- Positive control: Alice can do all of it to her own rows.
  perform tests.authenticate_as(alice);

  execute format('select count(*) from %I', t) into n;
  return next is(n, alice_rows, t || ': Alice sees her own rows, and only hers');

  return next lives_ok(tests.fill(ins, alice, '2032-01-01', 4),
    t || ': Alice can insert her own row');

  execute format('with u as (update %I set %s where user_id = %L returning 1) select count(*) from u',
                 t, upd, alice) into n;
  if can_update then
    return next is(n, alice_rows + 1, t || ': Alice can update her own rows');
  else
    return next is(n, 0, t || ': even Alice cannot update her own rows (no UPDATE policy)');
  end if;

  execute format('with d as (delete from %I where user_id = %L returning 1) select count(*) from d',
                 t, alice) into n;
  return next is(n, alice_rows + 1, t || ': Alice can delete her own rows');

  perform tests.reset_auth();
end;
$$;

create function tests.check_all_per_user_tables() returns setof text language plpgsql as $$
declare
  r record;
begin
  for r in select * from tests.per_user_fixtures order by ord loop
    return query select * from tests.check_per_user_table(r.tbl, r.ins, r.upd, r.can_update);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Run
-- ---------------------------------------------------------------------------
select results_eq(
  $$ select c.table_name::text collate "default" from information_schema.columns c
     join pg_tables t on t.schemaname = c.table_schema and t.tablename = c.table_name
     where c.table_schema = 'public' and c.column_name = 'user_id'
     order by 1 $$,
  $$ select tbl from tests.per_user_fixtures order by 1 $$,
  'the fixture list covers every table in public that has a user_id column'
);

select * from tests.check_all_per_user_tables();

select * from finish();
rollback;
