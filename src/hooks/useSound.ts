import { useCallback, useEffect, useRef, useState } from 'react';
import { TONES, WIN_NOTES, canPlay, readMuted, writeMuted, type SoundName } from './soundCore';

export interface SoundApi {
  play: (name: SoundName) => void;
  muted: boolean;
  toggleMuted: () => void;
}

export function useSound(): SoundApi {
  const ctxRef = useRef<AudioContext | null>(null);
  const lastRef = useRef<Partial<Record<SoundName, number>>>({});
  const [muted, setMuted] = useState<boolean>(() => readMuted());
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
    writeMuted(muted);
  }, [muted]);

  const ensureCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
    }
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const play = useCallback(
    (name: SoundName) => {
      if (mutedRef.current) return;
      const ctx = ensureCtx();
      if (!ctx) return;

      const now = performance.now();
      if (!canPlay(lastRef.current[name] ?? 0, now)) return;
      lastRef.current[name] = now;

      const base = TONES[name];
      const notes = name === 'win' ? WIN_NOTES : [base.freq];
      const gap = name === 'win' ? 0.12 : 0;

      notes.forEach((freq, i) => {
        const start = ctx.currentTime + i * gap;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = base.type;
        osc.frequency.setValueAtTime(freq, start);
        if (base.slide !== 0) {
          osc.frequency.linearRampToValueAtTime(freq + base.slide, start + base.dur);
        }
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.15, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + base.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + base.dur + 0.03);
      });
    },
    [ensureCtx]
  );

  const toggleMuted = useCallback(() => setMuted((m) => !m), []);

  return { play, muted, toggleMuted };
}
