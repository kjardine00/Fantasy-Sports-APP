'use client'

import React from 'react';

interface CountdownTimerProps {
  targetDate: Date | undefined;
  className?: string;
}

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate, className = "" }) => {
  const [countdown, setCountdown] = React.useState<CountdownValues>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  React.useEffect(() => {
    // Handle undefined targetDate
    if (!targetDate) {
      return;
    }
    const calculateCountdown = () => {
      const now = new Date().getTime();
      const target = targetDate.getTime();
      const difference = target - now;

      if (difference <= 0) {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
        });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setCountdown({
        days,
        hours,
        minutes,
        seconds,
        isExpired: false,
      });
    };

    // Calculate immediately
    calculateCountdown();

    // Update every second
    const interval = setInterval(calculateCountdown, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  // Handle undefined targetDate after all hooks
  if (!targetDate) {
    return (
      <div className={`flex flex-col p-4 bg-base-200 rounded-box text-center ${className}`}>
        <span className="text-lg">No draft date set</span>
      </div>
    );
  }

  if (countdown.isExpired) {
    return (
      <div className={`flex flex-col p-4 bg-warning rounded-box text-warning-content text-center ${className}`}>
        <span className="text-2xl font-bold">Scheduled Time Reached</span>
        <span className="text-sm">The commissioner can now start the draft</span>
      </div>
    );
  }

  // Format numbers with leading zero for single digits
  const formatTime = (value: number): string => {
    return String(value).padStart(2, '0');
  };

  return (
    <div className={`grid grid-flow-col gap-6 text-center auto-cols-max ${className}`}>
      {countdown.days > 0 && (
        <div className="flex flex-col p-4 bg-neutral rounded-box text-neutral-content">
          <span className="font-mono text-6xl font-bold" aria-live="polite" aria-label={`${countdown.days} days`}>
            {formatTime(countdown.days)}
          </span>
          <span className="text-lg font-semibold mt-1">days</span>
        </div>
      )}
      {countdown.hours > 0 && (
        <div className="flex flex-col p-4 bg-neutral rounded-box text-neutral-content">
          <span className="font-mono text-6xl font-bold" aria-live="polite" aria-label={`${countdown.hours} hours`}>
            {formatTime(countdown.hours)}
          </span>
          <span className="text-lg font-semibold mt-1">hours</span>
        </div>
      )}
      {countdown.minutes > 0 && (
        <div className="flex flex-col p-4 bg-neutral rounded-box text-neutral-content">
          <span className="font-mono text-6xl font-bold" aria-live="polite" aria-label={`${countdown.minutes} minutes`}>
            {formatTime(countdown.minutes)}
          </span>
          <span className="text-lg font-semibold mt-1">min</span>
        </div>
      )}
      <div className="flex flex-col p-4 bg-neutral rounded-box text-neutral-content">
        <span className="font-mono text-6xl font-bold" aria-live="polite" aria-label={`${countdown.seconds} seconds`}>
          {formatTime(countdown.seconds)}
        </span>
        <span className="text-lg font-semibold mt-1">sec</span>
      </div>
    </div>
  );
};

export default CountdownTimer;
