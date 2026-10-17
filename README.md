# Mosawiki

A daily Wikipedia article guessing game where players reveal blocks by guessing words to uncover the hidden article.

## Quick Start

```bash
cd mosaic
npm install
npm run dev
```

## Game Features

- **Daily Wikipedia Article** - Same article for everyone, changes at midnight
- **3 Starting Blocks** - 8 text blocks + 1 image block, start with 3 visible
- **Word Guessing** - 6 attempts to guess words in the article
- **Title Guessing** - 6 attempts to guess the article title (after word guesses or anytime)
- **Progressive Reveal** - Every guess reveals one more block
- **Auto-Reveal on Win** - All blocks and words revealed when title is guessed
- **Give Up Option** - Reveals everything and shows the article link

## How to Play

1. **Guess Words** - Type words you think might be in the article
2. **Reveal Blocks** - Each guess (correct or not) reveals another block
3. **Guess the Title** - Once you have enough clues, guess the Wikipedia article title
4. **Win or Give Up** - Victory shows stats, Give Up reveals everything

## Tech Stack

- React 18 + TypeScript
- Vite
- Framer Motion (animations)
- Lucide React (icons)
- Wikipedia REST API (live articles)

## Project Structure

```
mosaic/
├── src/
│   ├── components/
│   │   ├── Header.tsx       - Top bar with logo, stats, countdown
│   │   ├── Countdown.tsx    - Time until next article
│   │   ├── MosaicGrid.tsx   - Grid of redacted article blocks
│   │   ├── GuessInput.tsx   - Word/title guessing form
│   │   ├── VictoryModal.tsx  - Win screen with stats & share
│   │   └── GiveUpModal.tsx  - Give up screen with stats
│   ├── hooks/
│   │   └── useGame.ts       - Game state management
│   ├── utils/
│   │   ├── gameLogic.ts     - Core game functions
│   │   └── wikipedia.ts     - Wikipedia API integration
│   ├── types/
│   │   └── index.ts         - TypeScript interfaces
│   ├── App.tsx              - Main app component
│   └── App.css              - Styles
├── vite.config.ts           - Vite config with daily article log
├── package.json
└── README.md
```

## License

MIT