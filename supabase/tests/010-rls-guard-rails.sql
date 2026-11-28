-- Guard rails: checks over the whole `public` schema rather than one table, so
-- a table, view or function added by a future migration is caught even if
-- nobody writes a test for it.

begin;
select plan(5);

-- Not vacuous: the schema really has the 14 tables these checks are about.
select cmp_ok(
  (select count(*)::int from pg_tables where schemaname = 'public'),
  '>=', 14,
  'public has at least the 14 known tables'
);

select is_empty(
  $$ select tablename::text from pg_tables
     where schemaname = 'public' and not rowsecurity $$,
  'every table in public has row level security enabled'
);

select is_empty(
  $$ select t.tablename::text from pg_tables t
     where t.schemaname = 'public'
       and not exists (select 1 from pg_policies p
                       where p.schemaname = 'public' and p.tablename = t.tablename) $$,
  'every table in public has at least one policy (RLS with none silently hides everything)'
);

-- A view runs with its owner's rights unless it is security_invoker, which
-- would let it read past RLS (daily_summaries joins every tracker table).
select is_empty(
  $$ select c.relname::text from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('v', 'm')
       and not exists (select 1 from unnest(coalesce(c.reloptions, '{}')) o
                       where o in ('security_invoker=true', 'security_invoker=on', 'security_invoker=1')) $$,
  'every view in public is security_invoker, so it cannot read past RLS'
);

-- security definer functions bypass RLS. The only one is the signup trigger.
select results_eq(
  $$ select p.proname::text collate "default" from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prosecdef
     order by 1 $$,
  $$ values ('handle_new_user') $$,
  'the only security definer function in public is the handle_new_user signup trigger'
);

select * from finish();
rollback;
