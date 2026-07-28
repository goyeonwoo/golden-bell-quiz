// ============================================================
// Student answer submission.
// The UNIQUE (question_id, student_id) constraint in the database
// means a student can submit only ONCE per question - a second
// insert fails with code 23505, which we surface as a clear error.
// ============================================================

import { supabase } from './supabase';

export async function submitAnswer(
  questionId: string,
  studentId: number,
  answerText: string,
): Promise<void> {
  const { error } = await supabase.from('answers').insert({
    question_id: questionId,
    student_id: studentId,
    answer_text: answerText,
  });
  if (error) {
    if (error.code === '23505') {
      throw new Error('already-submitted');
    }
    throw error;
  }
}
