'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface OfferBannerProps {
  title: string;
  description: string;
  discount: string;
  validUntil: string;
  image: string;
  alt: string;
  ctaText: string;
  ctaLink: string;
}

export default function OfferBanner({
  title,
  description,
  discount,
  validUntil,
  image,
  alt,
  ctaText,
  ctaLink,
}: OfferBannerProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  return (
    <div className="group relative isolate overflow-hidden rounded-[2rem] bg-slate-950 p-1 shadow-2xl transition-all duration-500 hover:shadow-primary/20">
      {/* Dynamic Glow Blobs */}
      <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-primary/25 blur-[100px] animate-pulse" />
      <div className="absolute -right-20 -bottom-20 h-80 w-80 rounded-full bg-accent/20 blur-[100px]" />

      <div className="relative flex flex-col overflow-hidden rounded-[1.9rem] bg-slate-900 lg:flex-row">
        
        {/* Content Section */}
        <div className="relative z-20 flex flex-1 flex-col justify-center p-8 sm:p-10 lg:p-16">
          <div className="mb-8 flex flex-wrap items-center gap-3">
            {/* Discount Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 backdrop-blur-md">
              <Icon name="SparklesIcon" size={16} className="text-primary" variant="solid" />
              <span className="font-caption text-xs font-bold uppercase tracking-widest text-primary">
                {discount}
              </span>
            </div>

            {/* Validity Badge */}
            {isHydrated && (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-md">
                <Icon name="ClockIcon" size={14} className="text-slate-400" />
                <span className="font-caption text-xs font-medium text-slate-300">
                  Until {validUntil}
                </span>
              </div>
            )}
          </div>

          {/* Title with Gradient Split */}
          <h2 className="max-w-2xl font-heading text-4xl font-extrabold leading-[1.1] text-white sm:text-5xl lg:text-6xl">
            {title.includes('-') ? (
              <>
                {title.split('-')[0]}
                <span className="block bg-gradient-to-r from-primary via-purple-400 to-accent bg-clip-text text-transparent">
                  {title.split('-')[1]}
                </span>
              </>
            ) : title}
          </h2>

          <p className="mt-6 max-w-lg font-body text-base leading-relaxed text-slate-400 sm:text-lg">
            {description}
          </p>

          {/* Action Buttons */}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <a
              href={ctaLink}
              className="group/btn relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-primary px-8 py-4 font-body text-sm font-bold text-primary-foreground transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_-5px_rgba(var(--primary),0.5)] active:scale-95"
            >
              <span>{ctaText}</span>
              <Icon name="ArrowRightIcon" size={18} className="transition-transform group-hover/btn:translate-x-1" />
            </a>
            
            <button className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white/10 hover:border-white/20">
              View Rules
            </button>
          </div>
        </div>

        {/* Image Section */}
        <div className="relative h-80 w-full overflow-hidden lg:h-auto lg:w-[42%]">
          {/* Advanced Gradient Mask: Blends image into content on desktop and mobile */}
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent lg:bg-gradient-to-l lg:from-slate-900 lg:via-transparent" />
          
          <img
            src={image}
            alt={alt}
            className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-110"
            loading="lazy"
          />

          {/* Floating Micro-Card (Desktop Only) */}
          <div className="absolute bottom-8 right-8 z-20 hidden translate-y-4 rounded-2xl border border-white/10 bg-black/40 p-4 opacity-0 blur-md backdrop-blur-xl transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-0 lg:block">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Verified Space</p>
            <p className="text-sm font-medium text-white">Premium Productivity Hub</p>
          </div>
        </div>
      </div>
    </div>
  );
}