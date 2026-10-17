export type SoundName = 'unlock' | 'correct' | 'wrong' | 'pop' | 'click' | 'win';

const STORAGE_KEY = 'mosaic.sound';
const RATE_LIMIT_MS = 80;

export function canPlay(lastAtMs: number, nowMs: number, minMs: number = RATE_LIMIT_MS): boolean {
  return nowMs - lastAtMs >= minMs;
}

export function readMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'muted';
  } catch {
    return false;
  }
}

export function writeMuted(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? 'muted' : 'on');
  } catch {
    /* storage unavailable */
  }
}

export interface Tone {
  freq: number;
  type: OscillatorType;
  dur: number;
  slide: number;
}

export const TONES: Record<SoundName, Tone> = {
  click: { freq: 440, type: 'square', dur: 0.05, slide: 0 },
  pop: { freq: 660, type: 'square', dur: 0.09, slide: 220 },
  unlock: { freq: 880, type: 'square', dur: 0.13, slide: 440 },
  correct: { freq: 988, type: 'triangle', dur: 0.18, slide: 330 },
  wrong: { freq: 200, type: 'sawtooth', dur: 0.24, slide: -90 },
  win: { freq: 523.25, type: 'triangle', dur: 0.14, slide: 0 },
};

export const WIN_NOTES: number[] = [523.25, 659.25, 783.99, 1046.5];
