import { isStudentOnline } from '../../types/game';
import type { StudentRow } from '../../types/game';

interface StudentRosterProps {
  students: StudentRow[];
  onTogglePresent: (student: StudentRow) => void;
  onKick: (student: StudentRow) => void;
  onBonus: (student: StudentRow, delta: number) => void;
}

/** Host-side roster: connection status, absent handling, score fixes. */
export function StudentRoster({ students, onTogglePresent, onKick, onBonus }: StudentRosterProps) {
  const nowMs = Date.now();
  return (
    <div className="space-y-1">
      {students.map((s) => {
        const online = isStudentOnline(s, nowMs);
        return (
          <div
            key={s.id}
            className={`rounded-xl border px-2 py-1.5 ${
              s.is_present ? 'border-slate-200 bg-white' : 'border-slate-200 bg-slate-100 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <div className="min-w-0">
                <div className="truncate text-sm font-bold">
                  {s.name}
                  <span className="ml-1 text-xs font-semibold text-slate-400">{s.class_name}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1 text-[11px] font-bold">
                  <span className={online ? 'text-emerald-600' : 'text-slate-400'}>
                    {online ? '🟢 Online' : '⚪ Offline'}
                  </span>
                  <span className={s.has_selected_question ? 'text-violet-600' : 'text-slate-400'}>
                    {s.has_selected_question ? '✓ Picked' : '· Not picked'}
                  </span>
                  {!s.is_present ? <span className="text-rose-500">Absent</span> : null}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-lg font-extrabold tabular-nums">{s.score}</div>
              </div>
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              <button
                className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                onClick={() => onBonus(s, 10)}
              >
                +10
              </button>
              <button
                className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                onClick={() => onBonus(s, -10)}
              >
                −10
              </button>
              <button
                className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                onClick={() => onTogglePresent(s)}
              >
                {s.is_present ? 'Mark absent' : 'Mark present'}
              </button>
              {s.is_connected ? (
                <button
                  className="rounded-lg bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                  onClick={() => onKick(s)}
                >
                  Release name
                </button>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
