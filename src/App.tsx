import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGame } from './hooks/useGame';
import { Header } from './components/Header';
import { MosaicGrid } from './components/MosaicGrid';
import { GuessInput } from './components/GuessInput';
import { VictoryModal } from './components/VictoryModal';
import { GiveUpModal } from './components/GiveUpModal';
import { Loader2 } from 'lucide-react';
import { MAX_WORD_GUESSES, MAX_TITLE_GUESSES } from './types';
import { SITE_TITLE, SHOW_ADS, PRIVACY_ENABLED } from './utils/config';
import './App.css';

function App() {
  const {
    article,
    blocks,
    visibleBlockCount,
    maxVisibleBlocks,
    wordGuessCount,
    titleGuessCount,
    isComplete,
    revealedWords,
    guessHistory,
    startGame,
    checkGuess,
    checkTitle,
    giveUp,
    getElapsedTime,
    wordGuessesLeft,
    titleGuessesLeft,
    isLoading,
    error,
  } = useGame();

  const elapsedTime = getElapsedTime();
  const [showVictory, setShowVictory] = useState(false);
  const [showGiveUp, setShowGiveUp] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);
  const [victoryDismissed, setVictoryDismissed] = useState(false);

  useEffect(() => {
    if (isComplete && !gaveUp && !showVictory && !victoryDismissed && !showGiveUp) {
      setShowVictory(true);
    }
  }, [isComplete, gaveUp, showVictory, victoryDismissed, showGiveUp]);

  const allBlocksRevealed = blocks.filter(b => !b.isImage).length;

  if (isLoading) {
    return (
      <div className="app">
        <Header
          elapsedTime={0}
          revealedWords={0}
          wordGuessesLeft={MAX_WORD_GUESSES}
          titleGuessesLeft={MAX_TITLE_GUESSES}
        />
        <main className="main-content">
          <div className="loading-state">
            <Loader2 size={48} className="spinner" />
            <p>Loading today's puzzle...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <Header
          elapsedTime={0}
          revealedWords={0}
          wordGuessesLeft={MAX_WORD_GUESSES}
          titleGuessesLeft={MAX_TITLE_GUESSES}
        />
        <main className="main-content">
          <div className="error-state">
            <p>{error}</p>
            <button className="retry-btn" onClick={startGame}>
              Try Again
            </button>
          </div>
        </main>
      </div>
    );
  }

return (
    <div className="app">
      <Header
        elapsedTime={elapsedTime}
        revealedWords={revealedWords.length}
        wordGuessesLeft={wordGuessesLeft}
        titleGuessesLeft={titleGuessesLeft}
      />

      <div className="app-layout">
        <aside className="sidebar sidebar-left">
          {SHOW_ADS && <div className="ad-slot ad-slot-1">
            <span className="ad-placeholder">Advertisement</span>
          </div>}
          {SHOW_ADS && <div className="ad-slot ad-slot-2">
            <span className="ad-placeholder">Advertisement</span>
          </div>}
        </aside>

        <main className="main-content">
          <div className="game-info">
            {isComplete && !gaveUp ? (
              <>
                <h2 className="game-complete-title">Title Revealed!</h2>
                <p className="hint-text">
                  You discovered the article. Check out the link to learn more!
                </p>
              </>
            ) : (
              <div className="hint-wrapper">
                {article?.category && (
                  <p className="category-label">Today&apos;s hint: <span>{article.category}</span></p>
                )}
                <p className="hint-text">
                  Type words from the article to reveal hidden blocks.
                  Uncover all 8 blocks to unlock the image!
                </p>
              </div>
            )}
          </div>

          {blocks.length > 0 && (
            <>
              <MosaicGrid
                blocks={blocks}
                revealedWords={revealedWords}
                visibleBlockCount={visibleBlockCount}
              />

              <div className="blocks-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${(visibleBlockCount / maxVisibleBlocks) * 100}%` }}
                  />
                </div>
                <span className="progress-text">
                  {isComplete
                    ? `${visibleBlockCount}/${maxVisibleBlocks} blocks - Title guessed!`
                    : visibleBlockCount >= maxVisibleBlocks
                      ? 'All blocks revealed - Guess the title!'
                      : `${visibleBlockCount}/${maxVisibleBlocks} blocks visible - Guess words to reveal more`}
                </span>
              </div>
            </>
          )}

          <GuessInput
            checkGuess={checkGuess}
            checkTitle={checkTitle}
            guessHistory={guessHistory}
            isComplete={isComplete}
            wordGuessesLeft={wordGuessesLeft}
            titleGuessesLeft={titleGuessesLeft}
            blocks={blocks}
            visibleBlockCount={visibleBlockCount}
          />

          {!isComplete && (
            <button className="give-up-btn" onClick={() => {
              giveUp();
              setGaveUp(true);
              setShowGiveUp(true);
            }}>
              Give Up
            </button>
)}
      </main>

      <aside className="sidebar sidebar-right">
        {SHOW_ADS && <div className="ad-slot ad-slot-3">
          <span className="ad-placeholder">Advertisement</span>
        </div>}
        {SHOW_ADS && <div className="ad-slot ad-slot-4">
          <span className="ad-placeholder">Advertisement</span>
        </div>}
      </aside>
      </div>

      <footer className="footer">
        <p>
          Article content from <a href="https://www.wikipedia.org/" target="_blank" rel="noopener noreferrer">Wikipedia</a> CC BY-SA 4.0
        </p>
        <div className="footer-links">
          {PRIVACY_ENABLED && <a href="/privacy" target="_blank">Privacy Policy</a>}
          <a href="mailto:trifanpaul99@gmail.com">Contact</a>
          <a href="https://github.com/paulxcode/mosawiki" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </footer>

      <AnimatePresence>
        {showVictory && article && (
          <VictoryModal
            isOpen={showVictory}
            title={article.title}
            wordGuesses={wordGuessCount}
            titleGuesses={titleGuessCount}
            time={elapsedTime}
            onClose={() => setShowVictory(false)}
            onReturn={() => {
              setShowVictory(false);
              setVictoryDismissed(true);
            }}
          />
        )}
        {showGiveUp && article && (
          <GiveUpModal
            isOpen={showGiveUp}
            title={article.title}
            wordGuesses={wordGuessCount}
            titleGuesses={titleGuessCount}
            time={elapsedTime}
            onClose={() => setShowGiveUp(false)}
            onReturn={() => {
              setShowGiveUp(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;