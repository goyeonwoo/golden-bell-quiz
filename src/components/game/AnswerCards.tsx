import type { AnswerRow, StudentRow } from '../../types/game';

interface AnswerCardsProps {
  students: StudentRow[];
  answers: AnswerRow[];
  /** Show ✓ / ✗ verdicts (only after grading). */
  showVerdict: boolean;
  myStudentId?: number;
}

/** All student answers, shown at once, as mobile-friendly cards. */
export function AnswerCards({ students, answers, showVerdict, myStudentId }: AnswerCardsProps) {
  const answerByStudent = new Map(answers.map((a) => [a.student_id, a]));
  const present = students.filter((s) => s.is_present);

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {present.map((s) => {
        const answer = answerByStudent.get(s.id);
        const isMine = s.id === myStudentId;
        const verdictTone =
          showVerdict && answer
            ? answer.is_correct === true
              ? 'border-emerald-300 bg-emerald-50'
              : answer.is_correct === false
                ? 'border-rose-200 bg-rose-50'
                : 'border-slate-200 bg-white'
            : 'border-slate-200 bg-white';

        return (
          <div
            key={s.id}
            className={`rounded-2xl border-2 p-3 ${verdictTone} ${isMine ? 'ring-2 ring-amber-400' : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-sm font-bold text-slate-600">
                {s.name}
                {isMine ? ' (you)' : ''}
              </div>
              {showVerdict && answer ? (
                <span aria-label={answer.is_correct ? 'correct' : 'wrong'} className="text-lg">
                  {answer.is_correct === true ? '✅' : answer.is_correct === false ? '❌' : '⏳'}
                </span>
              ) : null}
            </div>
            {answer ? (
              <div className="mt-1 whitespace-pre-wrap break-words text-lg font-extrabold">
                {answer.answer_text}
              </div>
            ) : (
              <div className="mt-1 text-lg font-semibold italic text-slate-400">No answer</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
