# 8-bit Arcade Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle MOSAWIKI into a cohesive 8-bit arcade cabinet look using only `App.css`/`index.css`, self-hosted pixel fonts and the project's existing `framer-motion`.

**Architecture:** All visuals live in two CSS files driven by design tokens. JSX changes are limited to copy/voice, a segmented progress meter, a tile reveal flip, a miss shake and a confetti burst. No new dependencies, no new pages.

**Tech Stack:** React 19, Vite, TypeScript, framer-motion (existing), plain CSS.

> **No test framework exists in this project** (`AGENTS.md`: "No test framework or test scripts defined"). The verification loop for every task is therefore `npm run build` + `npm run lint` (+ `inspect.mjs` for visual tasks), not unit tests. Commit steps are listed but **only run them if the user asks** — this repo is not committed to without explicit instruction.

Spec: `docs/superpowers/specs/2026-10-17-arcade-theme-design.md`

---

### Task 1: Pixel fonts + base document

**Files:**
- Create: `public/fonts/press-start-2p-latin.woff2`, `public/fonts/vt323-latin.woff2`
- Delete: `public/fonts/outfit-latin.woff2`, `public/fonts/jetbrains-mono-latin.woff2`
- Modify: `src/index.css`

- [ ] **Step 1: Download both woff2 files**

```powershell
curl.exe -s -o "public/fonts/press-start-2p-latin.woff2" "https://fonts.gstatic.com/s/pressstart2p/v16/e3t4euO8T-267oIAQAu6jDQyK3nVivM.woff2"
curl.exe -s -o "public/fonts/vt323-latin.woff2" "https://fonts.gstatic.com/s/vt323/v18/pxiKyp0ihIEF2isfFJU.woff2"
```

- [ ] **Step 2: Remove the retired fonts**

```powershell
Remove-Item -LiteralPath "public/fonts/outfit-latin.woff2","public/fonts/jetbrains-mono-latin.woff2"
```

- [ ] **Step 3: Rewrite `src/index.css`**

```css
@font-face {
  font-family: 'Press Start 2P';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('/fonts/press-start-2p-latin.woff2') format('woff2');
}

@font-face {
  font-family: 'VT323';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('/fonts/vt323-latin.woff2') format('woff2');
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: 'VT323', monospace;
  font-size: 20px;
  background: var(--bg-0, #08080f);
  color: var(--ink, #eef0ff);
  -webkit-font-smoothing: none;
  -moz-osx-font-smoothing: grayscale;
}

#root {
  min-height: 100dvh;
}

/* Subtle static CRT scanlines. Decorative only. */
body::after {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
  background: repeating-linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.035) 0 1px,
    transparent 1px 3px
  );
}

::selection {
  background: #2ea8ff;
  color: #04121f;
}
```

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: `✓ built` with no TS errors.

---

### Task 2: Design tokens + base layout

**Files:**
- Modify: `src/App.css:1-40` (the `:root` and `body`/base block)

- [ ] **Step 1: Replace the top of `src/App.css` with the arcade token set**

```css
:root {
  /* cabinet */
  --bg-0: #08080f;
  --bg-1: #101024;
  --bg-2: #1a1a38;
  --ink: #eef0ff;
  --ink-dim: #9aa0c0;

  /* arcade states */
  --primary: #2ea8ff;
  --primary-ink: #04121f;
  --found: #3ddc84;
  --missed: #ff6b3d;
  --gold: #ffd23f;
  --link: #6cc7ff;

  /* pixel bevel (sharp, never blurred) */
  --bevel-up: inset 0 4px 0 rgba(255, 255, 255, 0.22), inset 0 -4px 0 rgba(0, 0, 0, 0.5);
  --bevel-down: inset 0 4px 0 rgba(0, 0, 0, 0.5), inset 0 -4px 0 rgba(255, 255, 255, 0.12);
  --drop: 6px 6px 0 #000;

  --font-display: 'Press Start 2P', monospace;
  --font-text: 'VT323', monospace;
}

body {
  font-family: var(--font-text);
  background: var(--bg-0);
  color: var(--ink);
  min-height: 100dvh;
  overflow-x: hidden;
}
```

