// ============================================================
// Leaderboard ranking.
// Students with the same score share the same rank
// (competition ranking: 1, 2, 2, 4, ...).
// ============================================================

import type { StudentRow } from '../types/game';

export interface RankedStudent extends StudentRow {
  rank: number;
}

export function rankStudents(students: StudentRow[]): RankedStudent[] {
  const sorted = [...students]
    .filter((s) => s.is_present)
    .sort((a, b) => b.score - a.score || b.correct_count - a.correct_count || a.id - b.id);

  let rank = 0;
  let prevScore: number | null = null;
  return sorted.map((s, i) => {
    if (s.score !== prevScore) {
      rank = i + 1;
      prevScore = s.score;
    }
    return { ...s, rank };
  });
}

export function topN(ranked: RankedStudent[], n: number): RankedStudent[] {
  return ranked.filter((s) => s.rank <= n);
}
