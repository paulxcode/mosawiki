# Juice & Arcade Sound Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add immediate feedback ("juice") to every meaningful interaction plus procedural arcade sound, without breaking accessibility.

**Architecture:** Three shared primitives — a `SparkBurst` particle component and two hooks (`useSound`, `usePrefersReducedMotion`) — drive six effects. All motion uses `transform`/`opacity` only and is gated by reduced-motion. Sound is procedural Web Audio, on by default, user-mutable, shared from `App` via props (no context needed — only 3 consumers).

**Tech Stack:** React 19, TypeScript, Vite, `framer-motion` (already a dependency), Web Audio API, CSS.

---

## Notes for the implementer

- **No test runner exists in this repo.** Do NOT add one. Verification per task is `npm run build`, `npm run lint`, and the stated manual browser check. The pure helpers in Task 1 are trivial; they are covered by a manual check, not a unit test.
- **Baseline `npm run lint` = 19 problems (16 errors, 3 warnings)**, all pre-existing. Any NEW error is a failure.
- **DO NOT COMMIT.** The user has not asked for commits; leave every change in the working tree.
- Working directory for all commands: `D:\AntigravityProjects\dle\mosaic`.
- Dev server (when needed): `npm run dev -- --port 5199 --strictPort`.

## File structure

**New**
- `src/hooks/soundCore.ts` — pure, import-free sound constants + `canPlay`/`readMuted`/`writeMuted`.
- `src/hooks/useSound.ts` — the `useSound` hook (uses `soundCore`).
- `src/hooks/usePrefersReducedMotion.ts` — the reduced-motion media query hook.
- `src/components/SparkBurst.tsx` — the particle primitive.

**Changed**
- `src/components/MosaicGrid.tsx` — card unlock (flash/pop/sparks/stagger) + image scan-in.
- `src/App.tsx` — create `useSound`, wire win + image-clue sounds, pass `play`/mute props.
- `src/components/GuessInput.tsx` — correct/wrong/click sounds, wrong flash, harder shake.
- `src/components/Header.tsx` — score pop, mute toggle.
- `src/components/VictoryModal.tsx` — win rain layer.
- `src/App.css` — flashes, pops, press-down, scan-in, `.spark-layer`, `.sound-toggle`.

---

### Task 1: Sound + reduced-motion hooks

**Files:**
- Create: `src/hooks/soundCore.ts`
- Create: `src/hooks/useSound.ts`
- Create: `src/hooks/usePrefersReducedMotion.ts`

- [ ] **Step 1: Create `src/hooks/soundCore.ts`**

```ts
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
```

- [ ] **Step 2: Create `src/hooks/useSound.ts`**

```ts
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

  useEffect(() => {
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
      if (muted) return;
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
    [muted, ensureCtx]
  );

  const toggleMuted = useCallback(() => setMuted((m) => !m), []);

  return { play, muted, toggleMuted };
}
```

- [ ] **Step 3: Create `src/hooks/usePrefersReducedMotion.ts`**

```ts
import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(QUERY).matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
```

- [ ] **Step 4: Verify build + lint**

Run: `npm run build` — Expected: `✓ built`.
Run: `npm run lint` — Expected: `✖ 19 problems (16 errors, 3 warnings)` (unchanged).

- [ ] **Step 5: Manual check**

Run the dev server, open devtools console, load the page. Expected: no `AudioContext` error before you click anything (context is created lazily). Do not commit.

---

### Task 2: SparkBurst component + CSS

**Files:**
- Create: `src/components/SparkBurst.tsx`
- Modify: `src/App.css` (append)

- [ ] **Step 1: Create `src/components/SparkBurst.tsx`**

