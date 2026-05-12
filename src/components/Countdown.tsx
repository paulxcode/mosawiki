import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

function getTimeUntilMidnight(): { hours: number; minutes: number; seconds: number; total: number } {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight.getTime() - now.getTime();

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { hours, minutes, seconds, total: diff };
}

export function Countdown() {
  const [time, setTime] = useState(getTimeUntilMidnight);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTimeUntilMidnight());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatNumber = (n: number) => n.toString().padStart(2, '0');

  const isLowTime = time.hours === 0 && time.minutes < 5;

  return (
    <motion.div
      className={`countdown ${isLowTime ? 'countdown-urgent' : ''}`}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Clock size={14} />
      <span className="countdown-label">Next article in</span>
      <span className="countdown-time">
        {formatNumber(time.hours)}:{formatNumber(time.minutes)}:{formatNumber(time.seconds)}
      </span>
    </motion.div>
  );
}