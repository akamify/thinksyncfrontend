'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '@/components/ui/AppIcon';

interface FilterPanelProps {
  onFilterChange: (filters: FilterState) => void;
  resultCount: number;
  isOpen: boolean;
  onClose: () => void;
}

export interface FilterState {
  priceRange: [number, number];
  amenities: string[];
  rating: number;
  spaceType: string[];
  capacity: number;
}

const FilterPanel = ({ onFilterChange, resultCount, isOpen, onClose }: FilterPanelProps) => {
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 10000],
    amenities: [],
    rating: 0,
    spaceType: [],
    capacity: 1,
  });

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const amenitiesList = [
    { id: 'wifi', label: 'High-Speed WiFi' },
    { id: 'ac', label: 'Air Conditioning' },
    { id: 'coffee', label: 'Coffee/Tea' },
    { id: 'print', label: 'Printing' },
    { id: 'parking', label: 'Parking' },
    { id: 'meeting', label: 'Meeting Rooms' },
    { id: 'phone', label: 'Phone Booths' },
    { id: 'lockers', label: 'Lockers' },
    { id: 'kitchen', label: 'Kitchen' },
    { id: 'reception', label: 'Reception' },
  ];

  const spaceTypes = [
    'Hot Desk', 'Dedicated Desk', 'Private Office', 
    'Meeting Room', 'Conference Room', 'Event Space'
  ];

  // --- Handlers (Logic remains mostly the same, just cleaner) ---
  const updateFilters = (newFilters: FilterState) => {
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const toggleArrayItem = (key: keyof FilterState, value: string) => {
    // @ts-ignore
    const currentArray = filters[key] as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter((item) => item !== value)
      : [...currentArray, value];
    updateFilters({ ...filters, [key]: newArray });
  };

  const handlePriceChange = (index: number, value: number) => {
    const newRange = [...filters.priceRange] as [number, number];
    newRange[index] = value;
    updateFilters({ ...filters, priceRange: newRange });
  };

  const handleReset = () => {
    const resetFilters: FilterState = {
      priceRange: [0, 10000],
      amenities: [],
      rating: 0,
      spaceType: [],
      capacity: 1,
    };
    updateFilters(resetFilters);
  };

  // --- UI Sub-Components ---

  const SectionHeader = ({ title }: { title: string }) => (
    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
      {title}
    </h4>
  );

  const FilterContent = () => (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Filters</h3>
        <button 
          onClick={handleReset}
          className="text-xs font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400"
        >
          Reset All
        </button>
      </div>

      {/* Price Range */}
      <div>
        <SectionHeader title="Price Range (Hourly)" />
        <div className="mb-4 flex items-center gap-4">
          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">₹</span>
            <input
              type="number"
              value={filters.priceRange[0]}
              onChange={(e) => handlePriceChange(0, Number(e.target.value))}
              className="w-full rounded-xl border-slate-200 bg-slate-50 py-2 pl-6 pr-3 text-sm font-semibold text-slate-900 focus:border-primary focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <span className="text-slate-300">-</span>
          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">₹</span>
            <input
              type="number"
              value={filters.priceRange[1]}
              onChange={(e) => handlePriceChange(1, Number(e.target.value))}
              className="w-full rounded-xl border-slate-200 bg-slate-50 py-2 pl-6 pr-3 text-sm font-semibold text-slate-900 focus:border-primary focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>
        {/* Visual Slider Bar */}
        <div className="relative h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
          <div 
            className="absolute h-full rounded-full bg-primary"
            style={{ 
              left: `${(filters.priceRange[0] / 10000) * 100}%`, 
              right: `${100 - (filters.priceRange[1] / 10000) * 100}%` 
            }} 
          />
        </div>
      </div>

      {/* Space Type (Chips) */}
      <div>
        <SectionHeader title="Space Type" />
        <div className="flex flex-wrap gap-2">
          {spaceTypes.map((type) => {
            const isSelected = filters.spaceType.includes(type);
            return (
              <button
                key={type}
                onClick={() => toggleArrayItem('spaceType', type)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-md hover:bg-slate-800 dark:bg-white dark:text-slate-900'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-800'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div>
        <SectionHeader title="Minimum Rating" />
        <div className="flex items-center gap-2 rounded-xl border border-slate-100 p-2 dark:border-slate-800">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => updateFilters({ ...filters, rating: star })}
              className="flex-1 transition-transform hover:scale-110 focus:outline-none"
            >
              <Icon
                name="StarIcon"
                variant="solid"
                className={`mx-auto h-6 w-6 transition-colors ${
                  star <= filters.rating ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Capacity */}
      <div>
        <SectionHeader title="Capacity" />
        <div className="flex items-center gap-3">
          <Icon name="UserGroupIcon" className="text-slate-400" size={20} />
          <input
            type="range"
            min="1"
            max="50"
            value={filters.capacity}
            onChange={(e) => updateFilters({ ...filters, capacity: Number(e.target.value) })}
            className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-100 accent-primary dark:bg-slate-800"
          />
          <span className="w-12 text-right text-sm font-bold text-slate-900 dark:text-white">
            {filters.capacity}+
          </span>
        </div>
      </div>

      {/* Amenities (Grid) */}
      <div>
        <SectionHeader title="Amenities" />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {amenitiesList.map((amenity) => {
            const isSelected = filters.amenities.includes(amenity.label);
            return (
              <label
                key={amenity.id}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg p-2 transition-colors ${
                  isSelected ? 'bg-primary/5 dark:bg-primary/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                  isSelected 
                    ? 'border-primary bg-primary text-white' 
                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                }`}>
                  {isSelected && <Icon name="CheckIcon" size={12} strokeWidth={3} />}
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={isSelected}
                  onChange={() => toggleArrayItem('amenities', amenity.label)}
                />
                <span className={`text-sm ${isSelected ? 'font-medium text-primary' : 'text-slate-600 dark:text-slate-400'}`}>
                  {amenity.label}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop View - Sticky Sidebar */}
      <div className="hidden lg:block">
        <div className="h-full max-h-[calc(100vh-120px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/50 dark:backdrop-blur-xl custom-scrollbar">
          <FilterContent />
        </div>
      </div>

      {/* Mobile View - Slide Up Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm lg:hidden"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-[101] flex h-[85vh] flex-col rounded-t-[2rem] bg-white shadow-2xl dark:bg-slate-900 lg:hidden"
            >
              {/* Drag Handle */}
              <div className="flex items-center justify-center pt-4" onClick={onClose}>
                <div className="h-1.5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                <FilterContent />
              </div>

              {/* Mobile Floating Action Button */}
              <div className="border-t border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <button
                  onClick={onClose}
                  className="w-full rounded-xl bg-slate-900 py-3.5 text-center text-sm font-bold text-white shadow-lg active:scale-[0.98] dark:bg-white dark:text-slate-900"
                >
                  Show {resultCount} Results
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default FilterPanel;