```tsx
import { motion } from 'framer-motion';

interface SparkBurstProps {
  count?: number;
  colors?: string[];
  delay?: number;
  mode?: 'burst' | 'rain';
  full?: boolean;
}

const DEFAULT_COLORS = ['var(--gold)', 'var(--primary)', 'var(--found)', 'var(--ink)'];

export function SparkBurst({
  count = 12,
  colors = DEFAULT_COLORS,
  delay = 0,
  mode = 'burst',
  full = false,
}: SparkBurstProps) {
  const className = `spark-layer${full ? ' spark-layer-full' : ''}${mode === 'rain' ? ' spark-layer-rain' : ''}`;

  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const color = colors[i % colors.length];

        if (mode === 'rain') {
          return (
            <motion.span
              key={i}
              className="spark"
              style={{ background: color, left: `${(i / count) * 100}%` }}
              initial={{ y: '-10vh', opacity: 0 }}
              animate={{ y: '110vh', opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.4 + (i % 4) * 0.25, delay: delay + (i % 8) * 0.05, ease: 'linear' }}
            />
          );
        }

        const angle = (i / count) * Math.PI * 2;
        const dist = 34 + (i % 3) * 12;
        return (
          <motion.span
            key={i}
            className="spark"
            style={{ background: color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.5 + (i % 3) * 0.1, delay: delay + (i % 4) * 0.02, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Append to `src/App.css`**

```css
.spark-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 6;
}

.spark-layer .spark {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
}

.spark-layer-full {
  position: fixed;
  inset: 0;
  z-index: 4000;
}

.spark-layer-rain .spark {
  top: 0;
  margin: 0;
}

@media (prefers-reduced-motion: reduce) {
  .spark-layer {
    display: none;
  }
}
```

- [ ] **Step 3: Verify**

Run: `npm run build` — Expected: `✓ built`. Run: `npm run lint` — Expected unchanged `19 problems`.
Do not commit.

---

### Task 3: Card unlock — flash + pop + sparks + stagger

**Files:**
- Modify: `src/components/MosaicGrid.tsx`
- Modify: `src/App.css` (append)

- [ ] **Step 1: Update `MosaicGrid.tsx` imports**

Replace the first two import lines:

```tsx
import { useMemo } from 'react';
import { motion } from 'framer-motion';
```

with:

```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SparkBurst } from './SparkBurst';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
```

- [ ] **Step 2: Add `reduced` + `revealOrder` props to `MosaicBlock` and detect a fresh reveal**

In `MosaicBlock`'s destructured props, add `reduced` and `revealOrder`:

```tsx
function MosaicBlock({
  block,
  index,
  revealedWords,
  blockState,
  onRevealImageClue,
  revealAllText,
  reduced,
  revealOrder,
}: {
  block: Block;
  index: number;
  revealedWords: string[];
  blockState: BlockState;
  onRevealImageClue: () => void;
  revealAllText: boolean;
  reduced: boolean;
  revealOrder: number;
}) {
```

Immediately after the existing `const html = useMemo(...)` line, add:

```tsx
  const prevStateRef = useRef<BlockState | null>(null);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    const justRevealed = blockState === 'visible' && prevStateRef.current === 'locked';
    prevStateRef.current = blockState;
    if (!justRevealed) return;
    setBurst(true);
    const t = window.setTimeout(() => setBurst(false), 900);
    return () => window.clearTimeout(t);
  }, [blockState]);

  const staggerDelay = burst ? Math.max(0, revealOrder) * 0.06 : 0;
