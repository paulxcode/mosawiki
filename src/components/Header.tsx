import { motion } from 'framer-motion';
import { formatTime } from '../utils/gameLogic';
import { Countdown } from './Countdown';
import { MAX_WORD_GUESSES, MAX_TITLE_GUESSES } from '../types';
import { SITE_TITLE } from '../utils/config';

interface HeaderProps {
  elapsedTime: number;
  revealedWords: number;
  wordGuessesLeft: number;
  titleGuessesLeft: number;
  muted?: boolean;
  onToggleMute?: () => void;
}

export function Header({ elapsedTime, revealedWords, wordGuessesLeft, titleGuessesLeft, muted, onToggleMute }: HeaderProps) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="header"
    >
      <div className="header-left">
        <h1 className="logo">
          <a href="/" className="logo-link">
            {SITE_TITLE}
          </a>
        </h1>
        <Countdown />
      </div>

      <div className="stats-bar">
        <div className="stat">
          <span className="stat-value">{formatTime(elapsedTime)}</span>
          <span className="stat-label">time</span>
        </div>
        <div className="stat">
          <motion.span
            key={revealedWords}
            className="stat-value"
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.3 }}
          >
            {revealedWords}
          </motion.span>
          <span className="stat-label">score</span>
        </div>
        <div className="stat">
          <span className="stat-value">{wordGuessesLeft}/{MAX_WORD_GUESSES}</span>
          <span className="stat-label">guesses</span>
        </div>
        <div className="stat">
          <span className="stat-value">{titleGuessesLeft}/{MAX_TITLE_GUESSES}</span>
          <span className="stat-label">titles</span>
        </div>
        {onToggleMute && (
          <button
            className="sound-toggle"
            type="button"
            onClick={onToggleMute}
            aria-pressed={!muted}
            aria-label={muted ? 'Sound off, click to enable' : 'Sound on, click to mute'}
          >
            {muted ? 'SOUND OFF' : 'SOUND ON'}
          </button>
        )}
      </div>
    </motion.header>
  );
}
