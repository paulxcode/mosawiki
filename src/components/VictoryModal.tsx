import { motion } from 'framer-motion';
import { Trophy, Clock, Target, Share2, Keyboard, ExternalLink } from 'lucide-react';
import { formatTime } from '../utils/gameLogic';

interface VictoryModalProps {
  isOpen: boolean;
  title: string;
  wordGuesses: number;
  titleGuesses: number;
  time: number;
  onClose: () => void;
  onReturn: () => void;
}

export function VictoryModal({ title, wordGuesses, titleGuesses, time, onClose, onReturn }: VictoryModalProps) {
  const articleUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

  const handleShare = async () => {
    const text = `Mosaic #${new Date().toLocaleDateString()}:\n` +
      `Title: ${title}\n` +
      `Word guesses: ${wordGuesses} | Title guesses: ${titleGuesses} | Time: ${formatTime(time)}\n\n` +
      `🔗 [play mosaic]`;

    if (navigator.share) {
      await navigator.share({ text });
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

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
          initial={{ rotate: -10 }}
          animate={{ rotate: [ -10, 10, -10 ] }}
          transition={{ repeat: Infinity, duration: 1 }}
        >
          <Trophy size={64} className="trophy-icon" />
        </motion.div>

        <motion.h2
          className="victory-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          You found it!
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
          className="share-btn"
          onClick={handleShare}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Share2 size={18} />
          Share Results
        </motion.button>

        <motion.button
          className="close-btn"
          onClick={onReturn}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Return
        </motion.button>
      </motion.div>
    </motion.div>
  );
}