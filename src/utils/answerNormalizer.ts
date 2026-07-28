// ============================================================
// Answer normalization for automatic grading.
// - trims spaces at both ends
// - collapses repeated spaces into one
// - ignores upper/lower case
// - a "loose" pass also ignores brackets and simple punctuation
// The teacher can ALWAYS override the automatic result.
// ============================================================

import type { QuizQuestion } from '../data/questions';

export function normalizeAnswer(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Extra-forgiving form: also drop brackets and simple punctuation. */
export function normalizeLoose(raw: string): string {
  return normalizeAnswer(raw).replace(/[()[\]{}.,!?'"`:;]/g, '').trim();
}

/** All answers that count as correct for a question. */
export function allAcceptedAnswers(question: QuizQuestion): string[] {
  return [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
}

/** Automatic check. Returns true when the answer matches any accepted answer. */
export function checkAnswer(raw: string, question: QuizQuestion): boolean {
  const answer = normalizeAnswer(raw);
  const loose = normalizeLoose(raw);
  if (answer.length === 0) return false;
  return allAcceptedAnswers(question).some(
    (a) => normalizeAnswer(a) === answer || (loose.length > 0 && normalizeLoose(a) === loose),
  );
}