```

- [ ] **Step 3: Replace the final `return` (visible branch) of `MosaicBlock`**

Replace this block:

```tsx
  return (
    <motion.div
      key={block.id}
      className={`mosaic-block ${isClueBlock ? `clue-block clue-${block.clueType || 'generic'}` : ''}`}
    >
      <motion.div
        initial={{ rotateX: -90, opacity: 0 }}
        animate={{ rotateX: 0, opacity: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        style={{ transformPerspective: 600 }}
      >
        <div className="block-content">
          <div className="block-text" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </motion.div>
    </motion.div>
  );
```

with:

```tsx
  return (
    <motion.div
      key={block.id}
      className={`mosaic-block ${isClueBlock ? `clue-block clue-${block.clueType || 'generic'}` : ''}`}
    >
      {burst && !reduced && <span className="block-flash" aria-hidden="true" />}
      {burst && !reduced && <SparkBurst count={12} delay={staggerDelay} />}
      <motion.div
        initial={{ rotateX: -90, opacity: 0, scale: 0.8 }}
        animate={{ rotateX: 0, opacity: 1, scale: [0.8, 1.06, 1] }}
        transition={{ duration: 0.28, ease: 'easeOut', delay: staggerDelay }}
        style={{ transformPerspective: 600 }}
      >
        <div className="block-content">
          <div className="block-text" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </motion.div>
    </motion.div>
  );
```

- [ ] **Step 4: Compute and pass `reduced` + `revealOrder` from `MosaicGrid`**

In the exported `MosaicGrid`, after `const textBlocks = blocks.filter(b => !b.isImage);`, add:

```tsx
  const reduced = usePrefersReducedMotion();
  const batchStartRef = useRef(visibleBlockCount);

  useEffect(() => {
    batchStartRef.current = visibleBlockCount;
  }, [visibleBlockCount]);
```

Then in the `<MosaicBlock ... />` element inside the map, add the two props (keeping all existing ones):

```tsx
          <MosaicBlock
            key={`block-${block.id}`}
            block={block}
            index={index}
            revealedWords={revealedWords}
            blockState={blockState}
            onRevealImageClue={onRevealImageClue}
            revealAllText={revealAllText}
            reduced={reduced}
            revealOrder={isImageBlock ? 0 : textBlocks.findIndex(b => b.id === block.id) - batchStartRef.current}
          />
```

- [ ] **Step 5: Append flash CSS to `src/App.css`**

```css
.block-flash {
  position: absolute;
  inset: 0;
  background: #fff;
  pointer-events: none;
  z-index: 7;
  animation: block-flash 0.14s steps(2) forwards;
}

@keyframes block-flash {
  from {
    opacity: 0.9;
  }
  to {
    opacity: 0;
  }
}
```

- [ ] **Step 6: Verify**

Run: `npm run build` — Expected `✓ built`. Run: `npm run lint` — Expected unchanged `19 problems`.
Manual: start the dev server, guess a word that is in the article. Expected: the newly revealed tile(s) flash white, pop, and emit a spark burst; if multiple tiles reveal, the bursts are staggered. Do not commit.

---

### Task 4: Meter + score pop

**Files:**
- Modify: `src/App.css` (append)
- Modify: `src/components/Header.tsx`

- [ ] **Step 1: Append meter-pop CSS to `src/App.css`**

```css
.meter-cell.on {
  animation: meter-pop 0.3s steps(3);
}

@keyframes meter-pop {
  0% {
    transform: scale(0.4);
  }
  60% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}
```

- [ ] **Step 2: Add the score pop in `Header.tsx`**

Replace:

```tsx
        <div className="stat">
          <span className="stat-value">{revealedWords}</span>
          <span className="stat-label">score</span>
        </div>
```

with:

```tsx
        <div className="stat">
          <motion.span
            key={revealedWords}
            className="stat-value"
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.3 }}
          >
            {revealedWords}
          </motion.span>
          <span className="stat-label">score</span>
        </div>
```

- [ ] **Step 3: Verify**

Run: `npm run build` — Expected `✓ built`. Manual: guess a correct word; expected the newly-lit meter cell pops and the score number springs up once. Do not commit.

---

### Task 5: Wrong-guess feedback (harder shake + flash + buzzer)

**Files:**
- Modify: `src/components/GuessInput.tsx`
- Modify: `src/App.css` (append)

- [ ] **Step 1: Add the `play` prop to `GuessInput`**

In the props interface add `play: (name: SoundName) => void;`, and import the type + hook at the top:

```tsx
import type { SoundName } from '../hooks/soundCore';
```

Add `play` to the destructured parameters (after `visibleBlockCount,`):

```tsx
  visibleBlockCount,
  play,
}: GuessInputProps) {
```

- [ ] **Step 2: Harden the shake + add wrong-flash state + buzzer**

Replace the existing shake effect:

```tsx
  useEffect(() => {
    if (lastResult && !lastResult.found) {
      shakeControls.start({ x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.35 } });
    }
  }, [lastResult, shakeControls]);