- [ ] **Step 2: Recolour the rest of the base rules** — replace every old variable reference in `App.css`: `--bg-primary → --bg-0`, `--bg-secondary → --bg-1`, `--bg-tertiary → --bg-2`, `--text-primary → --ink`, `--text-secondary → --ink-dim`, `--text-muted → --ink-dim`, `--accent → --primary`, `--accent-hover → --primary`, `--accent-text → --link`, `--success → --found`, `--error → --missed`. Remove `--surface`, `--radius`, `--radius-lg`.

- [ ] **Step 3: Verify build + lint**

Run: `npm run build ; npm run lint`
Expected: build passes; lint shows the same 16 pre-existing errors.

---

### Task 3: Cabinet chrome + Header

**Files:**
- Modify: `src/App.css` (`.header`, `.logo`, `.countdown*`, `.stats-bar`, `.stat*`)
- Modify: `src/components/Header.tsx`

- [ ] **Step 1: Style the header/scoreboard**

```css
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  padding: 1rem 2rem;
  background: var(--bg-1);
  box-shadow: 0 6px 0 #000; /* hard cabinet bezel, taste-skill-ignore */
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  font-family: var(--font-display);
  font-size: 1rem;
  letter-spacing: 0.06em;
  color: var(--ink);
  text-shadow: 3px 3px 0 #000; /* taste-skill-ignore: 8-bit pixel shadow */
}

.logo::after {
  content: '_';
  color: var(--primary);
  animation: blink 1s steps(1) infinite;
}

@keyframes blink { 50% { opacity: 0; } }

.stat-label {
  font-family: var(--font-display);
  font-size: 0.6rem;
  color: var(--ink-dim);
}

.stat-value {
  font-family: var(--font-text);
  font-size: 1.4rem;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.countdown-time { font-family: var(--font-text); font-size: 1.4rem; color: var(--ink); }
.countdown-urgent .countdown-time { color: var(--missed); animation: blink 0.8s steps(1) infinite; }
```

- [ ] **Step 2: Update `Header.tsx` labels** — change the four `.stat-label` texts to `score`, `time`, `word guesses`, `title guesses` mapped as: `time` (elapsed), `score` (`revealedWords`), `guesses` (`wordGuessesLeft`), `titles` (`titleGuessesLeft`). Keep sentence case (CSS uppercases via `font-family`, not `text-transform`).

- [ ] **Step 3: Verify** — `npm run build` passes.

---

### Task 4: Playfield tiles + reveal flip

**Files:**
- Modify: `src/App.css` (`.mosaic-block*`, `.block-text`, `.clue-*`, `.image-*`, `.reveal-hint`)
- Modify: `src/components/MosaicGrid.tsx`

- [ ] **Step 1: Style tiles** — square corners (`border-radius: 0`), raised revealed / sunken locked:

```css
.mosaic-grid { gap: 1rem; }

.mosaic-block {
  position: relative;
  border-radius: 0;
  background: var(--bg-2);
  box-shadow: var(--bevel-up), var(--drop); /* taste-skill-ignore */
  min-height: 200px;
  transition: transform 0.1s steps(2);
}

.mosaic-block.locked,
.mosaic-block.image-placeholder {
  background: var(--bg-1);
  box-shadow: var(--bevel-down);
}

.block-text {
  font-family: var(--font-text);
  font-size: 1.1rem;
  line-height: 1.35;
  color: var(--ink-dim);
}

.block-text .revealed-word {
  color: var(--found);
  background: rgba(61, 220, 132, 0.16);
  font-weight: 700;
}
```

- [ ] **Step 2: Add the flip animation to revealed tiles** in `MosaicGrid.tsx` — wrap the revealed `.block-content` in `motion.div` with:

```tsx
initial={{ rotateX: -90, opacity: 0 }}
animate={{ rotateX: 0, opacity: 1 }}
transition={{ duration: 0.28, ease: 'easeOut' }}
style={{ transformPerspective: 600 }}
```

- [ ] **Step 3: Verify** — `npm run build` passes.

---

### Task 5: Guess controls + miss shake

**Files:**
- Modify: `src/App.css` (`.mode-toggle`, `.mode-btn`, `.guess-form`, `.guess-input`, `.submit-btn`, `.result-message`, `.history-word`)
- Modify: `src/components/GuessInput.tsx`

- [ ] **Step 1: Style controls**

