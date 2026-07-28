import { getCategoryInfo } from '../../data/questions';
import type { QuizQuestion } from '../../data/questions';
import { TimerBadge } from '../common/TimerBadge';

export type QuestionDisplayMode = 'ready' | 'answering' | 'closed';

interface QuestionDisplayProps {
  question: QuizQuestion;
  mode: QuestionDisplayMode;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  submitted: boolean;
  secondsLeft: number | null;
  /** Extra note under the header (e.g. who picked this question). */
  note?: string;
}

export function QuestionDisplay({
  question,
  mode,
  value,
  onChange,
  onSubmit,
  submitted,
  secondsLeft,
  note,
}: QuestionDisplayProps) {
  const cat = getCategoryInfo(question.category);
  const canType = mode === 'answering' && !submitted;

  const answerFormatHint =
    question.type === 'multiple-choice'
      ? 'Tap one answer, then press Submit Answer.'
      : question.type === 'true-false'
        ? 'Tap True or False, then press Submit Answer.'
        : 'Type your answer, then press Submit Answer.';

  return (
    <div className="card mx-auto w-full max-w-3xl">
      {/* header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="chip bg-slate-100 text-slate-700">
            <span aria-hidden>{cat.icon}</span> {cat.label}
          </span>
          <span className="chip bg-amber-100 text-amber-800">{question.score} points</span>
        </div>
        <TimerBadge seconds={mode === 'answering' ? secondsLeft : null} />
      </div>

      {cat.revealText ? (
        <div className="mb-4 rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 text-center font-bold text-rose-700">
          {cat.revealText}
        </div>
      ) : null}
      {note ? <div className="mb-3 text-sm font-semibold text-slate-500">{note}</div> : null}

      {/* question body */}
      <h2 className="mb-4 text-2xl font-extrabold leading-snug sm:text-3xl">{question.question}</h2>
      {question.code ? <pre className="code-block mb-4">{question.code}</pre> : null}
      {question.imageUrl ? (
        <img
          src={question.imageUrl}
          alt="Question"
          className="mb-4 max-h-72 w-full rounded-2xl object-contain"
        />
      ) : null}

      <p className="mb-4 text-sm font-semibold text-slate-500">{answerFormatHint}</p>

      {/* status banners */}
      {mode === 'ready' ? (
        <div className="mb-4 rounded-2xl bg-sky-50 px-4 py-3 text-center font-bold text-sky-700">
          👀 Read the question. The teacher will open answering soon!
        </div>
      ) : null}
      {mode === 'closed' ? (
        <div className="mb-4 rounded-2xl bg-slate-100 px-4 py-3 text-center font-bold text-slate-600">
          🔒 Answers are now closed.
        </div>
      ) : null}
      {submitted && mode !== 'closed' ? (
        <div className="mb-4 animate-pop-in rounded-2xl bg-emerald-50 px-4 py-3 text-center font-bold text-emerald-700">
          ✅ Answer submitted! Please wait for the other students.
        </div>
      ) : null}

      {/* answer input */}
      {question.type === 'short-answer' ? (
        <input
          type="text"
          value={value}
          disabled={!canType}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && canType && value.trim().length > 0) onSubmit();
          }}
          placeholder="Type your answer here"
          className="mb-4 w-full rounded-2xl border-2 border-slate-300 px-4 py-3 text-xl font-semibold focus:border-amber-400 focus:outline-none disabled:bg-slate-100"
        />
      ) : null}

      {question.type === 'multiple-choice' && question.options ? (
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          {question.options.map((option, i) => {
            const chosen = value === option;
            return (
              <button
                key={option}
                type="button"
                disabled={!canType}
                onClick={() => onChange(option)}
                className={`rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold transition ${
                  chosen
                    ? 'border-amber-500 bg-amber-100 text-amber-900'
                    : 'border-slate-300 bg-white hover:border-amber-300'
                } disabled:opacity-60`}
              >
                <span className="mr-2 text-slate-400">{String.fromCharCode(65 + i)}.</span>
                {option}
                {chosen ? <span className="float-right">✔</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {question.type === 'true-false' ? (
        <div className="mb-4 grid grid-cols-2 gap-3">
          {['True', 'False'].map((option) => {
            const chosen = value === option;
            return (
              <button
                key={option}
                type="button"
                disabled={!canType}
                onClick={() => onChange(option)}
                className={`rounded-2xl border-2 px-4 py-4 text-xl font-extrabold transition ${
                  chosen
                    ? option === 'True'
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
                      : 'border-rose-500 bg-rose-100 text-rose-800'
                    : 'border-slate-300 bg-white hover:border-amber-300'
                } disabled:opacity-60`}
              >
                {option === 'True' ? '⭕ True' : '❌ False'}
                {chosen ? ' ✔' : ''}
              </button>
            );
          })}
        </div>
      ) : null}

      <button
        type="button"
        className="btn-primary w-full text-xl"
        disabled={!canType || value.trim().length === 0}
        onClick={onSubmit}
      >
        Submit Answer
      </button>
    </div>
  );
}
