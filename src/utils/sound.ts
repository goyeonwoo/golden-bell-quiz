// ============================================================
// SOUND EFFECTS
// ============================================================
// Put your .mp3 files in the "public/sounds" folder.
// A file at public/sounds/game-start.mp3 is used as '/sounds/game-start.mp3'.
//
// To swap the start sound: replace public/sounds/game-start.mp3
// with any other mp3 (keep the same file name) and reload the page.
// ============================================================

/** File paths of the sounds used by the app. */
export const SOUNDS = {
  gameStart: '/sounds/game-start.mp3',
  roundResult: '/sounds/round-result.mp3',
} as const;

let current: HTMLAudioElement | null = null;

/**
 * Plays a sound once. Never throws and never blocks the game:
 * if the browser refuses to play (autoplay policy, missing file),
 * it just stays silent.
 *
 * NOTE: browsers only allow sound after the user has clicked something,
 * so call this from inside a click handler (like the Start Game button).
 */
export function playSound(src: string, volume = 0.9): void {
  try {
    // stop whatever was playing before, so sounds never overlap
    stopSound();
    const audio = new Audio(src);
    audio.volume = volume;
    current = audio;
    void audio.play().catch(() => undefined);
  } catch {
    /* ignore - sound is never critical */
  }
}

/** Stops the sound that is currently playing (if any). */
export function stopSound(): void {
  if (!current) return;
  try {
    current.pause();
    current.currentTime = 0;
  } catch {
    /* ignore */
  }
  current = null;
}
