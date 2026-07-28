import { useEffect, useRef } from 'react';

/**
 * Plays the golden-bell jingle once whenever `active` becomes true
 * (used on the round-result screen). If the browser blocks autoplay
 * (no user interaction yet), it fails silently.
 */
export function RoundResultSound({ active }: { active: boolean }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const audio = new Audio('/sounds/round-result.mp3');
    audio.volume = 0.9;
    audioRef.current = audio;
    void audio.play().catch(() => undefined);
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [active]);

  return null;
}
