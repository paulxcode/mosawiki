import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';

interface SparkBurstProps {
  count?: number;
  colors?: string[];
  delay?: number;
  mode?: 'burst' | 'rain';
  full?: boolean;
}

const DEFAULT_COLORS = ['var(--gold)', 'var(--primary)', 'var(--found)', 'var(--ink)'];

export function SparkBurst({
  count = 12,
  colors = DEFAULT_COLORS,
  delay = 0,
  mode = 'burst',
  full = false,
}: SparkBurstProps) {
  const className = `spark-layer${full ? ' spark-layer-full' : ''}${mode === 'rain' ? ' spark-layer-rain' : ''}`;

  const layer = (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const color = colors[i % colors.length];

        if (mode === 'rain') {
          return (
            <motion.span
              key={i}
              className="spark"
              style={{ background: color, left: `${(i / count) * 100}%` }}
              initial={{ y: '-10vh', opacity: 0 }}
              animate={{ y: '110vh', opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.4 + (i % 4) * 0.25, delay: delay + (i % 8) * 0.05, ease: 'linear' }}
            />
          );
        }

        const angle = (i / count) * Math.PI * 2;
        const dist = 34 + (i % 3) * 12;
        return (
          <motion.span
            key={i}
            className="spark"
            style={{ background: color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.5 + (i % 3) * 0.1, delay: delay + (i % 4) * 0.02, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );

  return full ? createPortal(layer, document.body) : layer;
}
