# How to Play Popup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "?" button in the header that opens a "How to Play" modal explaining the game rules.

**Architecture:** New `HowToPlayModal` component (following VictoryModal/GiveUpModal pattern) + small Header modification to add the trigger button and modal state.

**Tech Stack:** React 19, Framer Motion, Lucide React

---

### Task 1: Create HowToPlayModal component

**Files:**
- Create: `src/components/HowToPlayModal.tsx`

- [ ] **Step 1: Create the component file**

```typescript
import { motion } from 'framer-motion';
import { HelpCircle, Keyboard, Eye, Image, Target, Trophy } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const steps = [
    { icon: Keyboard, text: 'Type words you think are in the article' },
    { icon: Eye, text: 'Each guess reveals a hidden text block' },
    { icon: Image, text: 'Reveal all 8 text blocks to unlock the image clue' },
    { icon: Target, text: 'Use the clues to guess the Wikipedia article title' },
    { icon: Trophy, text: 'Correct title reveals everything!' },
  ];

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      tabIndex={0}
    >
      <motion.div
        className="how-to-play-modal"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="how-to-play-title">How to Play</h2>

        <div className="how-to-play-steps">
          {steps.map((step, index) => (
            <div key={index} className="how-to-play-step">
              <div className="step-number">{index + 1}</div>
              <step.icon className="step-icon" size={20} />
              <p className="step-text">{step.text}</p>
            </div>
          ))}
        </div>

        <p className="how-to-play-footer">
          Each wrong guess also reveals a new block — keep guessing!
        </p>

        <motion.button
          className="close-btn"
          onClick={onClose}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Got it!
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Add CSS for the modal**

Append to `src/App.css`:

```css
.how-to-play-modal {
  background: var(--bg-secondary);
  border-radius: 24px;
  padding: 2.5rem;
  max-width: 480px;
  width: 100%;
  text-align: center;
  border: 1px solid var(--block-border);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
}

.how-to-play-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, var(--accent), #a855f7);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.how-to-play-steps {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
  text-align: left;
}

.how-to-play-step {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: var(--bg-primary);
  border-radius: 12px;
  border: 1px solid var(--block-border);
  transition: border-color 0.2s ease;
}

.how-to-play-step:hover {
  border-color: var(--accent);
}

.step-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--accent);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 700;
  flex-shrink: 0;
}

.step-icon {
  color: var(--accent);
  flex-shrink: 0;
}

.step-text {
  color: var(--text-secondary);
  font-size: 0.9rem;
  line-height: 1.4;
}

.how-to-play-footer {
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-bottom: 1.5rem;
  font-style: italic;
}

@media (max-width: 640px) {
  .how-to-play-modal {
    padding: 1.5rem;
    margin: 1rem;
  }

  .how-to-play-title {
    font-size: 1.4rem;
  }

  .how-to-play-step {
    padding: 0.6rem 0.75rem;
  }

  .step-text {
    font-size: 0.82rem;
  }
}
```

- [ ] **Step 3: Build and verify it compiles**

Run: `npm run build` (tsc -b && vite build)
Expected: No errors

### Task 2: Add trigger button to Header

**Files:**
- Modify: `src/components/Header.tsx`

- [ ] **Step 1: Add HelpCircle import and button state/props**

Replace the import line:
```typescript
import { Clock, Eye, Keyboard } from 'lucide-react';
```
with:
```typescript
import { Clock, Eye, Keyboard, HelpCircle } from 'lucide-react';
```

Add `onHowToPlay` to the `HeaderProps` interface:
```typescript
interface HeaderProps {
  elapsedTime: number;
  revealedWords: number;
  wordGuessesLeft: number;
  titleGuessesLeft: number;
  onHowToPlay: () => void;
}
```

- [ ] **Step 2: Add the help button before the closing `</header>` tag**

After the `</div>` closing the stats-bar and before `</motion.header>`:
```typescript
        <button className="help-btn" onClick={onHowToPlay} title="How to Play">
          <HelpCircle size={20} />
        </button>
```

- [ ] **Step 3: Add CSS for the help button**

Append to `src/App.css`:
```css
.help-btn {
  background: var(--bg-tertiary);
  border: 1px solid var(--block-border);
  color: var(--text-secondary);
  width: 40px;
  height: 40px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.help-btn:hover {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
  transform: translateY(-1px);
}
```

- [ ] **Step 4: Build and verify**

Run: `npm run build`
Expected: No errors

### Task 3: Wire up modal in App.tsx

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Import HowToPlayModal and AnimatePresence**

`AnimatePresence` is already imported. Add the HowToPlayModal import:
```typescript
import { HowToPlayModal } from './components/HowToPlayModal';
```

- [ ] **Step 2: Add state and pass handler to Header**

Add state near other state declarations:
```typescript
const [showHowToPlay, setShowHowToPlay] = useState(false);
```

Pass `onHowToPlay` to Header:
```typescript
      <Header
        elapsedTime={elapsedTime}
        revealedWords={revealedWords.length}
        wordGuessesLeft={wordGuessesLeft}
        titleGuessesLeft={titleGuessesLeft}
        onHowToPlay={() => setShowHowToPlay(true)}
      />
```

- [ ] **Step 3: Add the modal inside AnimatePresence**

After the GiveUpModal block and before the closing `</AnimatePresence>`:
```typescript
        {showHowToPlay && (
          <HowToPlayModal
            isOpen={showHowToPlay}
            onClose={() => setShowHowToPlay(false)}
          />
        )}
```

- [ ] **Step 4: Build and verify**

Run: `npm run build`
Expected: No errors

### Task 4: Verify everything works

- [ ] **Step 1: Run build**

Run: `npm run build`
Expected: Clean exit with no errors

- [ ] **Step 2: Visual check**

Run: `npm run dev`
Expected: Header shows "?" button, clicking it opens the modal, clicking backdrop or "Got it!" closes it
