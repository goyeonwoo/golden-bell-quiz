-- ============================================================
-- IT GOLDEN BELL QUIZ - Row Level Security
-- Run this AFTER schema.sql.
--
-- This is a one-off classroom game with NO login system
-- (that is intentional - see project requirements).
-- Everyone uses the public anon key, so policies are permissive.
-- The teacher screen is protected by a client-side password.
-- Do NOT reuse this Supabase project for anything sensitive.
-- ============================================================

alter table game_sessions enable row level security;
alter table students enable row level security;
alter table game_questions enable row level security;
alter table answers enable row level security;

drop policy if exists "gb_all_game_sessions" on game_sessions;
create policy "gb_all_game_sessions" on game_sessions
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "gb_all_students" on students;
create policy "gb_all_students" on students
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "gb_all_game_questions" on game_questions;
create policy "gb_all_game_questions" on game_questions
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "gb_all_answers" on answers;
create policy "gb_all_answers" on answers
  for all to anon, authenticated using (true) with check (true);

-- ------------------------------------------------------------
-- OPTIONAL stricter variant (commented out):
-- hide other students' answers at the database level until the
-- teacher reaches a reveal phase. The app already enforces this
-- in the UI; enable this only if you want DB-level enforcement.
-- Note: it also blocks the teacher's early preview, because the
-- teacher uses the same anon key.
-- ------------------------------------------------------------
-- drop policy if exists "gb_all_answers" on answers;
-- create policy "gb_answers_insert" on answers
--   for insert to anon, authenticated with check (true);
-- create policy "gb_answers_update" on answers
--   for update to anon, authenticated using (true) with check (true);
-- create policy "gb_answers_delete" on answers
--   for delete to anon, authenticated using (true);
-- create policy "gb_answers_select_after_reveal" on answers
--   for select to anon, authenticated using (
--     exists (
--       select 1 from game_sessions gs
--       where gs.room_code = 'MAIN'
--         and gs.current_phase in
--           ('revealing-answers', 'revealing-correct-answer',
--            'grading', 'round-result', 'finished')
--     )
--   );
