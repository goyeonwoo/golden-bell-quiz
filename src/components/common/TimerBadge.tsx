interface TimerBadgeProps {
  seconds: number | null;
  label?: string;
}

/** Big countdown badge. Green -> amber -> red as time runs out. */
export function TimerBadge({ seconds, label = 'Time left' }: TimerBadgeProps) {
  if (seconds === null) return null;
  const tone =
    seconds > 10
      ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
      : seconds > 5
        ? 'bg-amber-100 text-amber-700 border-amber-300'
        : 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse';
  return (
    <div className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 ${tone}`}>
      <span aria-hidden>⏰</span>
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-2xl font-extrabold tabular-nums">{seconds}s</span>
    </div>
  );
}
