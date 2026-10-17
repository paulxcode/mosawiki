# Juice & Arcade Sound — Design

**Date:** 2026-10-17
**Project:** MOSAWIKI (`dle/mosaic`)
**Status:** Approved (sections 1–2 reviewed with user)

## Context

MOSAWIKI just received an 8-bit arcade-cabinet theme (see
`2026-10-17-arcade-theme-design.md`). It looks right, but interactions still feel
flat: a correct guess flips the revealed tiles with no fanfare, the controls give
little tactile feedback, and the win is a single modal confetti burst. This design
adds **juice** — immediate, satisfying feedback on every meaningful interaction —
plus **procedural arcade audio**.

## Goals

- Every meaningful interaction gives immediate, satisfying feedback.
- **Newly unlocked cards are the centerpiece**: a white flash, an overshoot pop and
  a pixel spark burst, staggered across the grid so the burst travels.
- Procedural arcade sound (no asset files), **on by default**, with a persisted mute
  toggle.
- Never break accessibility: fully reduced-motion safe, audio user-mutable, no layout
  shift, no nauseating motion.

## Non-goals

- No ambient / idle animation (explicitly deferred).
- No new dependencies — reuse the existing `framer-motion`.
- No canvas particle engine (revisit only if we ever need hundreds of particles).
- No background music; short SFX only.
- No changes to game logic, scoring rules, or copy semantics.

## Core model

Three small pieces, shared by every effect.

### 1. `SparkBurst` component — `src/components/SparkBurst.tsx`

- Props: `count` (default 12, hard cap 12 for in-card/meter/button use), `colors`,
  `stagger`.
- Renders `count` tiny `motion.span` sparks radiating from an anchor point using
  **px** transforms (percentage transforms resolve against the 8px span and collapse —
  see the earlier confetti fix).
- Uses `transform` and `opacity` only; `pointer-events: none`; `aria-hidden="true"`.
- Parent mounts it for ~1s (keyed by a trigger counter) and lets it unmount; no timers
  left behind.

### 2. `useSound` hook — `src/hooks/useSound.ts`

- Procedural **Web Audio** (`OscillatorNode` + `GainNode` envelope). No asset files.
- Methods: `unlock`, `correct`, `wrong`, `pop`, `click`, `win`.
- Lazily creates / resumes the `AudioContext` **on the first user gesture** (browser
  autoplay rule); never constructs it at module load.
- `muted` state persisted in `localStorage` (key `mosaic.sound`); **default off = sound
  on**.
- Rate-limited: minimum interval (~80 ms) between the same SFX so rapid guesses do not
  stack into noise.
- Exposes `muted`, `toggleMuted` (and/or `setMuted`).

### 3. `usePrefersReducedMotion` hook — `src/hooks/usePrefersReducedMotion.ts`

- Wraps `matchMedia('(prefers-reduced-motion: reduce)')` with a change listener.
- Gates **all** spark / flash / shake / pop spawns. Sound is a separate, user-mutable
  concern and is not gated by this.

## Effects

### 1. Card unlock (centerpiece)

When a card becomes newly revealed:

- **Flash**: a white overlay inside the card, `opacity 0.9 → 0` over ~140 ms, then the
  card settles into its clue colour.
- **Pop**: the existing rotateX flip stays; scale overshoots `0.8 → 1.06 → 1` (spring).
- **Sparks**: a 12-particle `SparkBurst` anchored to the card, tinted with that clue's
  colour.
- **Stagger**: only newly-revealed cards play, one-by-one at `order × 60 ms`, so the
  burst travels across the grid.
- **Sound**: one `correct` chime per guess (not per card — avoids rapid-fire noise).

### 2. Meter + score pop

- The meter cells that light up pop in (`0 → 1.2 → 1`) with a green `--found` flash,
  staggered across the cells that lit.
- When the score value changes, `.stat-value` scales `1 → 1.25 → 1` once.
- Visual only; the `correct` chime already covers the audio for the guess.

### 3. Wrong guess

- Harden the current shake (larger amplitude).
- A `--missed` red flash on the guess input border/background for ~250 ms.
- A `wrong` buzzer.

### 4. Button press feel

- Every actionable button presses *into* the cabinet: on `:active` it drops 3 px and
  collapses its offset shadow, springing back on release (CSS `:active` + transition).
- `click` blip on primary buttons (submit, mode toggle, modal buttons, give up).

### 5. Image-clue reveal

- Distinct from the text flip: the photo wipes in with a scan-in — starts
  desaturated/bright, a scanline sweep passes over it, then it settles crisp — plus a
  small burst.
- `unlock` blip.

### 6. Big win

- A full-screen spark / confetti **rain layer** (up to 60 particles) around the win
  modal, plus the banner popping in.
- **No full-screen shake** (nausea risk).
- `win` fanfare (short ascending arpeggio).

## Mute control

A small speaker toggle button in the header next to the stats. Toggles `muted`
(persisted). Label reads `SOUND ON` / `SOUND OFF` for accessibility.

## Reduced-motion & performance rules (non-negotiable)

- Under reduced motion: **no** sparks, flashes, shakes, or pops — reveals are instant.
  The CSS `@media (prefers-reduced-motion: reduce)` block also hides `.spark` layers as
  a belt-and-braces measure (mirrors the confetti decision).
- Every effect uses `transform` / `opacity` only; `pointer-events: none`;
  `aria-hidden="true"`.
- Particle budget: **12** for card/meter/button bursts, **≤ 60** for the win layer.
- Reveal bursts fire only for **newly revealed** cards, driven by a per-card reveal
  token — never by a plain re-render (so nothing replays on unrelated updates).

## Files

**New**

- `src/components/SparkBurst.tsx`
- `src/hooks/useSound.ts`
- `src/hooks/usePrefersReducedMotion.ts`

**Changed**

- `src/components/MosaicGrid.tsx` — card flash/pop/spark + stagger + image scan-in
- `src/App.tsx` — meter cell pop, score pop, win layer, wrong-guess flash wiring
- `src/components/Header.tsx` — mute toggle
- `src/components/GuessInput.tsx` — wrong-guess flash, button press feel
- `src/components/VictoryModal.tsx` — win rain layer on top of existing confetti
- `src/components/GiveUpModal.tsx`, `src/components/HowToPlayModal.tsx` — button press feel
- `src/App.css` — flash / pop / press-down / scan-in keyframes and `:active` styles
- `src/index.css` — `.spark` layer base + reduced-motion hide (if not covered in App.css)

## Verification

- `npm run build` (expect success).
- `npm run lint` (expect the unchanged baseline: 16 errors / 3 warnings).
- Design `lint.mjs` → 0 FAIL (annotate intended 8-bit shadows as before).
- `inspect.mjs` at 1440 / 768 / 390 → no new contrast / overflow / overlap.
- Manual: reduced-motion kills all motion incl. sparks; mute toggles and persists across
  reload; no `AudioContext` errors before a user gesture; rapid guesses don't stack
  sound.

## Risks

- **Sound stacking** on rapid correct guesses → per-SFX rate limit (~80 ms).
- **Particle perf** on low-end mobile → strict caps + transform/opacity only.
- **AudioContext autoplay** → construct/resume on first gesture only.
- **Burst replay** on re-render → drive bursts off reveal tokens, not render passes.
