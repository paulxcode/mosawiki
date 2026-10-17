import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useAnimationControls } from 'framer-motion';
import { Send, Check, X, Lock } from 'lucide-react';
import type { GuessHistoryItem, Block } from '../types';
import { MAX_WORD_GUESSES, MAX_TITLE_GUESSES } from '../types';
import type { SoundName } from '../hooks/soundCore';

interface GuessInputProps {
  checkGuess: (word: string, visibleBlockText?: string) => { found: boolean; count: number };
  checkTitle: (title: string) => boolean;
  guessHistory: GuessHistoryItem[];
  revealedWords: string[];
  isComplete: boolean;
  wordGuessesLeft: number;
  titleGuessesLeft: number;
  blocks: Block[];
  visibleBlockCount: number;
  play: (name: SoundName) => void;
}

export function GuessInput({
  checkGuess,
  checkTitle,
  guessHistory,
  revealedWords,
  isComplete,
  wordGuessesLeft,
  titleGuessesLeft,
  blocks,
  visibleBlockCount,
  play,
}: GuessInputProps) {
  const [input, setInput] = useState('');
  const [isTitleGuess, setIsTitleGuess] = useState(false);
  const [lastResult, setLastResult] = useState<{ word: string; found: boolean; count: number; isTitle: boolean } | null>(null);
  const [isValidatingWord, setIsValidatingWord] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dictionaryCacheRef = useRef<Record<string, boolean>>({});
  const shakeControls = useAnimationControls();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const [wrongFlash, setWrongFlash] = useState(false);

  useEffect(() => {
    if (lastResult && !lastResult.found) {
      shakeControls.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.4 } });
      play('wrong');
      const flashOn = window.setTimeout(() => setWrongFlash(true), 0);
      const flashOff = window.setTimeout(() => setWrongFlash(false), 250);
      return () => {
        window.clearTimeout(flashOn);
        window.clearTimeout(flashOff);
      };
    }
  }, [lastResult, shakeControls, play]);

  const getVisibleBlockText = () => {
    return blocks
      .filter((_, i) => i < visibleBlockCount)
      .map(b => b.text)
      .join(' ');
  };

  const getAllBlockText = () => {
    return blocks.map((b) => b.text).join(' ');
  };

  const isWordInVisibleBlocks = (word: string): number => {
    const visibleText = getVisibleBlockText();
    const words = visibleText.toLowerCase().match(/\b[a-z]+\b/g) || [];
    const lowerWord = word.toLowerCase();
    let count = 0;
    for (const w of words) {
      if (w === lowerWord) count++;
    }
    return count;
  };

  const isWordInAllBlocks = (word: string): number => {
    const allText = getAllBlockText();
    const words = allText.toLowerCase().match(/\b[a-z]+\b/g) || [];
    const lowerWord = word.toLowerCase();
    let count = 0;
    for (const w of words) {
      if (w === lowerWord) count++;
    }
    return count;
  };

  const isDictionaryWord = async (word: string): Promise<boolean> => {
    const cached = dictionaryCacheRef.current[word];
    if (cached !== undefined) return cached;

    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      const isValid = response.ok;
      dictionaryCacheRef.current[word] = isValid;
      return isValid;
    } catch {
      dictionaryCacheRef.current[word] = true;
      return true;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = input.trim().toLowerCase();
    if (!trimmedInput || isComplete) return;

    const wordRegex = /^[a-z]{3,15}$/;

    if (isTitleGuess) {
      if (titleGuessesLeft <= 0) return;
      const correct = checkTitle(trimmedInput);
      setLastResult({ word: trimmedInput, found: correct, count: 1, isTitle: true });
      setInput('');
      return;
    }

    if (wordGuessesLeft <= 0) return;

    if (!wordRegex.test(trimmedInput)) {
      setLastResult({ word: trimmedInput, found: false, count: -1, isTitle: false });
      setInput('');
      return;
    }

    if (revealedWords.some((w) => w.toLowerCase() === trimmedInput)) {
      setLastResult({ word: trimmedInput, found: false, count: -4, isTitle: false });
      setInput('');
      return;
    }

    const isInArticle = isWordInAllBlocks(trimmedInput) > 0;

    if (!isInArticle) {
      setIsValidatingWord(true);
      const realWord = await isDictionaryWord(trimmedInput);
      setIsValidatingWord(false);

      if (!realWord) {
        setLastResult({ word: trimmedInput, found: false, count: -3, isTitle: false });
        setInput('');
        return;
      }
    }

    const count = isWordInVisibleBlocks(trimmedInput);
    const found = count > 0;
    const visibleText = getVisibleBlockText();

    if (found) {
      const result = checkGuess(trimmedInput, visibleText);
      setLastResult({ word: trimmedInput, ...result, isTitle: false });
    } else {
      setLastResult({ word: trimmedInput, found: false, count: -2, isTitle: false });
      checkGuess(trimmedInput, visibleText);
    }
    setInput('');
  };

  const wordDisabled = wordGuessesLeft <= 0 || isComplete;
  const titleDisabled = titleGuessesLeft <= 0 || isComplete;

  return (
    <motion.div
      className="guess-section"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
    >
      <div className="mode-toggle">
        <button
          className={`mode-btn ${!isTitleGuess ? 'active' : ''} ${wordDisabled ? 'disabled' : ''}`}
          onClick={() => { if (!wordDisabled) { play('click'); setIsTitleGuess(false); } }}
        >
          <span>Guess Word</span>
          <span className="guess-count">({wordGuessesLeft})</span>
        </button>
        <button
          className={`mode-btn ${isTitleGuess ? 'active' : ''} ${titleDisabled ? 'disabled' : ''}`}
          onClick={() => { if (!titleDisabled) { play('click'); setIsTitleGuess(true); } }}
        >
          <span>Guess Title</span>
          <span className="guess-count">({titleGuessesLeft})</span>
        </button>
      </div>

      <motion.div animate={shakeControls}>
        <form onSubmit={handleSubmit} className="guess-form">
          <motion.input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isTitleGuess ? 'Enter article title...' : 'Type a word'}
            aria-label={isTitleGuess ? 'Guess the Wikipedia article title' : 'Guess a word from the article'}
            className={`guess-input${wrongFlash ? ' flash-wrong' : ''}`}
            whileFocus={{ scale: 1.02 }}
            disabled={isTitleGuess ? titleDisabled : wordDisabled}
            autoComplete="off"
            autoCapitalize="off"
          />
          <motion.button
            type="submit"
            className="submit-btn"
            aria-label="Guess"
            disabled={isValidatingWord || !input.trim() || (isTitleGuess ? titleDisabled : wordDisabled)}
            onClick={() => play('click')}
          >
            {isTitleGuess ? titleDisabled ? <Lock size={20} /> : <Send size={20} /> : wordDisabled ? <Lock size={20} /> : <Send size={20} />}
          </motion.button>
        </form>
      </motion.div>

      <AnimatePresence mode="wait">
        {lastResult && (
          <motion.div
            key={`${lastResult.word}-${lastResult.found}-${lastResult.count}-${lastResult.isTitle}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`result-message ${lastResult.found ? 'found' : 'not-found'}`}
          >
            {lastResult.found ? (
              <>
                <Check size={16} />
                <span>
                  {lastResult.isTitle
                    ? `Correct! The article is "${lastResult.word}"`
                    : `"${lastResult.word}" found ${lastResult.count} time${lastResult.count !== 1 ? 's' : ''}`}
                </span>
              </>
            ) : (
              <>
                <X size={16} />
                <span>
                  {lastResult.count === -1
                    ? 'Enter a valid word (3-15 letters only)'
                    : lastResult.count === -2
                      ? `"${lastResult.word}" is not in the article`
                      : lastResult.count === -3
                        ? `"${lastResult.word}" is not a valid word`
                      : lastResult.count === -4
                          ? `"${lastResult.word}" is already revealed (guess not counted)`
                        : lastResult.isTitle
                          ? `"${lastResult.word}" is not the title`
                          : `"${lastResult.word}" is not in the article`}
                </span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="guess-history">
        {guessHistory.slice(-8).map((guess, i) => (
          <motion.span
            key={guess.word + i + guess.isTitle}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`history-word ${guess.found ? 'found' : 'not-found'} ${guess.isTitle ? 'is-title' : ''}`}
          >
            {guess.word}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}
