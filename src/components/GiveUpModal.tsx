import { motion } from 'framer-motion';
import { Frown, Clock, Target, Keyboard, ExternalLink } from 'lucide-react';
import { formatTime } from '../utils/gameLogic';

interface GiveUpModalProps {
  isOpen: boolean;
  title: string;
  wordGuesses: number;
  titleGuesses: number;
  time: number;
  onClose: () => void;
  onReturn: () => void;
}

export function GiveUpModal({ title, wordGuesses, titleGuesses, time, onClose, onReturn }: GiveUpModalProps) {
  const articleUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="victory-modal"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          className="trophy-container"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Frown size={64} className="trophy-icon" style={{ color: '#a0a0b0' }} />
        </motion.div>

        <motion.h2
          className="victory-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          You gave up!
        </motion.h2>

        <motion.div
          className="article-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {title}
        </motion.div>

        <motion.a
          href={articleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="article-link"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <ExternalLink size={14} />
          View Wikipedia Article
        </motion.a>

        <motion.div
          className="stats-grid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="stat-card">
            <Target size={20} />
            <span className="stat-number">{wordGuesses}</span>
            <span className="stat-text">Word Guesses</span>
          </div>
          <div className="stat-card">
            <Keyboard size={20} />
            <span className="stat-number">{titleGuesses}</span>
            <span className="stat-text">Title Guesses</span>
          </div>
          <div className="stat-card">
            <Clock size={20} />
            <span className="stat-number">{formatTime(time)}</span>
            <span className="stat-text">Time</span>
          </div>
        </motion.div>

        <motion.button
          className="close-btn"
          onClick={onReturn}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Return
        </motion.button>
      </motion.div>
    </motion.div>
  );
}