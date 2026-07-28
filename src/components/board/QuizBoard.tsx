import { CATEGORIES, SCORES, getQuestionById } from '../../data/questions';
import type { CategoryKey, QuizQuestion } from '../../data/questions';
import type { GameQuestionRow } from '../../types/game';

interface QuizBoardProps {
  usage: GameQuestionRow[];
  /** true only for the selected student (or the host choosing for them). */
  interactive: boolean;
  onSelect?: (question: QuizQuestion) => void;
  compact?: boolean;
}

// State is never shown by color alone: used cells also get a check
// icon, the word DONE, strike styling and a different border.
const CATEGORY_STYLES: Record<CategoryKey, { row: string; cell: string }> = {
  python1: {
    row: 'bg-sky-50 text-sky-900 border-sky-200',
    cell: 'bg-sky-500 hover:bg-sky-600 border-sky-700',
  },
  python2: {
    row: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    cell: 'bg-indigo-500 hover:bg-indigo-600 border-indigo-700',
  },
  ai: {
    row: 'bg-violet-50 text-violet-900 border-violet-200',
    cell: 'bg-violet-500 hover:bg-violet-600 border-violet-700',
  },
  fun: {
    row: 'bg-amber-50 text-amber-900 border-amber-200',
    cell: 'bg-amber-500 hover:bg-amber-600 border-amber-700',
  },
  teachers: {
    row: 'bg-rose-50 text-rose-900 border-rose-200',
    cell: 'bg-rose-500 hover:bg-rose-600 border-rose-700',
  },
};

export function QuizBoard({ usage, interactive, onSelect, compact = false }: QuizBoardProps) {
  const usedMap = new Map(usage.map((u) => [u.question_id, u]));

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[560px]">
        {/* header row */}
        <div className="grid grid-cols-[minmax(110px,1.3fr)_repeat(5,1fr)] gap-2 pb-2">
          <div />
          {SCORES.map((score) => (
            <div
              key={score}
              className={`text-center font-extrabold text-slate-500 ${compact ? 'text-sm' : 'text-lg'}`}
            >
              {score} pts
            </div>
          ))}
        </div>

        {CATEGORIES.map((cat) => {
          const style = CATEGORY_STYLES[cat.key];
          return (
            <div
              key={cat.key}
              className="grid grid-cols-[minmax(110px,1.3fr)_repeat(5,1fr)] gap-2 pb-2"
            >
              {/* category label */}
              <div
                className={`flex flex-col justify-center rounded-2xl border-2 px-3 py-2 ${style.row}`}
              >
                <div className={`font-extrabold ${compact ? 'text-base' : 'text-xl'}`}>
                  <span aria-hidden className="mr-1">
                    {cat.icon}
                  </span>
                  {cat.label}
                </div>
                {cat.showDescriptionOnBoard && !compact ? (
                  <div className="text-xs font-medium opacity-70">{cat.description}</div>
                ) : null}
              </div>

              {/* score cells */}
              {SCORES.map((score) => {
                const id = `${cat.key}-${score}`;
                const question = getQuestionById(id);
                const used = usedMap.get(id)?.is_used ?? false;
                const emphasis = score >= 40 ? 'ring-2 ring-white/60' : '';

                if (used) {
                  return (
                    <div
                      key={id}
                      aria-disabled
                      className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-100 py-2 text-slate-400"
                    >
                      <span aria-hidden className={compact ? 'text-base' : 'text-2xl'}>
                        ✓
                      </span>
                      <span className="text-xs font-bold tracking-widest">DONE</span>
                    </div>
                  );
                }

                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!interactive}
                    onClick={() => {
                      if (question && onSelect) onSelect(question);
                    }}
                    className={`flex flex-col items-center justify-center rounded-2xl border-b-4 py-2 font-extrabold text-white shadow transition ${style.cell} ${emphasis} ${
                      interactive
                        ? 'cursor-pointer hover:scale-[1.03] active:scale-95'
                        : 'cursor-default opacity-90'
                    }`}
                  >
                    <span className={compact ? 'text-lg' : score >= 40 ? 'text-3xl' : 'text-2xl'}>
                      {score}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                      points
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
