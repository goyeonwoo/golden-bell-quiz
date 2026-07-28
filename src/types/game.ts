// ============================================================
// Shared game types and constants
// ============================================================

/** The single fixed game room used by this app. */
export const ROOM_CODE = 'MAIN';

/** The game state machine. Only the host can change the phase. */
export type GamePhase =
  | 'waiting'
  | 'board'
  | 'picking-student'
  | 'choosing-question'
  | 'showing-question'
  | 'answering'
  | 'answers-closed'
  | 'revealing-answers'
  | 'revealing-correct-answer'
  | 'grading'
  | 'round-result'
  | 'finished';

export type GameStatus = 'waiting' | 'active' | 'paused' | 'finished';

export type LeaderboardVisibility = 'hidden' | 'top3' | 'full';

/** Row of the game_sessions table. */
export interface GameSession {
  id: string;
  room_code: string;
  status: GameStatus;
  current_round: number;
  current_phase: GamePhase;
  selected_student_id: number | null;
  selected_question_id: string | null;
  answer_deadline: string | null;
  choose_deadline: string | null;
  answer_time_seconds: number;
  choose_time_seconds: number;
  leaderboard_visibility: LeaderboardVisibility;
  created_at: string;
  updated_at: string;
}

/** Row of the students table. */
export interface StudentRow {
  id: number;
  name: string;
  class_name: string;
  is_present: boolean;
  is_connected: boolean;
  has_selected_question: boolean;
  score: number;
  correct_count: number;
  bonus_points: number;
  connection_token: string | null;
  last_seen_at: string | null;
  award: string | null;
}

/** Row of the game_questions table (per-game usage state). */
export interface GameQuestionRow {
  question_id: string;
  is_used: boolean;
  selected_by_student_id: number | null;
  round_number: number | null;
  used_at: string | null;
}

export type GradingStatus = 'pending' | 'correct' | 'wrong';

/** Row of the answers table. */
export interface AnswerRow {
  id: string;
  question_id: string;
  student_id: number;
  answer_text: string;
  submitted_at: string;
  is_correct: boolean | null;
  awarded_points: number;
  grading_status: GradingStatus;
}

/** Special awards the host can give on the final screen. */
export const SPECIAL_AWARDS = [
  'Golden Bell Champion',
  'Creative Answer Award',
  'Active Student Award',
  'Young Developer Award',
] as const;

/** A student is treated as online if the heartbeat is fresher than this. */
export const ONLINE_TIMEOUT_MS = 45_000;

export function isStudentOnline(s: StudentRow, nowMs: number): boolean {
  if (!s.is_connected) return false;
  if (!s.last_seen_at) return false;
  return nowMs - new Date(s.last_seen_at).getTime() < ONLINE_TIMEOUT_MS;
}
