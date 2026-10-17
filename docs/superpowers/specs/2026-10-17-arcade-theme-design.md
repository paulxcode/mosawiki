# MOSAWIKI — 8-bit Arcade Theme (Design Spec)

Date: 2026-10-17
Status: Approved

## Goal

Give the MOSAWIKI game a deliberate **8-bit arcade cabinet** personality. The current
UI is clean and flat but anonymous; this spec adds identity without regressing the
accessibility, contrast and anti-slop work already completed.

## Decisions (approved)

- Direction: 8-bit arcade cabinet.
- Depth: full cohesive theme. No sound. Subtle static scanline overlay.
- Palette: dark cabinet base + arcade state colors.
- Voice: playful arcade copy everywhere.
- Build approach: CSS theme in `App.css` + the `framer-motion` already in the project.
  **No new dependencies.**

## Section 3 — Motion, accessibility, files, verification

### Motion (framer-motion + CSS keyframes)

- **Tile reveal:** 3D flip (`rotateX 0 -> 90 -> 0`, content swapped at the midpoint).
- **Found word:** tile pop (scale overshoot) + green ticker `+1 <WORD>`.
- **Missed word:** horizontal shake on the input row + orange `MISS`.
- **Win:** small confetti burst (a handful of `motion.div` particles, no library) +
  gold `YOU WIN!`.
- **Buttons:** press-down handled in CSS (`:active`), optionally `whileTap` in motion.
- All motion gated by the existing `<MotionConfig reducedMotion="user">` and the
  `prefers-reduced-motion` CSS block. Confetti and flip have a no-motion fallback
  (instant reveal / no burst).

### Accessibility (must not regress)

- Keep skip link, global `:focus-visible` (restyled to a pixel outline), aria labels,
  `aria-hidden` on decorative scanlines (`pointer-events:none`).
- State feedback is **not color-only**: found shows `+1`, miss shows `MISS`, plus glyphs.
- Contrast targets (text on its background): ink `#eef0ff`, dim `#9aa0c0`,
  link `#6cc7ff`, found `#3ddc84`, missed `#ff6b3d`, gold `#ffd23f` all >= 4.5:1 on the
  dark base. Primary button uses near-black text `#04121f` on `#2ea8ff` (>= 4.5:1).
- Pixel fonts need larger sizes than a sans; enforce a floor (body >= 16px, labels >= 14px).

### Type assets

- Self-host OFL woff2 in `public/fonts/`: **Press Start 2P** (display) and **VT323** (text/data).
- Remove `outfit-latin.woff2` and `jetbrains-mono-latin.woff2`.
- Legal pages: title in Press Start 2P, body in VT323 at a readable size.

### Files touched

- `src/index.css` — `@font-face` for both pixel fonts, body base, scanline overlay.
- `src/App.css` — variables, bevel/chrome system, component restyle, keyframes, responsive.
- `src/components/Header.tsx` — scoreboard labels + blinking cursor; copy.
- `src/components/Countdown.tsx` — `NEW PUZZLE IN`, urgent blink.
- `src/components/MosaicGrid.tsx` — beveled/sunken tiles, flip-on-reveal, copy.
- `src/components/GuessInput.tsx` — arcade toggle, sunken input, `GUESS` button, shake, copy.
- `src/components/VictoryModal.tsx` — arcade win screen + confetti + scoreboard.
- `src/components/GiveUpModal.tsx` — `GAME OVER` treatment.
- `src/components/HowToPlayModal.tsx` — numbered arcade steps (already an `<ol>`).
- `src/components/Footer.tsx`, `src/pages/{Privacy,Terms,Cookies}.tsx` — arcade links/type.
- `src/App.tsx` — loading/error copy, instruction copy, segmented progress meter.
- `public/favicon.svg` — optional pixel-art mosaic variant.

### Design-lint exceptions (documented, user-chosen direction)

Hard offset/pixel bevel shadows are intrinsic to the 8-bit style and will be annotated
with `taste-skill-ignore` in source. They are sharp-edged, never soft glows.

### Verification

1. `npm run build` (`tsc -b && vite build`) passes.
2. `npm run lint` (ESLint) shows no new errors beyond the pre-existing 16.
3. `design-taste-frontend` `lint.mjs`: no *unannotated* FAILs.
4. `inspect.mjs` + screenshots at 1440/768/390; eyeball.
5. Manual checks: keyboard focus, reduced-motion, contrast of new colors, mobile wrap.

## Out of scope

- Sound effects. Heavy CRT distortion. New games/features. Backend changes.
