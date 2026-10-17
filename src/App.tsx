import { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGame } from './hooks/useGame';
import { useSound } from './hooks/useSound';
import { Header } from './components/Header';
import { MosaicGrid } from './components/MosaicGrid';
import { GuessInput } from './components/GuessInput';
import { VictoryModal } from './components/VictoryModal';
import { GiveUpModal } from './components/GiveUpModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { Footer } from './components/Footer';
import { Loader2 } from 'lucide-react';
import { MAX_WORD_GUESSES, MAX_TITLE_GUESSES } from './types';
import { SHOW_ADS } from './utils/config';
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
    restoredFromCookie,
  } = useGame();

  const { play, muted, toggleMuted } = useSound();
  const elapsedTime = getElapsedTime();
  const [showVictory, setShowVictory] = useState(false);
  const [showGiveUp, setShowGiveUp] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);
  const [victoryDismissed, setVictoryDismissed] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [imageClueRevealed, setImageClueRevealed] = useState(false);
  const [, setTimerTick] = useState(0);
  const wasCompleteRef = useRef(false);

  useEffect(() => {
    if (isComplete && !gaveUp && !showVictory && !victoryDismissed && !showGiveUp) {
      setShowVictory(true);
    }
  }, [isComplete, gaveUp, showVictory, victoryDismissed, showGiveUp]);

  useEffect(() => {
    if (isComplete && !wasCompleteRef.current && !gaveUp) {
      play('win');
    }
    wasCompleteRef.current = isComplete;
  }, [isComplete, gaveUp, play]);

  useEffect(() => {
    if (isLoading || isComplete) return;

    const interval = window.setInterval(() => {
      setTimerTick((tick) => tick + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isLoading, isComplete]);

  useEffect(() => {
    setImageClueRevealed(false);
  }, [article?.title]);

  useEffect(() => {
    const imageUrl = blocks.find((block) => block.isImage)?.imageUrl;
    if (!imageUrl) return;

    const preloaded = new Image();
    preloaded.src = imageUrl;
  }, [blocks]);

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
            <p>Loading</p>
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
              Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

return (
    <div className="app">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Header
        elapsedTime={elapsedTime}
        revealedWords={revealedWords.length}
        wordGuessesLeft={wordGuessesLeft}
        titleGuessesLeft={titleGuessesLeft}
        muted={muted}
        onToggleMute={toggleMuted}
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

        <main className="main-content" id="main-content">
          {restoredFromCookie && (
            <div className="daily-status-banner" role="status" aria-live="polite">
              <p>Already completed on this device.</p>
              <p>Come back tomorrow for a new puzzle.</p>
            </div>
          )}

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
                  <p className="category-label">Today&apos;s hint: <span>{article.category}</span> <button className="how-to-play-link" onClick={() => setShowHowToPlay(true)}>How to Play</button></p>
                )}
                <p className="hint-text">
                  Type words from the article to reveal hidden blocks.
                  Uncover all 8 blocks to reveal the image!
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
                imageClueRevealed={imageClueRevealed}
                onRevealImageClue={() => { setImageClueRevealed(true); play('unlock'); }}
                revealAllText={isComplete}
              />

              <div className="blocks-progress">
                <div className="meter" role="img" aria-label={`${visibleBlockCount} of ${maxVisibleBlocks} blocks revealed`}>
                  {Array.from({ length: maxVisibleBlocks }).map((_, i) => (
                    <span key={i} className={`meter-cell${i < visibleBlockCount ? ' on' : ''}`} />
                  ))}
                </div>
                <span className="progress-text">
                  {isComplete
                    ? 'Title guessed!'
                    : visibleBlockCount >= maxVisibleBlocks
                      ? 'All tiles revealed - guess the title'
                      : `${visibleBlockCount}/${maxVisibleBlocks} tiles - guess words to reveal more`}
                </span>
              </div>
            </>
          )}

          <GuessInput
            checkGuess={checkGuess}
            checkTitle={checkTitle}
            guessHistory={guessHistory}
            revealedWords={revealedWords}
            isComplete={isComplete}
            wordGuessesLeft={wordGuessesLeft}
            titleGuessesLeft={titleGuessesLeft}
            blocks={blocks}
            visibleBlockCount={visibleBlockCount}
            play={play}
          />

          {!isComplete && (
            <button className="give-up-btn" onClick={() => {
              play('click');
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

      <Footer />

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
        {showHowToPlay && (
          <HowToPlayModal
            isOpen={showHowToPlay}
            onClose={() => setShowHowToPlay(false)}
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
