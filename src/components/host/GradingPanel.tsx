import { useMemo, useState } from 'react';
import type { QuizQuestion } from '../../data/questions';
import type { AnswerRow, StudentRow } from '../../types/game';
import { checkAnswer, normalizeAnswer } from '../../utils/answerNormalizer';
import { applyGrades } from '../../services/scoringService';
import { ConfirmModal } from '../common/Modal';

interface GradingPanelProps {
  question: QuizQuestion;
  students: StudentRow[];
  /** Answers for THIS question only. */
  answers: AnswerRow[];
  onAwarded: () => void;
}

type Decision = boolean | null;

/**
 * Host grading panel.
 * - automatic questions start pre-graded by the answer normalizer
 * - the host can flip any row, mark all wrong, or mark identical
 *   answers correct in one tap
 * - "Award Points" writes the result and recalculates all scores
 *   (safe to run again after edits - never double-awards)
 */
export function GradingPanel({ question, students, answers, onAwarded }: GradingPanelProps) {
  const studentById = new Map(students.map((s) => [s.id, s]));

  const initialDecisions = useMemo(() => {
    const map: Record<string, Decision> = {};
    for (const a of answers) {
      if (a.grading_status !== 'pending') {
        map[a.id] = a.is_correct === true;
      } else if (question.gradingMode === 'automatic') {
        map[a.id] = checkAnswer(a.answer_text, question);
      } else {
        map[a.id] = null;
      }
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id, answers.length]);

  const [decisions, setDecisions] = useState<Record<string, Decision>>(initialDecisions);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  const setDecision = (answerId: string, value: Decision) =>
    setDecisions((d) => ({ ...d, [answerId]: value }));

  const markSameCorrect = (answer: AnswerRow) => {
    const target = normalizeAnswer(answer.answer_text);
    setDecisions((d) => {
      const next = { ...d };
      for (const a of answers) {
        if (normalizeAnswer(a.answer_text) === target) next[a.id] = true;
      }
      return next;
    });
  };

  const undecided = answers.filter((a) => decisions[a.id] === null || decisions[a.id] === undefined);
  const correctCount = answers.filter((a) => decisions[a.id] === true).length;
  const missing = students.filter(
    (s) => s.is_present && !answers.some((a) => a.student_id === s.id),
  );

  const award = async () => {
    setConfirming(false);
    setSaving(true);
    try {
      await applyGrades(
        answers.map((a) => ({ answerId: a.id, isCorrect: decisions[a.id] === true })),
        question.score,
      );
      onAwarded();
    } catch {
      alert('Could not save the grades. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold">✏️ Grading — {question.score} points</h2>
        <span className="chip bg-slate-100 text-slate-600">
          Mode: {question.gradingMode === 'automatic' ? 'Automatic (editable)' : 'Manual'}
        </span>
      </div>
      <p className="mb-3 text-sm font-semibold text-slate-500">
        Correct answer: <b className="text-emerald-700">{question.correctAnswer}</b>
        {question.acceptedAnswers && question.acceptedAnswers.length > 0
          ? ` (also accepted: ${question.acceptedAnswers.join(', ')})`
          : ''}
      </p>

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          className="btn-secondary btn-sm"
          onClick={() =>
            setDecisions(() => {
              const next: Record<string, Decision> = {};
              for (const a of answers) next[a.id] = checkAnswer(a.answer_text, question);
              return next;
            })
          }
        >
          🤖 Auto grade all
        </button>
        <button
          className="btn-secondary btn-sm"
          onClick={() =>
            setDecisions(() => {
              const next: Record<string, Decision> = {};
              for (const a of answers) next[a.id] = false;
              return next;
            })
          }
        >
          Mark all wrong
        </button>
      </div>

      <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
        {answers.map((a) => {
          const decision = decisions[a.id] ?? null;
          return (
            <div
              key={a.id}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 p-3 ${
                decision === true
                  ? 'border-emerald-300 bg-emerald-50'
                  : decision === false
                    ? 'border-rose-200 bg-rose-50'
                    : 'border-amber-300 bg-amber-50'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-500">
                  {studentById.get(a.student_id)?.name ?? `Student ${a.student_id}`}
                </div>
                <div className="whitespace-pre-wrap break-words text-lg font-extrabold">
                  {a.answer_text}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  className={`btn-sm rounded-xl px-3 py-1.5 font-bold ${
                    decision === true ? 'bg-emerald-500 text-white' : 'bg-white text-emerald-600 border-2 border-emerald-300'
                  }`}
                  onClick={() => setDecision(a.id, true)}
                >
                  ✓ Correct
                </button>
                <button
                  className={`btn-sm rounded-xl px-3 py-1.5 font-bold ${
                    decision === false ? 'bg-rose-500 text-white' : 'bg-white text-rose-600 border-2 border-rose-300'
                  }`}
                  onClick={() => setDecision(a.id, false)}
                >
                  ✗ Wrong
                </button>
                <button
                  className="btn-sm rounded-xl border-2 border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-slate-500"
                  title="Mark every identical answer as correct"
                  onClick={() => markSameCorrect(a)}
                >
                  Same = ✓
                </button>
              </div>
            </div>
          );
        })}
        {missing.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-3"
          >
            <div>
              <div className="text-sm font-bold text-slate-400">{s.name}</div>
              <div className="font-semibold italic text-slate-400">No answer</div>
            </div>
            <span className="chip bg-slate-200 text-slate-500">0 pts</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="font-bold text-slate-600">
          ✅ {correctCount} correct · {answers.length - correctCount} wrong · {missing.length} no
          answer
          {undecided.length > 0 ? (
            <span className="ml-2 text-amber-600">({undecided.length} not decided yet)</span>
          ) : null}
        </div>
        <button
          className="btn-success"
          disabled={saving || undecided.length > 0}
          onClick={() => setConfirming(true)}
        >
          {saving ? 'Saving...' : `Award ${question.score} points`}
        </button>
      </div>

      <ConfirmModal
        open={confirming}
        title="Award points?"
        message={
          <span>
            Give <b>{question.score} points</b> to <b>{correctCount}</b> student
            {correctCount === 1 ? '' : 's'}? You can still fix mistakes afterwards.
          </span>
        }
        confirmLabel="Award Points"
        onConfirm={() => void award()}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
