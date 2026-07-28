import { useEffect, useState } from 'react';
import { Confetti } from '../common/Confetti';

interface PickAnimationProps {
  /** Names to flash through during the shuffle. */
  candidateNames: string[];
  finalName: string;
  className?: string;
  durationMs?: number;
}

/** Name-roulette: flashes candidate names ~2.5s, then reveals the winner. */
export function PickAnimation({
  candidateNames,
  finalName,
  className = '',
  durationMs = 2500,
}: PickAnimationProps) {
  const [display, setDisplay] = useState(candidateNames[0] ?? finalName);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDone(false);
    const pool = candidateNames.length > 0 ? candidateNames : [finalName];
    let i = 0;
    const spin = setInterval(() => {
      i = (i + 1) % pool.length;
      setDisplay(pool[i]);
    }, 90);
    const stop = setTimeout(() => {
      clearInterval(spin);
      setDisplay(finalName);
      setDone(true);
    }, durationMs);
    return () => {
      clearInterval(spin);
      clearTimeout(stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalName]);

  return (
    <div className={`text-center ${className}`}>
      {done ? <Confetti count={40} /> : null}
      <div className="mb-2 text-lg font-semibold text-slate-500">
        {done ? 'Selected!' : 'Picking a student...'}
      </div>
      <div
        className={`mx-auto max-w-2xl rounded-3xl border-4 px-6 py-8 text-3xl font-extrabold sm:text-4xl ${
          done
            ? 'animate-pop-in border-amber-400 bg-amber-100 text-amber-800'
            : 'border-slate-200 bg-white text-slate-400'
        }`}
      >
        {display}
      </div>
      {done ? (
        <div className="mt-4 animate-pop-in text-xl font-bold text-slate-700">
          🎉 {finalName} has been selected!
        </div>
      ) : null}
    </div>
  );
}
