-- ============================================================
-- IT GOLDEN BELL QUIZ - Supabase schema
-- Run this file FIRST in the Supabase SQL Editor.
-- Then run policies.sql, then seed.sql.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1. game_sessions
-- One row per game. This app uses a single fixed room: 'MAIN'.
-- All clients subscribe to this row to know the current phase.
-- ------------------------------------------------------------
create table if not exists game_sessions (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique default 'MAIN',
  status text not null default 'waiting'
    check (status in ('waiting', 'active', 'paused', 'finished')),
  current_round integer not null default 0,
  current_phase text not null default 'waiting',
  selected_student_id integer,
  selected_question_id text,
  answer_deadline timestamptz,
  choose_deadline timestamptz,
  answer_time_seconds integer not null default 30,
  choose_time_seconds integer not null default 15,
  leaderboard_visibility text not null default 'top3'
    check (leaderboard_visibility in ('hidden', 'top3', 'full')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. students
-- Fixed roster of 22 students (seeded by seed.sql).
-- score / correct_count are ALWAYS recomputed by recalc_scores()
-- from the answers table, so points can never be double-awarded.
-- ------------------------------------------------------------
create table if not exists students (
  id integer primary key,               -- roster number (1..22)
  name text not null,
  class_name text not null,
  is_present boolean not null default true,     -- host can mark absent
  is_connected boolean not null default false,
  has_selected_question boolean not null default false,
  score integer not null default 0,             -- derived: sum(awarded_points) + bonus_points
  correct_count integer not null default 0,     -- derived
  bonus_points integer not null default 0,      -- host manual adjustment
  connection_token text,                -- device token, blocks duplicate logins
  last_seen_at timestamptz,             -- heartbeat for online/offline display
  award text,                           -- special award chosen by host
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 3. game_questions
-- Per-game usage state of the 25 questions.
-- Question CONTENT lives in src/data/questions.ts (easy to edit);
-- this table only tracks which cell of the board is used.
-- ------------------------------------------------------------
create table if not exists game_questions (
  question_id text primary key,         -- e.g. 'python1-10' ... 'teachers-50'
  is_used boolean not null default false,
  selected_by_student_id integer references students (id),
  round_number integer,
  used_at timestamptz
);

-- ------------------------------------------------------------
-- 4. answers
-- One row per (question, student). The UNIQUE constraint is what
-- guarantees: no double submission AND no double point award
-- (points live on this single row and are SET, never incremented).
-- ------------------------------------------------------------
create table if not exists answers (
  id uuid primary key default gen_random_uuid(),
  question_id text not null references game_questions (question_id),
  student_id integer not null references students (id),
  answer_text text not null default '',
  submitted_at timestamptz not null default now(),
  is_correct boolean,                   -- null = not graded yet
  awarded_points integer not null default 0,
  grading_status text not null default 'pending'
    check (grading_status in ('pending', 'correct', 'wrong')),
  constraint answers_one_per_student unique (question_id, student_id)
);

-- ------------------------------------------------------------
-- Functions
-- ------------------------------------------------------------

-- Recompute every student's score from the answers table.
-- Idempotent: running it 100 times gives the same result,
-- so points are never awarded twice.
create or replace function recalc_scores()
returns void
language sql
as $$
  update students s set
    score = coalesce(
      (select sum(a.awarded_points) from answers a where a.student_id = s.id), 0
    ) + s.bonus_points,
    correct_count = coalesce(
      (select count(*) from answers a where a.student_id = s.id and a.is_correct = true), 0
    ),
    updated_at = now();
$$;

-- Full game reset (host "Reset Game" button).
create or replace function reset_game()
returns void
language sql
as $$
  delete from answers;
  update game_questions set
    is_used = false, selected_by_student_id = null, round_number = null, used_at = null;
  update students set
    score = 0, correct_count = 0, bonus_points = 0,
    has_selected_question = false, award = null, updated_at = now();
  update game_sessions set
    status = 'waiting', current_phase = 'waiting', current_round = 0,
    selected_student_id = null, selected_question_id = null,
    answer_deadline = null, choose_deadline = null,
    leaderboard_visibility = 'top3', updated_at = now();
$$;

-- ------------------------------------------------------------
-- Realtime: broadcast changes of all four tables.
-- (Safe to re-run: duplicates are ignored.)
-- ------------------------------------------------------------
do $$ begin
  alter publication supabase_realtime add table game_sessions;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table students;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table game_questions;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table answers;
exception when duplicate_object then null; end $$;
