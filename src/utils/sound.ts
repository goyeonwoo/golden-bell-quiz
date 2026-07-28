// ============================================================
// SOUND EFFECTS AND BACKGROUND MUSIC
// ============================================================
// Put your .mp3 files in the "public/sounds" folder.
// A file at public/sounds/game-start.mp3 is used as '/sounds/game-start.mp3'.
//
// To swap a sound: replace the mp3 in public/sounds with any other mp3
// (keep the same file name) and reload the page.
//
// TO CHANGE HOW LOUD THE BACKGROUND MUSIC IS:
//   edit MUSIC_VOLUME below. 0 = silent, 1 = full volume.
// ============================================================

/** File paths of the sounds used by the app. */
export const SOUNDS = {
  gameStart: '/sounds/game-start.mp3',
  roundResult: '/sounds/round-result.mp3',
  /** Loops quietly while the students are answering. */
  background: '/sounds/game-music.mp3',
} as const;

/** Background music volume. Keep it low - the teacher is talking over it. */
export const MUSIC_VOLUME = 0.2;

const FADE_IN_SECONDS = 1.2;
const FADE_OUT_SECONDS = 0.8;

// ------------------------------------------------------------
// One-shot sounds (fanfare, jingles)
// ------------------------------------------------------------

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

/** Stops the one-shot sound that is currently playing (if any). */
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

// ------------------------------------------------------------
// Looping background music
// ------------------------------------------------------------
// This uses the Web Audio API instead of <audio loop> on purpose:
// <audio loop> leaves a small silent gap every time an mp3 restarts,
// which is very noticeable on a 16-second loop. Web Audio loops the
// decoded samples directly, so the loop is seamless.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    // browsers start the context suspended until the user interacts
    if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => undefined);
    return audioCtx;
  } catch {
    return null;
  }
}

let musicBuffer: Promise<AudioBuffer | null> | null = null;

function loadMusic(src: string): Promise<AudioBuffer | null> {
  if (!musicBuffer) {
    musicBuffer = (async () => {
      const ctx = getAudioContext();
      if (!ctx) return null;
      const res = await fetch(src);
      const data = await res.arrayBuffer();
      return await ctx.decodeAudioData(data);
    })().catch(() => null);
  }
  return musicBuffer;
}

/**
 * Downloads and decodes the music ahead of time, so the first question
 * does not wait for it. Safe to call more than once.
 */
export function preloadMusic(src: string = SOUNDS.background): void {
  void loadMusic(src);
}

let playing: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
/** Bumped on every start/stop so a slow download cannot start music late. */
let runId = 0;

/** Starts the background music on a seamless loop, fading in. */
export function startMusic(volume: number = MUSIC_VOLUME, src: string = SOUNDS.background): void {
  if (playing) return; // already running
  const run = ++runId;
  void loadMusic(src).then((buffer) => {
    const ctx = getAudioContext();
    if (!buffer || !ctx) return;
    if (run !== runId || playing) return; // stopped (or restarted) while loading
    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true; // sample-accurate, no gap
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.001), now + FADE_IN_SECONDS);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      playing = { source, gain };
    } catch {
      /* ignore - music is never critical */
    }
  });
}

/** Fades the background music out and stops it. Safe to call any time. */
export function stopMusic(fadeSeconds: number = FADE_OUT_SECONDS): void {
  runId++; // cancels a start that is still downloading
  const nodes = playing;
  playing = null;
  if (!nodes || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    nodes.gain.gain.cancelScheduledValues(now);
    nodes.gain.gain.setValueAtTime(Math.max(nodes.gain.gain.value, 0.0001), now);
    nodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSeconds);
    nodes.source.stop(now + fadeSeconds + 0.05);
  } catch {
    /* ignore */
  }
}
