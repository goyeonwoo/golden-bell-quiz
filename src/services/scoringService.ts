// ============================================================
// Grading + score awarding.
//
// Double-award protection:
// 1. Points live on the single (question, student) answer row and
//    are SET (never incremented).
// 2. Student totals are always recomputed from the answers table -
//    running the recalculation twice changes nothing.
//
// recalcScores() first tries the database function (fast path).
// If the RPC endpoint is unavailable for any reason, it falls back
// to doing the exact same recalculation with plain table queries,
// so grading always works.
// ============================================================

import { supabase } from './supabase';

export interface GradeDecision {
  answerId: string;
  isCorrect: boolean;
}

/** Recompute every student's score and correct_count from answers. Idempotent. */
export async function recalcScores(): Promise<void> {
  // Fast path: database function.
  const { error: rpcError } = await supabase.rpc('recalc_scores');
  if (!rpcError) return;

  // Fallback: same logic with plain queries.
  const { data: answers, error: aError } = await supabase
    .from('answers')
    .select('student_id, awarded_points, is_correct');
  if (aError) throw aError;

  const { data: students, error: sError } = await supabase
    .from('students')
    .select('id, bonus_points');
  if (sError) throw sError;

  const totals = new Map<number, { sum: number; correct: number }>();
  for (const a of answers ?? []) {
    const t = totals.get(a.student_id) ?? { sum: 0, correct: 0 };
    t.sum += a.awarded_points ?? 0;
    if (a.is_correct === true) t.correct += 1;
    totals.set(a.student_id, t);
  }

  for (const s of students ?? []) {
    const t = totals.get(s.id) ?? { sum: 0, correct: 0 };
    const { error: uError } = await supabase
      .from('students')
      .update({
        score: t.sum + (s.bonus_points ?? 0),
        correct_count: t.correct,
        updated_at: new Date().toISOString(),
      })
      .eq('id', s.id);
    if (uError) throw uError;
  }
}

/** Apply a full set of grading decisions for one question, then recalc. */
export async function applyGrades(decisions: GradeDecision[], questionScore: number): Promise<void> {
  const correctIds = decisions.filter((d) => d.isCorrect).map((d) => d.answerId);
  const wrongIds = decisions.filter((d) => !d.isCorrect).map((d) => d.answerId);

  if (correctIds.length > 0) {
    const { error } = await supabase
      .from('answers')
      .update({ is_correct: true, awarded_points: questionScore, grading_status: 'correct' })
      .in('id', correctIds);
    if (error) throw error;
  }
  if (wrongIds.length > 0) {
    const { error } = await supabase
      .from('answers')
      .update({ is_correct: false, awarded_points: 0, grading_status: 'wrong' })
      .in('id', wrongIds);
    if (error) throw error;
  }
  await recalcScores();
}

/** Flip one answer after the fact (host fixes a grading mistake). */
export async function regradeAnswer(
  answerId: string,
  isCorrect: boolean,
  questionScore: number,
): Promise<void> {
  const { error } = await supabase
    .from('answers')
    .update({
      is_correct: isCorrect,
      awarded_points: isCorrect ? questionScore : 0,
      grading_status: isCorrect ? 'correct' : 'wrong',
    })
    .eq('id', answerId);
  if (error) throw error;
  await recalcScores();
}
