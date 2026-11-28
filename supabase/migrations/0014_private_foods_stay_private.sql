-- Keep users' custom foods private after their account is deleted.
--
-- foods.created_by is ON DELETE SET NULL, and the select policy treated
-- "created_by is null" as a shared library food. So deleting an account
-- turned that user's custom foods into shared foods visible to everyone.
-- A user could also insert a food with is_custom = false, which looks
-- exactly like a library food once its creator is gone.
--
-- Fix: a food with a creator is always custom, and the library is the foods
-- with no creator that are not custom. A deleted user's foods keep
-- is_custom = true, so they stay hidden (old meals still point at them).
--
-- Run this in Supabase SQL Editor after migrations 0001-0013.
-- Tested by supabase/tests/050-foods-account-deletion.sql.

update foods set is_custom = true where created_by is not null and not is_custom;

alter table foods
  add constraint foods_user_foods_are_custom check (created_by is null or is_custom);

drop policy "foods_select_shared_or_own" on foods;
create policy "foods_select_shared_or_own" on foods
  for select using (
    auth.uid() is not null
    and ((created_by is null and not is_custom) or created_by = auth.uid())
  );
