-- Test helpers shared by every file in supabase/tests/.
--
-- pg_prove runs the files in name order, so this one runs first. Unlike the
-- other files it is NOT wrapped in a rolled-back transaction: the helpers have
-- to outlive it. Everything is idempotent (create ... if not exists / or
-- replace), and it only ever touches the `tests` schema, never `public`.
--
-- The helpers do what the Supabase API does for a real request: switch to the
-- `anon` or `authenticated` Postgres role and set the JWT claims that
-- auth.uid() reads. Fixtures are written as `postgres` (the table owner), which
-- RLS does not apply to.

create extension if not exists pgtap with schema extensions;

create schema if not exists tests;
grant usage on schema tests to anon, authenticated;

-- Two fixed test users, so every file can refer to them by name.
create or replace function tests.alice() returns uuid language sql immutable as
  $$ select 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid $$;
create or replace function tests.bob() returns uuid language sql immutable as
  $$ select 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid $$;

-- Sign a user up the way GoTrue does: a row in auth.users. The
-- on_auth_user_created trigger then creates their profile.
create or replace function tests.create_user(p_id uuid, p_email text, p_name text default null)
returns uuid
language sql
as $$
  insert into auth.users (instance_id, id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    case when p_name is null then '{}'::jsonb else jsonb_build_object('name', p_name) end,
    now(), now()
  )
  returning id;
$$;

-- Act as a signed-in user for the rest of the transaction (or until switched).
create or replace function tests.authenticate_as(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', p_user::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

-- Act as a visitor who isn't signed in (the anon key, no session).
create or replace function tests.authenticate_as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('role', 'anon', true);
end;
$$;

-- Back to the `postgres` role with no claims, to write or inspect fixtures.
create or replace function tests.reset_auth() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('role', 'none', true);
end;
$$;

select plan(1);
select has_function('tests', 'authenticate_as', array['uuid'], 'test helpers are installed');
select * from finish();
