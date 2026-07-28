// ============================================================
// All game mutations. Only the HOST screen calls most of these.
// The single source of truth is the game_sessions row 'MAIN';
// every client renders whatever phase that row says.
// ============================================================

import { supabase } from './supabase';
import { ROOM_CODE } from '../types/game';
import type { GamePhase, LeaderboardVisibility, StudentRow } from '../types/game';
import { QUESTIONS } from '../data/questions';
import { STUDENTS } from '../data/students';
import { pickRandomItem } from '../utils/randomPicker';
import { recalcScores } from './scoringService';

async function updateSession(patch: Record<string, unknown>): Promise<void> {
  const { error } = await supabase
    .from('game_sessions')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('room_code', ROOM_CODE);
  if (error) throw error;
}

export const gameService = {
  /**
   * Safety net: makes sure the session row, 22 students and 25
   * question-usage rows exist. seed.sql already inserts them, but
   * this lets the app self-heal on a fresh database too.
   */
  async ensureSetup(): Promise<void> {
    await supabase
      .from('game_sessions')
      .upsert({ room_code: ROOM_CODE }, { onConflict: 'room_code', ignoreDuplicates: true });
    await supabase.from('students').upsert(
      STUDENTS.map((s) => ({ id: s.id, name: s.name, class_name: s.className })),
      { onConflict: 'id', ignoreDuplicates: true },
    );
    await supabase.from('game_questions').upsert(
      QUESTIONS.map((q) => ({ question_id: q.id })),
      { onConflict: 'question_id', ignoreDuplicates: true },
    );
  },

  setPhase(phase: GamePhase): Promise<void> {
    return updateSession({ current_phase: phase });
  },

  async startGame(): Promise<void> {
    await updateSession({ status: 'active', current_phase: 'board' });
  },

  /**
   * Randomly select one student who has not been picked yet.
   * Marks the student immediately so they can never be picked twice.
   */
  async pickStudent(eligible: StudentRow[], nextRound: number): Promise<StudentRow | null> {
    const picked = pickRandomItem(eligible);
    if (!picked) return null;
    const { error } = await supabase
      .from('students')
      .update({ has_selected_question: true, updated_at: new Date().toISOString() })
      .eq('id', picked.id);
    if (error) throw error;
    await updateSession({
      selected_student_id: picked.id,
      selected_question_id: null,
      current_phase: 'picking-student',
      current_round: nextRound,
    });
    return picked;
  },

  /** Put the current student back into the pool and pick another one. */
  async pickAgain(previousId: number, others: StudentRow[], round: number): Promise<StudentRow | null> {
    await supabase
      .from('students')
      .update({ has_selected_question: false, updated_at: new Date().toISOString() })
      .eq('id', previousId);
    const picked = pickRandomItem(others.filter((s) => s.id !== previousId));
    if (!picked) return null;
    await supabase
      .from('students')
      .update({ has_selected_question: true, updated_at: new Date().toISOString() })
      .eq('id', picked.id);
    await updateSession({
      selected_student_id: picked.id,
      current_phase: 'picking-student',
      current_round: round,
    });
    return picked;
  },

  /** Move from the pick animation to the question-choosing step. */
  async startChoosing(chooseSeconds: number): Promise<void> {
    await updateSession({
      current_phase: 'choosing-question',
      choose_deadline: new Date(Date.now() + chooseSeconds * 1000).toISOString(),
      choose_time_seconds: chooseSeconds,
    });
  },

  /**
   * Mark a board cell as used and show the question.
   * The `.eq('is_used', false)` guard means two simultaneous clicks
   * can never use the same question twice.
   */
  async chooseQuestion(questionId: string, studentId: number | null, roundNumber: number): Promise<void> {
    const { data, error } = await supabase
      .from('game_questions')
      .update({
        is_used: true,
        selected_by_student_id: studentId,
        round_number: roundNumber,
        used_at: new Date().toISOString(),
      })
      .eq('question_id', questionId)
      .eq('is_used', false)
      .select();
    if (error) throw error;
    if (!data || data.length === 0) {
      throw new Error('This question was already used.');
    }
    await updateSession({
      selected_question_id: questionId,
      current_phase: 'showing-question',
      choose_deadline: null,
    });
  },

  /** Host-only: undo a wrongly chosen question before answering opens. */
  async cancelQuestion(questionId: string, chooseSeconds: number): Promise<void> {
    await supabase
      .from('game_questions')
      .update({ is_used: false, selected_by_student_id: null, round_number: null, used_at: null })
      .eq('question_id', questionId);
    await updateSession({
      selected_question_id: null,
      current_phase: 'choosing-question',
      choose_deadline: new Date(Date.now() + chooseSeconds * 1000).toISOString(),
    });
  },

  async openAnswering(seconds: number): Promise<void> {
    await updateSession({
      current_phase: 'answering',
      answer_deadline: new Date(Date.now() + seconds * 1000).toISOString(),
      answer_time_seconds: seconds,
    });
  },

  closeAnswers(): Promise<void> {
    return updateSession({ current_phase: 'answers-closed', answer_deadline: null });
  },

  revealAnswers(): Promise<void> {
    return updateSession({ current_phase: 'revealing-answers' });
  },

  revealCorrectAnswer(): Promise<void> {
    return updateSession({ current_phase: 'revealing-correct-answer' });
  },

  startGrading(): Promise<void> {
    return updateSession({ current_phase: 'grading' });
  },

  showRoundResult(): Promise<void> {
    return updateSession({ current_phase: 'round-result' });
  },

  async nextRound(): Promise<void> {
    await updateSession({
      current_phase: 'board',
      selected_student_id: null,
      selected_question_id: null,
      answer_deadline: null,
      choose_deadline: null,
    });
  },

  pauseGame(): Promise<void> {
    return updateSession({ status: 'paused' });
  },

  resumeGame(): Promise<void> {
    return updateSession({ status: 'active' });
  },

  async endGame(): Promise<void> {
    await updateSession({
      status: 'finished',
      current_phase: 'finished',
      leaderboard_visibility: 'full',
      answer_deadline: null,
      choose_deadline: null,
    });
  },

  /**
   * Full game reset. Tries the reset_game() database function first;
   * if the RPC endpoint fails, performs the same reset with plain
   * table queries so the button always works.
   * Finally releases every student connection, which sends everyone
   * back to the name-selection screen.
   */
  async resetGame(): Promise<void> {
    await this.resetGameData();
    // Release all connections -> students return to /join automatically.
    const rel = await supabase
      .from('students')
      .update({ is_connected: false, connection_token: null, updated_at: new Date().toISOString() })
      .gte('id', 0);
    if (rel.error) throw rel.error;
  },

  async resetGameData(): Promise<void> {
    const { error: rpcError } = await supabase.rpc('reset_game');
    if (!rpcError) return;

    const del = await supabase.from('answers').delete().gte('student_id', 0);
    if (del.error) throw del.error;

    const gq = await supabase
      .from('game_questions')
      .update({ is_used: false, selected_by_student_id: null, round_number: null, used_at: null })
      .neq('question_id', '');
    if (gq.error) throw gq.error;

    const st = await supabase
      .from('students')
      .update({
        score: 0,
        correct_count: 0,
        bonus_points: 0,
        has_selected_question: false,
        award: null,
        updated_at: new Date().toISOString(),
      })
      .gte('id', 0);
    if (st.error) throw st.error;

    const gs = await supabase
      .from('game_sessions')
      .update({
        status: 'waiting',
        current_phase: 'waiting',
        current_round: 0,
        selected_student_id: null,
        selected_question_id: null,
        answer_deadline: null,
        choose_deadline: null,
        leaderboard_visibility: 'top3',
        updated_at: new Date().toISOString(),
      })
      .eq('room_code', ROOM_CODE);
    if (gs.error) throw gs.error;
  },

  setLeaderboardVisibility(v: LeaderboardVisibility): Promise<void> {
    return updateSession({ leaderboard_visibility: v });
  },

  async setStudentPresent(studentId: number, present: boolean): Promise<void> {
    const { error } = await supabase
      .from('students')
      .update({ is_present: present, updated_at: new Date().toISOString() })
      .eq('id', studentId);
    if (error) throw error;
  },

  /** Kick a device so the student can join again from another one. */
  async forceDisconnect(studentId: number): Promise<void> {
    const { error } = await supabase
      .from('students')
      .update({ is_connected: false, connection_token: null, updated_at: new Date().toISOString() })
      .eq('id', studentId);
    if (error) throw error;
  },

  async setAward(studentId: number, award: string | null): Promise<void> {
    const { error } = await supabase
      .from('students')
      .update({ award, updated_at: new Date().toISOString() })
      .eq('id', studentId);
    if (error) throw error;
  },

  /**
   * Manual score adjustment (+/-). Stored in bonus_points, then the
   * total is recomputed, so it can never clash with question points.
   */
  async adjustBonus(studentId: number, delta: number): Promise<void> {
    const { data, error } = await supabase
      .from('students')
      .select('bonus_points')
      .eq('id', studentId)
      .single();
    if (error) throw error;
    const current = (data?.bonus_points as number | undefined) ?? 0;
    await supabase
      .from('students')
      .update({ bonus_points: current + delta, updated_at: new Date().toISOString() })
      .eq('id', studentId);
    await recalcScores();
  },
};
