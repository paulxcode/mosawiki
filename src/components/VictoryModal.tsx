import { motion } from 'framer-motion';
import { Trophy, Share2, ExternalLink } from 'lucide-react';
import { formatTime } from '../utils/gameLogic';
import { useModal } from '../hooks/useModal';
import { SparkBurst } from './SparkBurst';

const CONFETTI = Array.from({ length: 18 });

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
  const modalRef = useModal(onClose);

  const handleShare = async () => {
    const text = `Mosawiki #${new Date().toLocaleDateString()}:\n` +
      `Title: ${title}\n` +
      `Word guesses: ${wordGuesses} | Title guesses: ${titleGuesses} | Time: ${formatTime(time)}\n\n` +
      `[play mosawiki]`;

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
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="victory-title"
        tabIndex={-1}
        className="victory-modal"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <SparkBurst mode="rain" full count={40} />

        <div className="confetti" aria-hidden="true">
          {CONFETTI.map((_, i) => (
            <motion.span
              key={i}
              style={{ left: '50%', top: '40%', background: ['var(--gold)', 'var(--primary)', 'var(--found)', 'var(--missed)'][i % 4] }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: (i % 2 ? 1 : -1) * (40 + i * 8), y: -(50 + (i % 5) * 30), opacity: 0 }}
              transition={{ duration: 0.9 + (i % 3) * 0.15, delay: (i % 6) * 0.03, ease: 'easeOut' }}
            />
          ))}
        </div>

        <motion.div
          className="trophy-container"
          initial={{ rotate: -10 }}
          animate={{ rotate: [ -10, 10, -10 ] }}
          transition={{ repeat: Infinity, duration: 1 }}
        >
          <Trophy size={64} className="trophy-icon" />
        </motion.div>

        <motion.h2
          id="victory-title"
          className="victory-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          YOU WIN!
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
            <span className="stat-number">{wordGuesses}</span>
            <span className="stat-text">word guesses</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{titleGuesses}</span>
            <span className="stat-text">title guesses</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{formatTime(time)}</span>
            <span className="stat-text">time</span>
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
          SHARE SCORE
        </motion.button>

        <motion.button
          className="close-btn"
          onClick={onReturn}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          GOT IT
        </motion.button>
      </motion.div>
    </motion.div>
  );
}