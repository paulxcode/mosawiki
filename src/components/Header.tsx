import { motion } from 'framer-motion';
import { RotateCcw, Clock, Eye, Keyboard } from 'lucide-react';
import { formatTime } from '../utils/gameLogic';
import { Countdown } from './Countdown';
import { MAX_WORD_GUESSES, MAX_TITLE_GUESSES } from '../types';

interface HeaderProps {
  elapsedTime: number;
  revealedWords: number;
  wordGuessesLeft: number;
  titleGuessesLeft: number;
  onNewGame: () => void;
}

export function Header({ elapsedTime, revealedWords, wordGuessesLeft, titleGuessesLeft, onNewGame }: HeaderProps) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="header"
    >
      <div className="header-left">
        <motion.h1
          className="logo"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          MOSAIC
        </motion.h1>
        <Countdown />
      </div>

      <div className="stats-bar">
        <div className="stat">
          <Clock className="stat-icon" />
          <span className="stat-value">{formatTime(elapsedTime)}</span>
          <span className="stat-label">Time</span>
        </div>
        <div className="stat">
          <Eye className="stat-icon" />
          <span className="stat-value">{revealedWords}</span>
          <span className="stat-label">Words</span>
        </div>
        <div className="stat guesses-stat">
          <Keyboard className="stat-icon" />
          <span className="stat-value">{wordGuessesLeft}/{MAX_WORD_GUESSES}</span>
          <span className="stat-label">Words</span>
        </div>
        <div className="stat guesses-stat">
          <Keyboard className="stat-icon" />
          <span className="stat-value">{titleGuessesLeft}/{MAX_TITLE_GUESSES}</span>
          <span className="stat-label">Titles</span>
        </div>
      </div>

      <motion.button
        className="new-game-btn"
        onClick={onNewGame}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title="New Game (Same article)"
      >
        <RotateCcw size={18} />
      </motion.button>
    </motion.header>
  );
}