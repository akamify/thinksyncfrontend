'use client';

import { useState, useEffect, useMemo } from 'react';
import Icon from '@/components/ui/AppIcon';

interface CountdownTimerProps {
  endDate: string;
  title: string;
}

export default function CountdownTimer({ endDate, title }: CountdownTimerProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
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

    const timer = setInterval(() => {
      const difference = new Date(endDate).getTime() - new Date().getTime();

      if (difference <= 0) {
        clearInterval(timer);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endDate, isHydrated]);

  // Helper to render time segments
  const TimeSegment = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center">
      <div className="relative overflow-hidden rounded-xl bg-white/5 border border-white/10 px-3 py-2 sm:px-6 sm:py-4 backdrop-blur-md min-w-[64px] sm:min-w-[90px] shadow-inner">
        <span className="relative z-10 font-mono text-2xl sm:text-4xl font-bold tracking-tighter text-white">
          {String(value).padStart(2, '0')}
        </span>
        {/* Subtle inner glow for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
      </div>
      <span className="mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-400">
        {label}
      </span>
    </div>
  );

  return (
    <div className="relative group overflow-hidden rounded-[2rem] bg-slate-900 border border-white/5 p-6 sm:p-8 shadow-2xl">
      {/* Decorative accent background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
        
        {/* Title Section with Live Indicator */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
            <Icon name="ClockIcon" size={24} className="text-primary animate-pulse" variant="solid" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          </div>
          <div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-white tracking-tight">
              {title}
            </h3>
            <p className="text-sm text-slate-400 font-medium">Limited slots remaining</p>
          </div>
        </div>

        {/* Timer Grid */}
        <div className="flex items-start gap-2 sm:gap-4">
          <TimeSegment value={timeLeft.days} label="Days" />
          <span className="mt-2 sm:mt-4 text-xl sm:text-3xl font-light text-slate-600 self-start">:</span>
          <TimeSegment value={timeLeft.hours} label="Hours" />
          <span className="mt-2 sm:mt-4 text-xl sm:text-3xl font-light text-slate-600 self-start">:</span>
          <TimeSegment value={timeLeft.minutes} label="Mins" />
          <span className="mt-2 sm:mt-4 text-xl sm:text-3xl font-light text-slate-600 self-start">:</span>
          <TimeSegment value={timeLeft.seconds} label="Secs" />
        </div>

        {/* Action Button - Quick Claim */}
        <div className="w-full lg:w-auto">
          <button className="w-full lg:w-auto px-8 py-4 rounded-2xl bg-white text-slate-900 font-bold text-sm transition-all hover:bg-primary hover:text-white hover:scale-105 active:scale-95 shadow-xl">
            Claim This Offer
          </button>
        </div>

      </div>
    </div>
  );
}