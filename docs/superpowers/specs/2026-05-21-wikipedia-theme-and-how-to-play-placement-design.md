# Mosaic Wiki Game: Wikipedia Theme & How to Play Placement

## Overview
Two UI changes: move the "How to Play" button from the header navbar to sit next to the category label, and replace the purple/indigo color scheme with a Wikipedia-inspired blue theme.

## Layout: How to Play Button

**Current:** A `?` icon button (`.help-btn`) inside the `Header` component, rendered as the last child of the header.

**Change:** Remove the `.help-btn` from `Header.tsx` entirely. Add a small inline `[?] How to Play` link/button inside `App.tsx` directly after the category `<span>` in `.category-label`. The category line will read:

```
Today's hint: Geography  [? How to Play]
```

Styled as a small blue link — no icon, just text, matching Wikipedia's link appearance.

## Theme: Wikipedia Blue

Replace all purple/indigo CSS custom properties and inline color values with Wikipedia-style blue (`#3366CC` primary, `#447FF5` hover). Strip glow/neon effects.

### CSS Variable Changes

| Variable | Old Value | New Value |
|---|---|---|
| `--accent` | `#6366f1` | `#3366CC` |
| `--accent-hover` | `#818cf8` | `#447FF5` |
| `--glow` | `rgba(99, 102, 241, 0.3)` | `rgba(51, 102, 204, 0.2)` (reduced opacity) |

### Effects to Remove/Reduce
- `.logo` gradient: remove gradient, use solid `--accent` color
- `.logo:hover` `drop-shadow`: remove
- `.category-label` `text-shadow: 0 0 20px rgba(99, 102, 241, 0.3)`: remove glow
- `.category-label span` `text-shadow: 0 0 10px rgba(99, 102, 241, 0.5)`: remove glow
- `.header:hover` `box-shadow: 0 8px 24px rgba(99, 102, 241, 0.16)`: remove
- `.countdown:hover` `box-shadow: 0 8px 22px rgba(99, 102, 241, 0.2)`: remove
- `.clue-block .block-content` radial gradient: replace purple with blue
- All `--glow` box-shadows: replace with subtle blue or remove
- `.game-complete-title` gradient: use solid `--accent` instead
- `.how-to-play-title` gradient: use solid `--accent` instead
- `.privacy-title` gradient: use solid `--accent` instead
- `.progress-fill` gradient: use solid `--accent` instead
- `::selection` background: update to `rgba(51, 102, 204, 0.3)`
- `.mosaic-block:not(.locked):not(.image-placeholder):hover` box-shadow: replace purple with blue
- `.stat-card:hover` box-shadow: replace purple with blue
- `@keyframes pulse-glow`: reduce intensity, use blue
- `.clue-timeline .block-text`: adjust from `#d9e1ff` to more neutral blue tint
- `.countdown svg` color: change from `var(--accent)` to `var(--text-muted)` or remove accent color

### Files to Modify
1. `src/App.css` — all CSS variable changes and style updates
2. `src/components/Header.tsx` — remove the help button
3. `src/App.tsx` — add How to Play link next to category label
4. `src/index.css` — update `::selection` color

## Scope
No logic changes. No new components. Pure CSS + minimal JSX rearrangement.
