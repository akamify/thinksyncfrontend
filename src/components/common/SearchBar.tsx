'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/AppIcon'; // Assuming this is your icon component

const SearchBar = ({ variant = 'hero', className = '', onSearch }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery, location);
    else {
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      if (location) params.set('location', location);
      router.push(`/listings-grid?${params.toString()}`);
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className={`
        relative z-10 w-full max-w-4xl transition-all duration-300 ease-in-out
        ${isFocused ? 'scale-[1.01] shadow-0xl' : 'shadow-sm'} 
        ${className}
      `}
    >
      {/* Main Container */}
      <div className="flex flex-col overflow-hidden rounded-3xl border border-white/20 bg-white/90 p-2 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/90 md:flex-row md:items-center md:rounded-full md:p-2">
        
        {/* --- Input 1: Keyword --- */}
        <div className="group relative flex flex-1 items-center rounded-2xl p-3 transition-colors hover:bg-slate-100/50 dark:hover:bg-white/5 md:rounded-full md:px-6 md:py-3">
          <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <Icon name="MagnifyingGlassIcon" size={18} />
          </div>
          <div className="flex flex-1 flex-col justify-center">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              What
            </label>
            <input
              type="text"
              placeholder="Ex: Modern Office, Desk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full truncate bg-transparent text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none md:text-base"
            />
          </div>
        </div>

        {/* --- Divider (Desktop Only) --- */}
        <div className="hidden h-8 w-px bg-border/60 md:block" />
        <div className="h-px w-full bg-border/60 md:hidden" />

        {/* --- Input 2: Location --- */}
        <div className="group relative flex flex-1 items-center rounded-2xl p-3 transition-colors hover:bg-slate-100/50 dark:hover:bg-white/5 md:rounded-full md:px-6 md:py-3">
          <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <Icon name="MapPinIcon" size={18} />
          </div>
          <div className="flex flex-1 flex-col justify-center">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Where
            </label>
            <input
              type="text"
              placeholder="City, Zip, or Neighborhood"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full truncate bg-transparent text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none md:text-base"
            />
          </div>
        </div>

        {/* --- Search Action --- */}
        <div className="p-2 md:pl-2">
          <button
            type="submit"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 px-6 font-bold text-primary-foreground shadow-lg transition-all duration-300 hover:bg-primary/90 hover:shadow-primary/25 active:scale-95 md:aspect-square md:w-auto md:rounded-full md:p-4"
          >
            <Icon 
              name="MagnifyingGlassIcon" 
              size={22} 
              className="transition-transform duration-300 group-hover:scale-110" 
              variant="solid" 
            />
            <span className="md:hidden">Search Listings</span>
          </button>
        </div>

      </div>
    </form>
  );
};

export default SearchBar;