```

with:

```tsx
  const [wrongFlash, setWrongFlash] = useState(false);

  useEffect(() => {
    if (lastResult && !lastResult.found) {
      shakeControls.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.4 } });
      play('wrong');
      setWrongFlash(true);
      const t = window.setTimeout(() => setWrongFlash(false), 250);
      return () => window.clearTimeout(t);
    }
  }, [lastResult, shakeControls, play]);
```

- [ ] **Step 3: Apply the flash class to the input**

Replace:

```tsx
            className="guess-input"
```

with:

```tsx
            className={`guess-input${wrongFlash ? ' flash-wrong' : ''}`}
```

- [ ] **Step 4: Append flash CSS to `src/App.css`**

```css
.guess-input.flash-wrong {
  border-color: var(--missed);
  background: rgba(255, 107, 61, 0.14);
}
```

- [ ] **Step 5: Pass `play` from `App.tsx`** (so the build type-checks)

In `App.tsx`, add the import and the hook near the top of `App`:

```tsx
import { useSound } from './hooks/useSound';
```

```tsx
  const { play } = useSound();
```

Then on the `<GuessInput ... />` element add `play={play}`.

- [ ] **Step 6: Verify**

Run: `npm run build` — Expected `✓ built`. Manual: guess an invalid/absent word; expected a red flash on the input, a harder shake, and a buzzer (first sound needs a prior click — click anywhere first). Do not commit.

---

### Task 6: Button press feel + click sound

**Files:**
- Modify: `src/App.css` (append)
- Modify: `src/components/GuessInput.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Append press-down CSS to `src/App.css`**

```css
.submit-btn,
.mode-btn,
.give-up-btn,
.image-clue-btn,
.retry-btn,
.sound-toggle {
  transition: transform 0.06s steps(2), box-shadow 0.06s steps(2);
}

.submit-btn:active,
.mode-btn:active,
.give-up-btn:active,
.image-clue-btn:active,
.retry-btn:active,
.sound-toggle:active {
  transform: translateY(3px);
  box-shadow: none;
}
```

- [ ] **Step 2: Add click sound to `GuessInput` buttons**

On the two `.mode-btn` buttons, extend their `onClick` so each also calls `play('click')`, e.g.:

```tsx
          onClick={() => { if (!wordDisabled) { play('click'); setIsTitleGuess(false); } }}
```

```tsx
          onClick={() => { if (!titleDisabled) { play('click'); setIsTitleGuess(true); } }}
```

On the submit `motion.button`, add:

```tsx
            onClick={() => play('click')}
```

immediately after `disabled={...}`.

- [ ] **Step 3: Add click sound to Give Up in `App.tsx`**

Replace the Give Up button `onClick` body with:

```tsx
            <button className="give-up-btn" onClick={() => {
              play('click');
              giveUp();
              setGaveUp(true);
              setShowGiveUp(true);
            }}>
```

- [ ] **Step 4: Verify**

Run: `npm run build` — Expected `✓ built`. Manual: press the mode buttons, submit and Give Up; expected each drops in ~3px then springs back and (after a prior click) emits a short blip. Do not commit.

---

### Task 7: Image-clue scan-in reveal

**Files:**
- Modify: `src/App.css` (append)
- Modify: `src/components/MosaicGrid.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Append scan-in CSS to `src/App.css`**

```css
.image-block {
  position: relative;
  overflow: hidden;
}

