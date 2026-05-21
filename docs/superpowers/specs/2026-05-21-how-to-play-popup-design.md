# How to Play Popup — Design Spec

## Overview
Add a "How to Play" popup (modal) to the mosaic wiki game, triggered by a "?" icon button in the header. The modal explains the game rules step-by-step for new players.

## Placement
- A `HelpCircle` icon button in the header, placed to the right of the stats bar
- Consistent with header element styling (hover effects, transitions)

## Modal
- Reuses the existing `modal-overlay` CSS class and framer-motion `AnimatePresence` pattern (same as `VictoryModal`/`GiveUpModal`)
- Centered dialog with dark backdrop, close on backdrop click
- **Title:** "How to Play"
- **Steps** (icon + text):
  1. **Guess Words** — Type words you think are in the article
  2. **Reveal Blocks** — Each guess reveals a hidden text block
  3. **Unlock Image** — Reveal all 8 text blocks to unlock the image clue
  4. **Guess Title** — Use the clues to guess the Wikipedia article title
  5. **Win** — Correct title reveals everything
- **"Got it!" button** at the bottom to close
- Close on `Escape` key press

## Implementation
- New component: `src/components/HowToPlayModal.tsx`
- Modify `src/components/Header.tsx` to add the "?" button + modal state
- No new CSS needed — reuse `.modal-overlay`, `.victory-modal` styles, and add minimal custom styles if needed
- Use `HelpCircle` icon from lucide-react
- Use framer-motion `AnimatePresence` wrapping the modal (consistent with `App.tsx`)
