# Wikipedia Theme & How to Play Placement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the How to Play button from the header to sit next to the category label, and replace the purple/indigo color scheme with Wikipedia-inspired blue.

**Architecture:** Pure CSS variable changes + minimal JSX rearrangement. No logic changes, no new components.

**Tech Stack:** React 19, Vite, TypeScript, plain CSS

---

### Task 1: Move How to Play Button Next to Category Label

**Files:**
- Modify: `src/components/Header.tsx` — remove the `.help-btn` button
- Modify: `src/App.tsx` — add How to Play link next to the category `<span>`

- [ ] **Step 1: Remove help button from Header.tsx**

Remove the help button (lines 59-61) and the `HelpCircle` import:

```tsx
// Remove `HelpCircle` from the import line:
import { Clock, Eye, Keyboard } from 'lucide-react';

// Remove the entire help button block:
-        <button className="help-btn" onClick={onHowToPlay} title="How to Play">
-          <HelpCircle size={20} />
-        </button>
```

- [ ] **Step 2: Add How to Play link in App.tsx next to category label**

Find the category label in App.tsx (line 201):
```tsx
<p className="category-label">Today&apos;s hint: <span>{article.category}</span></p>
```

Change to:
```tsx
<p className="category-label">Today&apos;s hint: <span>{article.category}</span> <button className="how-to-play-link" onClick={() => setShowHowToPlay(true)}>[?] How to Play</button></p>
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

---

### Task 2: Update Theme Colors in App.css

**Files:**
- Modify: `src/App.css`

- [ ] **Step 1: Update CSS custom properties**

Change the root variables:
```css
--accent: #3366CC;
--accent-hover: #447FF5;
--glow: rgba(51, 102, 204, 0.2);
```

Replace the gradient rule in `.logo`:
```css
/* Old: background: linear-gradient(135deg, var(--accent), #a855f7); */
/* New: */
background: var(--accent);
```

Remove `filter: drop-shadow(0 0 14px rgba(129, 140, 248, 0.45));` from `.logo:hover`.

- [ ] **Step 2: Remove header glow**

In `.header:hover`, remove the box-shadow:
```css
/* Remove: box-shadow: 0 8px 24px rgba(99, 102, 241, 0.16); */
```

- [ ] **Step 3: Remove countdown glow**

In `.countdown:hover`, remove the box-shadow:
```css
/* Remove: box-shadow: 0 8px 22px rgba(99, 102, 241, 0.2); */
```

- [ ] **Step 4: Remove category label text glow**

In `.category-label`, remove: `text-shadow: 0 0 20px rgba(99, 102, 241, 0.3);`

In `.category-label span`, remove: `text-shadow: 0 0 10px rgba(99, 102, 241, 0.5);`

- [ ] **Step 5: Update game-complete-title gradient**

Replace gradient with solid color:
```css
.game-complete-title {
  /* Remove: background: linear-gradient(135deg, var(--accent), #a855f7);
     -webkit-background-clip: text;
     -webkit-text-fill-color: transparent;
     background-clip: text; */
  color: var(--accent);
}
```

Also remove the `pulse-glow` animation and its `@keyframes` block.

- [ ] **Step 6: Update mosaic block hover**

Replace purple box-shadows with blue:
```css
.mosaic-block:not(.locked):not(.image-placeholder):hover {
  box-shadow: 0 8px 30px rgba(51, 102, 204, 0.2), 0 0 0 1px var(--accent);
}
```

- [ ] **Step 7: Update clue block backgrounds**

Replace the purple radial gradient with blue:
```css
.clue-block .block-content {
  background:
    radial-gradient(circle at 18% 22%, rgba(51, 102, 204, 0.18), transparent 48%),
    linear-gradient(165deg, #1b1b2c, #141423 72%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.03),
    0 10px 28px rgba(51, 102, 204, 0.18);
}
```

- [ ] **Step 8: Update progress bar gradient**

Replace gradient with solid accent:
```css
.progress-fill {
  background: var(--accent);
}
```

- [ ] **Step 9: Update how-to-play-title and privacy-title gradients**

Replace gradients with solid color for both:
```css
.how-to-play-title {
  color: var(--accent);
}

.privacy-title {
  color: var(--accent);
}
```

- [ ] **Step 10: Update stat-card hover**

Replace purple box-shadow with blue:
```css
.stat-card:hover {
  box-shadow: 0 10px 24px rgba(51, 102, 204, 0.18);
}
```

- [ ] **Step 11: Add how-to-play-link styles**

Add a new CSS class for the inline button next to the category:
```css
.how-to-play-link {
  background: none;
  border: none;
  color: var(--accent);
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 600;
  margin-left: 0.75rem;
  padding: 0.15rem 0.4rem;
  border-radius: 4px;
  transition: all 0.2s ease;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.how-to-play-link:hover {
  color: var(--accent-hover);
  background: rgba(51, 102, 204, 0.1);
}
```

- [ ] **Step 12: Verify build**

```bash
npm run build
```

---

### Task 3: Update index.css Selection Color

**Files:**
- Modify: `src/index.css`

- [ ] **Step 1: Change selection color**

```css
::selection {
  background: rgba(51, 102, 204, 0.3);
  color: #fff;
}
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

---

### Task 4: Final Verification

- [ ] **Step 1: Run lint and full build**

```bash
npm run lint
npm run build
```
