'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface CountdownTimerProps {
  endDate: string;
  title: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function CountdownTimer({ endDate, title }: CountdownTimerProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const calculateTimeLeft = () => {
      const difference = new Date(endDate).getTime() - new Date().getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endDate, isHydrated]);

  if (!isHydrated) {
    return (
      <div className="rounded-xl bg-gradient-to-br from-accent to-accent/80 p-6 shadow-warm-lg">
        <div className="flex items-center space-x-2 text-accent-foreground">
          <Icon name="ClockIcon" size={24} variant="solid" />
          <h3 className="font-heading text-lg font-semibold">{title}</h3>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {['Days', 'Hours', 'Minutes', 'Seconds'].map((label) => (
            <div key={label} className="rounded-lg bg-accent-foreground/10 p-3 text-center">
              <div className="font-data text-2xl font-bold text-accent-foreground">00</div>
              <div className="font-caption text-xs text-accent-foreground/80">{label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-gradient-to-br from-accent to-accent/80 p-6 shadow-warm-lg">
      <div className="flex items-center space-x-2 text-accent-foreground">
        <Icon name="ClockIcon" size={24} variant="solid" />
        <h3 className="font-heading text-lg font-semibold">{title}</h3>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3">
        <div className="rounded-lg bg-accent-foreground/10 p-3 text-center">
          <div className="font-data text-2xl font-bold text-accent-foreground">
            {String(timeLeft.days).padStart(2, '0')}
          </div>
          <div className="font-caption text-xs text-accent-foreground/80">Days</div>
        </div>
        <div className="rounded-lg bg-accent-foreground/10 p-3 text-center">
          <div className="font-data text-2xl font-bold text-accent-foreground">
            {String(timeLeft.hours).padStart(2, '0')}
          </div>
          <div className="font-caption text-xs text-accent-foreground/80">Hours</div>
        </div>
        <div className="rounded-lg bg-accent-foreground/10 p-3 text-center">
          <div className="font-data text-2xl font-bold text-accent-foreground">
            {String(timeLeft.minutes).padStart(2, '0')}
          </div>
          <div className="font-caption text-xs text-accent-foreground/80">Minutes</div>
        </div>
        <div className="rounded-lg bg-accent-foreground/10 p-3 text-center">
          <div className="font-data text-2xl font-bold text-accent-foreground">
            {String(timeLeft.seconds).padStart(2, '0')}
          </div>
          <div className="font-caption text-xs text-accent-foreground/80">Seconds</div>
        </div>
      </div>
    </div>
  );
}