'use client';

import Icon from '@/components/ui/AppIcon';

export type SortOption = 'price-low' | 'price-high' | 'rating' | 'distance' | 'availability';

interface SortControlsProps {
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onFilterClick: () => void;
}

const SortControls = ({
  currentSort,
  onSortChange,
  viewMode,
  onViewModeChange,
  onFilterClick,
}: SortControlsProps) => {
  const sortOptions: { value: SortOption; label: string; icon: string }[] = [
    { value: 'price-low', label: 'Price: Low to High', icon: 'ArrowUpIcon' },
    { value: 'price-high', label: 'Price: High to Low', icon: 'ArrowDownIcon' },
    { value: 'rating', label: 'Highest Rated', icon: 'StarIcon' },
    { value: 'distance', label: 'Nearest First', icon: 'MapPinIcon' },
    { value: 'availability', label: 'Most Available', icon: 'CheckCircleIcon' },
  ];

  return (
    <div className="flex flex-col space-y-3 rounded-xl bg-white p-4 shadow-warm-md dark:bg-slate-900 md:flex-row md:items-center md:justify-between md:space-y-0">
      {/* Sort Dropdown */}
      <div className="flex items-center space-x-3">
        <Icon name="AdjustmentsHorizontalIcon" size={20} className="text-muted-foreground" />
        <select
          value={currentSort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="flex-1 rounded-lg border border-border bg-slate-50 px-4 py-2 font-body text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-800 md:flex-initial"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* View Mode & Filter Toggle */}
      <div className="flex items-center space-x-2">
        {/* Mobile Filter Button */}
        <button
          onClick={onFilterClick}
          className="flex items-center space-x-2 rounded-lg border border-border px-4 py-2 font-body text-sm font-medium text-foreground transition-smooth hover:bg-muted md:hidden dark:hover:bg-slate-800"
        >
          <Icon name="FunnelIcon" size={18} />
          <span>Filters</span>
        </button>

        {/* View Mode Toggle */}
        <div className="flex items-center space-x-1 rounded-lg border border-border bg-slate-50 p-1 dark:bg-slate-800">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`rounded-md p-2 transition-smooth ${
              viewMode === 'grid' ?'bg-primary text-primary-foreground shadow-warm-sm' :'text-muted-foreground hover:text-foreground'
            }`}
            aria-label="Grid view"
          >
            <Icon name="Squares2X2Icon" size={18} />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`rounded-md p-2 transition-smooth ${
              viewMode === 'list' ?'bg-primary text-primary-foreground shadow-warm-sm' :'text-muted-foreground hover:text-foreground'
            }`}
            aria-label="List view"
          >
            <Icon name="ListBulletIcon" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SortControls;