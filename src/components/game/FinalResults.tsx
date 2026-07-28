import { rankStudents } from '../../utils/leaderboard';
import type { AnswerRow, StudentRow } from '../../types/game';
import { Confetti } from '../common/Confetti';

interface FinalResultsProps {
  students: StudentRow[];
  answers: AnswerRow[];
  myStudentId?: number;
}

const MEDALS = ['🥇', '🥈', '🥉'];
const PODIUM_HEIGHTS = ['h-40', 'h-28', 'h-20'];

/** Final ceremony screen: podium + full ranking + awards + confetti for everyone. */
export function FinalResults({ students, answers, myStudentId }: FinalResultsProps) {
  const ranked = rankStudents(students);
  const podium = ranked.slice(0, 3);
  const podiumOrder = [podium[1], podium[0], podium[2]].filter(
    (s): s is (typeof podium)[number] => Boolean(s),
  );
  const me = myStudentId ? ranked.find((s) => s.id === myStudentId) : undefined;
  const participationByStudent = new Map<number, number>();
  answers.forEach((a) => {
    participationByStudent.set(a.student_id, (participationByStudent.get(a.student_id) ?? 0) + 1);
  });

  return (
    <div className="mx-auto w-full max-w-4xl">
      <Confetti count={120} />

      <div className="mb-6 animate-pop-in text-center">
        <div className="text-5xl">🔔</div>
        <h1 className="mt-2 text-3xl font-extrabold text-amber-600 sm:text-4xl">
          Congratulations!
        </h1>
        <p className="mt-2 text-lg font-semibold text-slate-600">
          You completed our IT learning journey.
          <br />
          Thank you for learning Python, AI and vibe coding with us!
          <br />
          Keep creating amazing things! 🚀
        </p>
        {me ? (
          <div className="mx-auto mt-4 inline-block rounded-2xl border-2 border-amber-300 bg-amber-50 px-6 py-3">
            <span className="font-bold">Your result: </span>
            <span className="text-xl font-extrabold text-amber-700">
              #{me.rank} · {me.score} points
            </span>
          </div>
        ) : null}
      </div>

      {/* podium */}
      {podiumOrder.length > 0 ? (
        <div className="mb-8 flex items-end justify-center gap-3">
          {podiumOrder.map((s) => {
            const place = s.rank; // 1, 2 or 3 (ties share a place)
            const heightClass = PODIUM_HEIGHTS[Math.min(place, 3) - 1];
            return (
              <div key={s.id} className="flex w-40 flex-col items-center">
                <div className="mb-1 text-3xl">{MEDALS[Math.min(place, 3) - 1]}</div>
                <div className="mb-1 w-full truncate text-center text-sm font-extrabold">{s.name}</div>
                <div className="mb-2 text-lg font-extrabold text-amber-700">{s.score} pts</div>
                <div
                  className={`w-full rounded-t-2xl border-2 border-b-0 border-amber-300 bg-gradient-to-b from-amber-200 to-amber-100 ${heightClass} flex items-start justify-center pt-2 text-2xl font-extrabold text-amber-700`}
                >
                  {place}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* full ranking */}
      <div className="card mb-6">
        <h2 className="mb-3 text-xl font-extrabold">Final Ranking</h2>
        <div className="space-y-1">
          {ranked.map((s) => (
            <div
              key={s.id}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                s.id === myStudentId
                  ? 'border-amber-400 bg-amber-50'
                  : s.rank <= 3
                    ? 'border-amber-200 bg-white'
                    : 'border-transparent bg-slate-50'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="w-8 shrink-0 text-center text-lg font-extrabold">
                  {s.rank <= 3 ? MEDALS[s.rank - 1] : s.rank}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-bold">
                    {s.name}
                    {s.id === myStudentId ? ' (you)' : ''}
                  </div>
                  <div className="text-xs font-semibold text-slate-400">
                    Class {s.class_name} · {s.correct_count} correct ·{' '}
                    {participationByStudent.get(s.id) ?? 0} answered
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {s.award ? (
                  <span className="chip bg-violet-100 text-violet-700">🏅 {s.award}</span>
                ) : null}
                <span className="text-xl font-extrabold tabular-nums">{s.score}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="pb-10 text-center text-lg font-bold text-slate-500">
        Every one of you is a winner today. 💛
      </p>
    </div>
  );
}
