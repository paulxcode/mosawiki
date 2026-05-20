import { motion } from 'framer-motion';
import { HelpCircle, Keyboard, Eye, Image, Target, Trophy } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const steps = [
    { icon: Keyboard, text: 'Type words you think are in the article' },
    { icon: Eye, text: 'Each guess reveals a hidden text block' },
    { icon: Image, text: 'Reveal all 8 text blocks to unlock the image clue' },
    { icon: Target, text: 'Use the clues to guess the Wikipedia article title' },
    { icon: Trophy, text: 'Correct title reveals everything!' },
  ];

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      tabIndex={0}
    >
      <motion.div
        className="how-to-play-modal"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="how-to-play-title">How to Play</h2>

        <div className="how-to-play-steps">
          {steps.map((step, index) => (
            <div key={index} className="how-to-play-step">
              <div className="step-number">{index + 1}</div>
              <step.icon className="step-icon" size={20} />
              <p className="step-text">{step.text}</p>
            </div>
          ))}
        </div>

        <p className="how-to-play-footer">
          Each wrong guess also reveals a new block — keep guessing!
        </p>

        <motion.button
          className="close-btn"
          onClick={onClose}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Got it!
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
