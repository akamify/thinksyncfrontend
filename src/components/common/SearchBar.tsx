'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';

const SearchBar = ({ variant = 'hero', className = '', onSearch }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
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
      className={`w-full overflow-hidden rounded-2xl border border-border/50 bg-card/80 p-2 shadow-2xl backdrop-blur-xl transition-all focus-within:border-primary/30 sm:p-3 ${className}`}
    >
      <div className="flex flex-col md:flex-row md:items-center">
        {/* Search Input */}
        <div className="group relative flex-1 px-4 py-2 sm:py-3">
          <div className="flex items-center space-x-3">
            <Icon name="MagnifyingGlassIcon" size={20} className="text-primary" />
            <div className="flex flex-col text-left">
              <span className="hidden text-[10px] font-bold uppercase text-muted-foreground md:block">Looking for</span>
              <input
                type="text"
                placeholder="Office, desk, meeting..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="hidden h-10 w-px bg-border/50 md:block" />

        {/* Location Input */}
        <div className="group relative flex-1 px-4 py-2 sm:py-3">
          <div className="flex items-center space-x-3">
            <Icon name="MapPinIcon" size={20} className="text-primary" />
            <div className="flex flex-col text-left">
              <span className="hidden text-[10px] font-bold uppercase text-muted-foreground md:block">Location</span>
              <input
                type="text"
                placeholder="Select City"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-transparent font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="mt-2 flex w-full items-center justify-center space-x-2 rounded-xl bg-primary py-4 px-8 font-bold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.98] md:mt-0 md:w-auto"
        >
          <Icon name="MagnifyingGlassIcon" size={20} variant="solid" className="text-white" />
          <span>Search</span>
        </button>
      </div>
    </form>
  );
};

export default SearchBar;