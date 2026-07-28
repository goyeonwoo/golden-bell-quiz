// ============================================================
// Countdown to a server-side deadline (ISO timestamp).
// Returns whole seconds left, or null when there is no deadline.
// ============================================================

import { useEffect, useState } from 'react';

export function useCountdown(deadline: string | null | undefined): number | null {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!deadline) {
      setLeft(null);
      return;
    }
    const target = new Date(deadline).getTime();
    const tick = () => {
      setLeft(Math.max(0, Math.ceil((target - Date.now()) / 1000)));
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [deadline]);

  return left;
}
