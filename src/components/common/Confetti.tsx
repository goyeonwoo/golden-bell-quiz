import { useMemo } from 'react';

const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#facc15'];

interface ConfettiProps {
  count?: number;
}

/** Lightweight paper-confetti overlay (pure CSS animation, no library). */
export function Confetti({ count = 90 }: ConfettiProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 2.5,
        duration: 3 + Math.random() * 3,
        color: COLORS[i % COLORS.length],
        size: 6 + Math.round(Math.random() * 8),
        radius: i % 3 === 0 ? '9999px' : '2px',
      })),
    [count],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p, i) => (
        <div
          key={i}
          className="absolute animate-confetti-fall"
          style={{
            left: `${p.left}%`,
            top: '-5vh',
            width: p.size,
            height: p.size * 1.6,
            backgroundColor: p.color,
            borderRadius: p.radius,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
