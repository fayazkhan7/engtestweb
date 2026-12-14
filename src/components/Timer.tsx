import { useEffect, useState } from 'react';
import './Timer.css';

interface TimerProps {
  timeLeft: number;
  totalTime: number;
  onTimeUp: () => void;
  isActive: boolean;
}

export function Timer({ timeLeft, totalTime, onTimeUp, isActive }: TimerProps) {
  const [displayTime, setDisplayTime] = useState(timeLeft);
  const [progress, setProgress] = useState(100);
  const [warning, setWarning] = useState(false);
  const [danger, setDanger] = useState(false);

  useEffect(() => {
    setDisplayTime(timeLeft);
    const pct = (timeLeft / totalTime) * 100;
    setProgress(pct);
    setWarning(timeLeft <= 5 && timeLeft > 2);
    setDanger(timeLeft <= 2);
  }, [timeLeft, totalTime]);

  useEffect(() => {
    if (!isActive) return;
    
    const interval = setInterval(() => {
      setDisplayTime(prev => {
        const next = prev - 0.1;
        if (next <= 0) {
          onTimeUp();
          return 0;
        }
        setProgress((next / totalTime) * 100);
        setWarning(next <= 5 && next > 2);
        setDanger(next <= 2);
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, totalTime, onTimeUp]);

  const circumference = 2 * Math.PI * 45;
  const offset = circumference * (1 - progress / 100);

  return (
    <div className="timer-container" role="timer" aria-live="polite" aria-label={`${displayTime.toFixed(1)} seconds remaining`}>
      <svg className="timer-ring" viewBox="0 0 100 100">
        <circle
          className="timer-ring-bg"
          cx="50"
          cy="50"
          r="45"
          strokeWidth="4"
          fill="none"
        />
        <circle
          className={`timer-ring-progress ${warning ? 'warning' : ''} ${danger ? 'danger' : ''}`}
          cx="50"
          cy="50"
          r="45"
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill="none"
          style={{ transition: 'stroke-dashoffset 0.1s linear, stroke 0.3s ease' }}
        />
      </svg>
      <div className={`timer-text ${warning ? 'warning' : ''} ${danger ? 'danger' : ''}`}>
        {displayTime.toFixed(1)}s
      </div>
    </div>
  );
}