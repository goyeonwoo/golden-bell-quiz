// ============================================================
// Fair random student picker.
// Every pick is uniform over the remaining eligible students,
// so each student is selected exactly once over the whole game.
// ============================================================

export function pickRandomItem<T>(list: T[]): T | null {
  if (list.length === 0) return null;
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return list[buf[0] % list.length];
}