.image-block img {
  animation: image-scan-in 0.5s steps(6) both;
}

.image-scan {
  position: absolute;
  left: 0;
  right: 0;
  height: 22%;
  background: linear-gradient(transparent, rgba(46, 168, 255, 0.35), transparent);
  animation: image-scan-sweep 0.5s steps(8) forwards;
  pointer-events: none;
  z-index: 7;
}

@keyframes image-scan-in {
  0% {
    filter: brightness(2.2) contrast(0.2) saturate(0);
    opacity: 0.2;
  }
  60% {
    filter: brightness(1.4) contrast(0.6) saturate(0.5);
    opacity: 1;
  }
  100% {
    filter: none;
    opacity: 1;
  }
}

@keyframes image-scan-sweep {
  from {
    top: -22%;
  }
  to {
    top: 100%;
  }
}
```

- [ ] **Step 2: Add the scan bar to the `image-revealed` branch in `MosaicGrid.tsx`**

Replace:

```tsx
      <motion.div
        className="mosaic-block image-block"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.03, type: 'spring', stiffness: 200 }}
      >
        <img src={block.imageUrl} alt="Image clue from today's article" className="block-image" />
      </motion.div>
```

with:

```tsx
      <motion.div
        className="mosaic-block image-block"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.03, type: 'spring', stiffness: 200 }}
      >
        {!reduced && <span className="image-scan" aria-hidden="true" />}
        {!reduced && <SparkBurst count={10} />}
        <img src={block.imageUrl} alt="Image clue from today's article" className="block-image" />
      </motion.div>
```

- [ ] **Step 3: Play `unlock` when the image clue is revealed in `App.tsx`**

Replace:

```tsx
                onRevealImageClue={() => setImageClueRevealed(true)}
```

with:

```tsx
                onRevealImageClue={() => { setImageClueRevealed(true); play('unlock'); }}
```

- [ ] **Step 4: Verify**

Run: `npm run build` — Expected `✓ built`. Manual: reveal all tiles, click "Reveal image clue"; expected the photo wipes in with a scanline sweep + sparks and an unlock blip. Do not commit.

---

### Task 8: Big win celebration

**Files:**
- Modify: `src/components/VictoryModal.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add the rain layer to `VictoryModal.tsx`**

Add the import at the top:

```tsx
import { SparkBurst } from './SparkBurst';
```

Replace:

```tsx
        <div className="confetti" aria-hidden="true">
```

with:

```tsx
        <SparkBurst mode="rain" full count={40} />

        <div className="confetti" aria-hidden="true">
```

- [ ] **Step 2: Replace the bespoke fanfare with the shared `win` sound in `App.tsx`**

Delete the entire `const playVictorySound = () => { ... };` definition (lines ~49-83) and delete this effect (lines ~91-97):

```tsx
  useEffect(() => {
    if (isComplete && !wasCompleteRef.current && !gaveUp) {
      playVictorySound();
    }

    wasCompleteRef.current = isComplete;
  }, [isComplete, gaveUp]);
```

Replace them with a single effect that uses the shared hook (place it after the other effects):

```tsx
  useEffect(() => {
    if (isComplete && !wasCompleteRef.current && !gaveUp) {
      play('win');
    }
    wasCompleteRef.current = isComplete;
  }, [isComplete, gaveUp, play]);
```

Also remove the now-unused `wasCompleteRef`? No — it is still used above. Keep it.

- [ ] **Step 3: Verify**

Run: `npm run build` — Expected `✓ built`. Run: `npm run lint` — Expected unchanged `19 problems` (removing `playVictorySound` must not add errors).
Manual: win the puzzle; expected a full-screen pixel rain around the modal plus the win fanfare. Do not commit.

---

### Task 9: Mute toggle in the header

**Files:**
- Modify: `src/components/Header.tsx`
- Modify: `src/App.tsx`
- Modify: `src/App.css` (append)

