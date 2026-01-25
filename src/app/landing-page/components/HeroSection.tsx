'use client';

import Image from 'next/image';
import SearchBar from '@/components/common/SearchBar';
import Icon from '@/components/ui/AppIcon';

interface HeroSectionProps {
  onSearch?: (query: string, location: string) => void;
}

const HeroSection = ({ onSearch }: HeroSectionProps) => {
  return (
    <section className="relative min-h-[90vh] overflow-hidden bg-background px-4 pt-10 pb-12 sm:pt-32 sm:pb-20 lg:pt-5">
      {/* 1. Enhanced Background Layer */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {/* Animated Gradient Blobs */}
        <div className="absolute -top-[10%] -left-[10%] h-[500px] w-[500px] animate-pulse rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] h-[400px] w-[400px] animate-bounce rounded-full bg-secondary/10 blur-[100px] [animation-duration:8s]" />
        
        {/* Sophisticated Mesh/Grid */}
        <div 
          className="absolute inset-0 opacity-[0.15]" 
          style={{ 
            backgroundImage: `radial-gradient(circle at 1px 1px, #888 1px, transparent 0)`,
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse at center, black, transparent 80%)'
          }} 
        />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col items-center text-center">
          
          {/* 2. Floating Badge */}
          <div className="mb-8 inline-flex animate-fade-in items-center space-x-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 shadow-[0_0_15px_rgba(var(--primary-rgb),0.1)] backdrop-blur-md">
            <Icon name="SparklesIcon" size={14} className="animate-spin-slow text-primary" variant="solid" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary sm:text-xs">
              Next-Gen Coworking Marketplace
            </span>
          </div>

          {/* 3. High-Impact Typography */}
          <h1 className="mx-auto mb-6 max-w-5xl text-balance text-4xl font-black tracking-tight text-foreground sm:text-6xl lg:text-8xl">
            Focus on your work, <br />
            <span className="bg-gradient-to-r from-primary via-primary/80 to-secondary bg-clip-text text-transparent">
              we'll find the space.
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl px-4 text-base leading-relaxed text-muted-foreground transition-all hover:text-foreground sm:mb-14 sm:text-xl">
            Discover premium co-working spaces. From hourly passes to corporate plans, 
            we find the flexible solutions your business deserves.
          </p>

          {/* 4. Glassmorphic Search Container */}
          <div className="relative w-full max-w-4xl px-2 sm:px-0">
            <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-primary/20 to-secondary/20 blur-xl transition-opacity group-hover:opacity-100" />
            <div className="relative rounded-3xl border border-white/20 bg-card/60 p-2 lg:shadow-2xl backdrop-blur-md sm:p-3">
              <SearchBar variant="hero" onSearch={onSearch} />
            </div>
          </div>

          {/* 5. Clean, Modern Stats */}
          <div className="mt-16 grid grid-cols-2 gap-8 divide-x divide-border/50 sm:mt-24 sm:flex sm:items-center sm:justify-center sm:gap-16 sm:divide-x">
            <StatItem value="500+" label="Premium Spaces" />
            <StatItem value="50+" label="Cities Covered" className="pl-8" />
            <StatItem value="10K+" label="Happy Members" className="hidden border-none pl-8 sm:block" />
          </div>
        </div>
      </div>
    </section>
  );
};

const StatItem = ({ value, label, className = "" }: { value: string; label: string; className?: string }) => (
  <div className={`flex flex-col items-center text-center transition-transform hover:scale-105 ${className}`}>
    <div className="text-3xl font-black tracking-tighter text-foreground sm:text-4xl">
      {value}
    </div>
    <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80 sm:text-xs">
      {label}
    </div>
  </div>
);

export default HeroSection;