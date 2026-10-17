import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SparkBurst } from './SparkBurst';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { Block } from '../types';
import { Lock, ImageIcon } from 'lucide-react';

interface MosaicGridProps {
  blocks: Block[];
  revealedWords: string[];
  visibleBlockCount: number;
  imageClueRevealed: boolean;
  onRevealImageClue: () => void;
  revealAllText: boolean;
}

const COMMON_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
  'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
  'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
  'she', 'we', 'they', 'what', 'which', 'who', 'whom', 'whose',
  'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both',
  'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
  'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'also',
  'now', 'here', 'there', 'then', 'once', 'if', 'any', 'about',
  'into', 'through', 'during', 'before', 'after', 'above', 'below',
  'between', 'under', 'again', 'further', 'while', 'up', 'down',
  'out', 'off', 'over', 'because', 'until', 'being',
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function redactText(text: string, revealedWords: string[], revealAllText: boolean): string {
  const wordsSet = new Set(revealedWords.map(w => w.toLowerCase()));
  let result = '';
  const regex = /(\S+)(\s*)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const word = match[1];
    const whitespace = match[2];
    const cleanWord = word.toLowerCase().replace(/[^a-z']/g, '');
    const isCommonWord = COMMON_WORDS.has(cleanWord);
    const shouldHighlight = revealAllText
      ? cleanWord.length > 0 && !isCommonWord
      : wordsSet.has(cleanWord);

    if (isCommonWord) {
      result += escapeHtml(word);
    } else if (shouldHighlight) {
      result += `<span class="revealed-word">${escapeHtml(word)}</span>`;
    } else if (revealAllText) {
      result += escapeHtml(word);
    } else {
      result += '████';
    }
    result += whitespace;
  }

  return result;
}

function formatClueHtml(text: string): string {
  const lines = text.split('\n');
  if (lines.length === 0) return escapeHtml(text);
  const [title, ...rest] = lines;
  const restHtml = rest.map(escapeHtml).join('<br/>');
  return `<span class="clue-title">${escapeHtml(title)}</span>${rest.length ? `<br/>${restHtml}` : ''}`;
}

type BlockState = 'visible' | 'locked' | 'image-placeholder' | 'image-ready' | 'image-revealed';

function MosaicBlock({
  block,
  index,
  revealedWords,
  blockState,
  onRevealImageClue,
  revealAllText,
  reduced,
  revealOrder,
}: {
  block: Block;
  index: number;
  revealedWords: string[];
  blockState: BlockState;
  onRevealImageClue: () => void;
  revealAllText: boolean;
  reduced: boolean;
  revealOrder: number;
}) {
  const isClueBlock = !!block.isClue;
  const html = useMemo(
    () => (isClueBlock ? formatClueHtml(block.text) : redactText(block.text, revealedWords, revealAllText)),
    [block.text, JSON.stringify(revealedWords), revealAllText, isClueBlock]
  );

  const prevStateRef = useRef<BlockState | null>(null);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    const justRevealed = blockState === 'visible' && prevStateRef.current === 'locked';
    prevStateRef.current = blockState;
    if (!justRevealed) return;
    setBurst(true);
    const t = window.setTimeout(() => setBurst(false), 900);
    return () => window.clearTimeout(t);
  }, [blockState]);

  const staggerDelay = burst ? Math.max(0, revealOrder) * 0.06 : 0;

  if (blockState === 'image-placeholder') {
    return (
      <motion.div
        className="mosaic-block image-placeholder"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.6, scale: 1 }}
        transition={{ delay: index * 0.03, type: 'spring', stiffness: 200 }}
      >
        <div className="image-placeholder-content">
          <ImageIcon size={32} />
          <span>Image</span>
          <span className="reveal-hint">Reveal all blocks</span>
        </div>
      </motion.div>
    );
  }

  if (blockState === 'image-ready') {
    return (
      <motion.div
        className="mosaic-block image-placeholder image-ready"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.03, type: 'spring', stiffness: 200 }}
      >
        <button className="image-clue-btn" onClick={onRevealImageClue} type="button">
          Reveal image clue
        </button>
      </motion.div>
    );
  }

  if (blockState === 'image-revealed') {
    return (
      <motion.div
        className="mosaic-block image-block"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.03, type: 'spring', stiffness: 200 }}
      >
        {!reduced && <span className="image-scan" aria-hidden="true" />}
        {!reduced && <SparkBurst count={10} />}
        <img src={block.imageUrl} alt="Image clue from today's article" className="block-image" />
      </motion.div>
    );
  }

  if (blockState === 'locked') {
    return (
      <motion.div
        className="mosaic-block locked"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.5, scale: 0.95 }}
        transition={{ delay: index * 0.03, type: 'spring', stiffness: 200 }}
      >
        <div className="locked-overlay">
          <Lock size={24} />
          <span>Locked</span>
          <span className="reveal-hint">Guess words</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key={block.id}
      className={`mosaic-block ${isClueBlock ? `clue-block clue-${block.clueType || 'generic'}` : ''}`}
    >
      {burst && !reduced && <span className="block-flash" aria-hidden="true" />}
      {burst && !reduced && <SparkBurst count={12} delay={staggerDelay} />}
      <motion.div
        initial={{ rotateX: -90, opacity: 0, scale: 0.8 }}
        animate={{ rotateX: 0, opacity: 1, scale: [0.8, 1.06, 1] }}
        transition={{ duration: 0.28, ease: 'easeOut', delay: staggerDelay }}
        style={{ transformPerspective: 600 }}
      >
        <div className="block-content">
          <div className="block-text" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function MosaicGrid({
  blocks,
  revealedWords,
  visibleBlockCount,
  imageClueRevealed,
  onRevealImageClue,
  revealAllText,
}: MosaicGridProps) {
  const textBlocks = blocks.filter(b => !b.isImage);

  const reduced = usePrefersReducedMotion();

  return (
    <div className="mosaic-grid">
      {blocks.map((block, index) => {
        const isImageBlock = block.isImage;
        let blockState: BlockState;

        if (isImageBlock) {
          if (visibleBlockCount < textBlocks.length) {
            blockState = 'image-placeholder';
          } else {
            blockState = imageClueRevealed ? 'image-revealed' : 'image-ready';
          }
        } else {
          const textBlockIndex = textBlocks.findIndex(b => b.id === block.id);
          blockState = textBlockIndex < visibleBlockCount ? 'visible' : 'locked';
        }

        return (
          <MosaicBlock
            key={`block-${block.id}`}
            block={block}
            index={index}
            revealedWords={revealedWords}
            blockState={blockState}
            onRevealImageClue={onRevealImageClue}
            revealAllText={revealAllText}
            reduced={reduced}
            revealOrder={revealAllText ? textBlocks.findIndex(b => b.id === block.id) : 0}
          />
        );
      })}
    </div>
  );
}