```css
.mode-toggle { background: var(--bg-0); padding: 0.35rem; gap: 0.35rem; border-radius: 0; }
.mode-btn {
  font-family: var(--font-display);
  font-size: 0.65rem;
  border-radius: 0;
  background: var(--bg-2);
  color: var(--ink-dim);
  box-shadow: var(--bevel-up);
}
.mode-btn.active { background: var(--primary); color: var(--primary-ink); box-shadow: var(--bevel-up); }
.mode-btn:active { box-shadow: var(--bevel-down); transform: translate(2px, 2px); }

.guess-input {
  font-family: var(--font-text);
  font-size: 1.35rem;
  background: var(--bg-0);
  color: var(--ink);
  border-radius: 0;
  box-shadow: var(--bevel-down);
}
.guess-input::placeholder { color: var(--ink-dim); }

.submit-btn { border-radius: 0; background: var(--primary); color: var(--primary-ink); box-shadow: var(--bevel-up), var(--drop); }
.submit-btn:active { box-shadow: var(--bevel-down); transform: translate(2px, 2px); }

.result-message.found { background: rgba(61, 220, 132, 0.16); color: var(--found); }
.result-message.not-found { background: rgba(255, 107, 61, 0.16); color: var(--missed); }
.history-word.found { background: rgba(61, 220, 132, 0.16); color: var(--found); }
.history-word.not-found { background: rgba(255, 107, 61, 0.16); color: var(--missed); }
.history-word.is-title { background: rgba(46, 168, 255, 0.16); color: var(--link); }
```

- [ ] **Step 2: Add miss shake** in `GuessInput.tsx` — wrap `.guess-form` in a `motion.div` that animates `x: [0, -6, 6, -4, 4, 0]` when a `not-found` result arrives (key the animation on the last guessed word so it re-runs).

- [ ] **Step 3: Copy** — button label `GUESS`, placeholder `TYPE A WORD`. Keep sentence-case in source; rely on the display font for the arcade look.

- [ ] **Step 4: Verify** — `npm run build` passes.

---

### Task 6: Segmented progress meter + feedback copy

**Files:**
- Modify: `src/App.tsx` (the `.blocks-progress` block, ~lines 221-235)
- Modify: `src/App.css` (`.blocks-progress`, `.progress-bar`, `.progress-fill`)

- [ ] **Step 1: Replace the smooth bar with 8 discrete cells** in `App.tsx`

```tsx
<div className="blocks-progress">
  <div className="meter" role="img" aria-label={`${visibleBlockCount} of ${maxVisibleBlocks} blocks revealed`}>
    {Array.from({ length: maxVisibleBlocks }).map((_, i) => (
      <span key={i} className={`meter-cell${i < visibleBlockCount ? ' on' : ''}`} />
    ))}
  </div>
  <span className="progress-text">
    {isComplete
      ? 'TITLE GUESSED!'
      : visibleBlockCount >= maxVisibleBlocks
        ? 'ALL TILES REVEALED - GUESS THE TITLE'
        : `${visibleBlockCount}/${maxVisibleBlocks} TILES - GUESS WORDS TO REVEAL MORE`}
  </span>
</div>
```

- [ ] **Step 2: Style the meter**

```css
.meter { display: flex; gap: 6px; flex: 1; }
.meter-cell {
  flex: 1;
  height: 18px;
  background: var(--bg-0);
  box-shadow: var(--bevel-down);
}
.meter-cell.on { background: var(--primary); box-shadow: var(--bevel-up); }
```

- [ ] **Step 3: Verify** — `npm run build` passes; progress meter shows 8 cells at 1440px.

---

### Task 7: Win / Game-Over / How-To modals

**Files:**
- Modify: `src/App.css` (`.modal-overlay`, `.victory-modal`, `.how-to-play-modal`, `.stat-card`, `.share-btn`, `.close-btn`, `.trophy-*`, `.step-*`)
- Modify: `src/components/VictoryModal.tsx`, `src/components/GiveUpModal.tsx`, `src/components/HowToPlayModal.tsx`

- [ ] **Step 1: Style modals** — square corners, cabinet bezel, gold win title:

```css
.victory-modal, .how-to-play-modal {
  border-radius: 0;
  background: var(--bg-1);
  box-shadow: var(--bevel-up), 10px 10px 0 #000; /* taste-skill-ignore: dialog + 8-bit */
}
.victory-title { font-family: var(--font-display); font-size: 1.5rem; color: var(--gold); text-shadow: 4px 4px 0 #000; }
.stat-card { border-radius: 0; background: var(--bg-0); box-shadow: var(--bevel-down); }
.stat-number { font-family: var(--font-text); font-size: 1.8rem; color: var(--ink); }
.share-btn { border-radius: 0; background: var(--primary); color: var(--primary-ink); box-shadow: var(--bevel-up), var(--drop); }
.close-btn { border-radius: 0; background: var(--bg-2); color: var(--ink-dim); box-shadow: var(--bevel-up); }
```

