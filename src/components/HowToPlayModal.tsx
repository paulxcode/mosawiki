import { motion } from 'framer-motion';
import { useModal } from '../hooks/useModal';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  'Type words you think are in the article.',
  'Each guess reveals a hidden text block.',
  'Reveal all eight text blocks to reveal the image clue.',
  'Use the clues to guess the Wikipedia article title.',
  'The correct title reveals everything.',
];

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const modalRef = useModal(onClose);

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
        aria-labelledby="how-to-play-title"
        tabIndex={-1}
        className="how-to-play-modal"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="how-to-play-title" className="how-to-play-title">How to Play</h2>

        <ol className="how-to-play-steps">
          {STEPS.map((step, index) => (
            <li key={index} className="how-to-play-step">
              <span className="step-number">{index + 1}</span>
              <span className="step-text">{step}</span>
            </li>
          ))}
        </ol>

        <p className="how-to-play-footer">
          Each wrong guess also reveals a new block. Keep guessing.
        </p>

        <motion.button
          className="close-btn"
          onClick={onClose}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          GOT IT
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
