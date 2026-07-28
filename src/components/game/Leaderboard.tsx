import { rankStudents } from '../../utils/leaderboard';
import type { LeaderboardVisibility, StudentRow } from '../../types/game';

interface LeaderboardProps {
  students: StudentRow[];
  visibility: LeaderboardVisibility;
  myStudentId?: number;
  title?: string;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function Leaderboard({ students, visibility, myStudentId, title = 'Leaderboard' }: LeaderboardProps) {
  if (visibility === 'hidden') {
    return (
      <div className="rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-500">
        🙈 The leaderboard is hidden for now.
      </div>
    );
  }

  const ranked = rankStudents(students);
  const rows = visibility === 'top3' ? ranked.filter((s) => s.rank <= 3) : ranked;

  return (
    <div>
      <h3 className="mb-2 text-lg font-extrabold">
        🏆 {title}
        {visibility === 'top3' ? <span className="ml-2 text-sm font-semibold text-slate-400">Top 3</span> : null}
      </h3>
      <div className="space-y-1">
        {rows.map((s) => (
          <div
            key={s.id}
            className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
              s.id === myStudentId
                ? 'border-amber-400 bg-amber-50'
                : s.rank <= 3
                  ? 'border-slate-200 bg-white'
                  : 'border-transparent bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="w-8 shrink-0 text-center font-extrabold">
                {s.rank <= 3 ? MEDALS[s.rank - 1] : s.rank}
              </span>
              <span className="truncate font-bold">
                {s.name}
                {s.id === myStudentId ? ' (you)' : ''}
              </span>
              <span className="shrink-0 text-xs font-semibold text-slate-400">{s.class_name}</span>
            </div>
            <span className="shrink-0 pl-2 text-lg font-extrabold tabular-nums">{s.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