- [ ] **Step 2: Copy** — victory title `YOU WIN!`, subtitle `TITLE REVEALED`; give-up title `GAME OVER`; share label `SHARE SCORE`; close label `GOT IT`; how-to footer stays.

- [ ] **Step 3: Confetti burst on win** — add a small inline particle burst inside `VictoryModal.tsx` (no library):

```tsx
const CONFETTI = Array.from({ length: 18 });
// inside the modal, after the overlay:
<div className="confetti" aria-hidden="true">
  {CONFETTI.map((_, i) => (
    <motion.span
      key={i}
      initial={{ x: '50%', y: '40%', opacity: 1 }}
      animate={{ x: `${(i % 2 ? 1 : -1) * (20 + i * 4)}%`, y: `${-(40 + (i % 5) * 18)}%`, opacity: 0 }}
      transition={{ duration: 0.9 + (i % 3) * 0.15, ease: 'easeOut' }}
      style={{ background: [ 'var(--gold)', 'var(--primary)', 'var(--found)', 'var(--missed)' ][i % 4] }}
    />
  ))}
</div>
```

```css
.confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.confetti span { position: absolute; width: 8px; height: 8px; }
```

- [ ] **Step 4: Verify** — `npm run build` passes.

---

### Task 8: Loading / error / footer / legal

**Files:**
- Modify: `src/App.css` (`.loading-state`, `.error-state`, `.spinner`, `.retry-btn`, `.footer`, `.privacy-*`, `.back-link`)
- Modify: `src/App.tsx` (loading/error copy), `src/pages/{Privacy,Terms,Cookies}.tsx` (headings already exist)

- [ ] **Step 1: Copy** — loading text `LOADING`, error button `RETRY`, footer unchanged links.

- [ ] **Step 2: Style legal/type** — `.privacy-title { font-family: var(--font-display); font-size: 1.4rem; color: var(--ink); }`, `.privacy-text { font-family: var(--font-text); font-size: 1.25rem; line-height: 1.4; color: var(--ink-dim); }`, keep `max-width: 62ch`.

- [ ] **Step 3: Verify** — `npm run build` passes.

---

### Task 9: Favicon

**Files:**
- Modify: `public/favicon.svg`

- [ ] **Step 1: Pixel-art mosaic favicon** — 4 square cells, arcade colors (primary / gold / found / missed), `shape-rendering="crispEdges"`, no rounded corners.

- [ ] **Step 2: Verify** — visually correct in `dist/`.

---

### Task 10: Full verification

- [ ] **Step 1:** `npm run build` → passes.
- [ ] **Step 2:** `npm run lint` → no new errors beyond the pre-existing 16.
- [ ] **Step 3:** `node "C:\Users\trifa\.agents\skills\design-taste-frontend\scripts\lint.mjs" "src"` → no *unannotated* FAILs.
- [ ] **Step 4:** Start dev server and run `inspect.mjs` at 1440/768/390; eyeball screenshots for text overflow and tile layout.
- [ ] **Step 5:** Manual: keyboard focus ring visible on every control; reduced-motion (no flip/shake/confetti/blink); contrast of `--link`, `--found`, `--missed`, `--gold` text on dark.

---

## Self-Review

- **Spec coverage:** fonts (T1), palette/tokens (T2), bevel chrome (T3-7), scanlines (T1), header/scoreboard (T3), tiles+flip (T4), controls+shake (T5), segmented meter (T6), modals+confetti+voice (T7), loading/legal (T8), favicon (T9), verification (T10). All spec sections covered.
- **Placeholder scan:** none — every task names files and shows code or exact copy.
- **Type consistency:** CSS variable names (`--bg-0/1/2`, `--ink`, `--ink-dim`, `--primary`, `--primary-ink`, `--found`, `--missed`, `--gold`, `--link`, `--bevel-up/down`, `--drop`, `--font-display`, `--font-text`) are defined in T2 and used consistently afterwards. `.meter`/`.meter-cell` defined in T6 CSS and used in T6 markup.
- **Note:** commit steps intentionally omitted — the repo is only committed to on explicit request.
