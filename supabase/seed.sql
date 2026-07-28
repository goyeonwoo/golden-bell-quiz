-- ============================================================
-- IT GOLDEN BELL QUIZ - seed data
-- Run this AFTER schema.sql and policies.sql.
-- Safe to re-run: existing rows are left untouched.
-- ============================================================

-- The single game room.
insert into game_sessions (room_code) values ('MAIN')
on conflict (room_code) do nothing;

-- The 22 students (must match src/data/students.ts).
insert into students (id, name, class_name) values
  (1,  'W.Vihangi Thathsarani',    '10 A'),
  (2,  'S.R.Sithumi Kaweesha',     '10 A'),
  (3,  'K.H.Vishmi Sankalpana',    '10 E'),
  (4,  'A.Hiruni Imansha',         '10 B'),
  (5,  'D.A.Aishcharya',           '10 B'),
  (6,  'G.D.N.Wisula Sathsarana',  '10 B'),
  (7,  'E.W.Kinaru Kashintha',     '10 E'),
  (8,  'G.A.Imash Dewinda',        '10 E'),
  (9,  'S.Didula Sasmitha',        '10 E'),
  (10, 'M.A.kaveesha Gimhana',     '10 C'),
  (11, 'K.P.Wikum Chamod',         '10 C'),
  (12, 'H.K.Savinu Nethsara',      '10 A'),
  (13, 'G.A.Najana Nilupul',       '10 E'),
  (14, 'D.B.Januk Nilsara',        '10 E'),
  (15, 'H.W.Akindu Menuja',        '10 E'),
  (16, 'W.Denuka Lakshitha',       '10 D'),
  (17, 'L.A.Shashin Himsara',      '10 D'),
  (18, 'L.Janidu Nirod Malinga',   '10 E'),
  (19, 'M.G.Malinda',              '09 E'),
  (20, 'T.K.G.Thisala',            '09 A'),
  (21, 'E.S.Randu Denuwan',        '09 B'),
  (22, 'W.Deneth Sandaru Nimsara', '10 C')
on conflict (id) do nothing;

-- Usage rows for the 25 board cells (content lives in src/data/questions.ts).
insert into game_questions (question_id) values
  ('python1-10'), ('python1-20'), ('python1-30'), ('python1-40'), ('python1-50'),
  ('python2-10'), ('python2-20'), ('python2-30'), ('python2-40'), ('python2-50'),
  ('ai-10'),      ('ai-20'),      ('ai-30'),      ('ai-40'),      ('ai-50'),
  ('fun-10'),     ('fun-20'),     ('fun-30'),     ('fun-40'),     ('fun-50'),
  ('teachers-10'),('teachers-20'),('teachers-30'),('teachers-40'),('teachers-50')
on conflict (question_id) do nothing;
