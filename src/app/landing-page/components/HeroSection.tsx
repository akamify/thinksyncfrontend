'use client';
import SearchBar from '@/components/common/SearchBar';
import Icon from '@/components/ui/AppIcon';

interface HeroSectionProps {
  onSearch?: (query: string, location: string) => void;
}

const HeroSection = ({ onSearch }: HeroSectionProps) => {
  return (
    <section className="relative overflow-hidden bg-background px-4 py-16 sm:py-24 md:py-32 lg:py-10">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
        <div className="absolute top-0 -right-4 w-72 h-72 bg-secondary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-accent/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '32px 32px' }} />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="text-center">
          {/* Slick Badge */}
          <div className="mb-6 inline-flex items-center space-x-2 rounded-full border border-primary/10 bg-primary/5 px-4 py-1.5 backdrop-blur-md transition-all hover:bg-primary/10">
            <Icon name="SparklesIcon" size={14} className="text-primary" variant="solid" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary sm:text-xs">
              India's Premier Marketplace
            </span>
          </div>

          {/* Heading with better scale */}
          <h1 className="mx-auto mb-6 max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
            Find Your Perfect 
            <span className="block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Workspace Solution
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl px-4 text-base leading-relaxed text-muted-foreground sm:mb-14 sm:text-lg md:text-xl">
            Discover premium co-working spaces. From hourly passes to corporate plans, 
            we find the flexible solutions your business deserves.
          </p>

          {/* Centered Search Bar */}
          <div className="mx-auto mb-6 max-w-5xl px-2">
            <SearchBar variant="hero" onSearch={onSearch} />
          </div>

          {/* Glassmorphism Stats */}
          <div className="inline-flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg sm:gap-12 sm:p-8">
            <StatItem value="500+" label="Premium Spaces" />
            <div className="hidden h-12 w-px bg-border/50 sm:block" />
            <StatItem value="50+" label="Cities Covered" />
            <div className="hidden h-12 w-px bg-border/50 sm:block" />
            <StatItem value="10K+" label="Happy Members" />
          </div>
        </div>
      </div>
    </section>
  );
};

const StatItem = ({ value, label }: { value: string; label: string }) => (
  <div className="text-center">
    <div className="mb-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{value}</div>
    <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs">{label}</div>
  </div>
);

export default HeroSection;