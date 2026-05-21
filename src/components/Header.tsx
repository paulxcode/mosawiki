import { motion } from 'framer-motion';
import { Clock, Eye, Keyboard, HelpCircle } from 'lucide-react';
import { formatTime } from '../utils/gameLogic';
import { Countdown } from './Countdown';
import { MAX_WORD_GUESSES, MAX_TITLE_GUESSES } from '../types';
import { SITE_TITLE } from '../utils/config';

interface HeaderProps {
  elapsedTime: number;
  revealedWords: number;
  wordGuessesLeft: number;
  titleGuessesLeft: number;
  onHowToPlay: () => void;
}

export function Header({ elapsedTime, revealedWords, wordGuessesLeft, titleGuessesLeft, onHowToPlay }: HeaderProps) {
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
          <a href="/" className="logo-link">
            {SITE_TITLE}
          </a>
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
        <button className="help-btn" onClick={onHowToPlay} title="How to Play">
          <HelpCircle size={20} />
        </button>
    </motion.header>
  );
}