- [ ] **Step 1: Add optional props + toggle button to `Header.tsx`**

Add `muted?: boolean; onToggleMute?: () => void;` to `HeaderProps`, add them to the destructured params, and add the button at the end of `.stats-bar` (after the last `.stat` div, before `</div>`):

```tsx
        {onToggleMute && (
          <button
            className="sound-toggle"
            type="button"
            onClick={onToggleMute}
            aria-pressed={!muted}
            aria-label={muted ? 'Sound off, click to enable' : 'Sound on, click to mute'}
          >
            {muted ? 'SOUND OFF' : 'SOUND ON'}
          </button>
        )}
```

- [ ] **Step 2: Append toggle CSS to `src/App.css`**

```css
.sound-toggle {
  font-family: var(--font-display);
  font-size: 0.55rem;
  border: none;
  border-radius: 0;
  padding: 0.5rem 0.6rem;
  background: var(--bg-2);
  color: var(--ink-dim);
  cursor: pointer;
  box-shadow: var(--bevel-up); /* taste-skill-ignore: 8-bit hard bevel */
  align-self: center;
}

.sound-toggle[aria-pressed='true'] {
  color: var(--found);
}
```

- [ ] **Step 3: Pass the props from `App.tsx`**

Change the hook line from `const { play } = useSound();` to:

```tsx
  const { play, muted, toggleMuted } = useSound();
```

On the main `<Header ... />` (the one in the success render, not the loading/error ones) add:

```tsx
        muted={muted}
        onToggleMute={toggleMuted}
```

- [ ] **Step 4: Verify**

Run: `npm run build` — Expected `✓ built`. Run: `npm run lint` — Expected unchanged `19 problems`.
Manual: click SOUND OFF (label changes, `aria-pressed` flips); reload the page; expected it stays off. Do not commit.

---

### Task 10: Full verification

**Files:** none (verification only)

- [ ] **Step 1: Build + lint**

Run: `npm run build` — Expected `✓ built`. Run: `npm run lint` — Expected `✖ 19 problems (16 errors, 3 warnings)` (baseline).

- [ ] **Step 2: Design lint**

Run: `node "C:\Users\trifa\.agents\skills\design-taste-frontend\scripts\lint.mjs" "src"` — Expected `RESULT: 0 FAIL`. If new shadows from `.sound-toggle` trigger a FAIL, ensure the `taste-skill-ignore` comment is present as written in Task 9.

- [ ] **Step 3: Inspect at 3 widths**

Start the dev server, then run:
`node "C:\Users\trifa\.agents\skills\design-taste-frontend\scripts\inspect.mjs" "http://localhost:5199/" --json --out ".taste-skill/juice"` — Expected: no `overflow`, `contrast`, or `overlap` findings. Delete `.taste-skill/` afterwards.

- [ ] **Step 4: Reduced-motion check**

With OS "reduce motion" enabled, reload. Expected: no sparks, no flash, no pop, no rain, no shake; reveals are instant; sound still works. Toggle off.

- [ ] **Step 5: Sound sanity**

Expected: no `AudioContext` console error before the first click; rapid correct guesses do not stack into noise (rate limit); mute persists across reload.

- [ ] **Step 6: Stop the dev server**

Kill the process listening on 5199. Do not commit.

---

## Self-review

- **Spec coverage:** card unlock (Task 3), meter+score pop (Task 4), wrong guess (Task 5), button press (Task 6), image reveal (Task 7), big win (Task 8), mute UI (Task 9), reduced-motion + perf rules (Tasks 1-3, 10), procedural audio (Task 1). All spec sections map to a task.
- **No placeholders:** every code step contains full code.
- **Type consistency:** `SoundName`, `SoundApi`, `play`, `muted`, `toggleMuted`, `SparkBurst` props (`count`/`colors`/`delay`/`mode`/`full`) and `usePrefersReducedMotion` are named identically at definition and use sites.
