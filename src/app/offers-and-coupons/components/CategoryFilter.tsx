// components/coupons/CategoryFilter.tsx
import React, { useCallback } from 'react';
import Icon from '@/components/ui/AppIcon';

export interface Category {
  id: string;
  label: string;
  icon?: string;
  count?: number;
}

interface Props {
  categories: Category[];
  activeCategory: string | null;
  onCategoryChange: (id: string) => void;
  /**
   * If true, this component renders the mobile horizontal pill list as well.
   * If your parent already renders a mobile filter, set this to false to avoid duplicates.
   */
  includeMobile?: boolean;
}

export default function CategoryFilter({
  categories,
  activeCategory,
  onCategoryChange,
  includeMobile = true,
}: Props) {
  const handleChange = useCallback((id: string) => onCategoryChange(id), [onCategoryChange]);

  return (
    <div className="flex flex-col gap-4" aria-label="Coupon categories">
      {/* Mobile: Horizontal Pill List */}
      {includeMobile && (
        <nav className="flex gap-2 overflow-x-auto pb-4 no-scrollbar lg:hidden" aria-label="Categories mobile">
          {categories.map((cat) => {
            const selected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleChange(cat.id)}
                aria-pressed={selected}
                className={`whitespace-nowrap rounded-full px-6 py-2.5 text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  selected
                    ? 'bg-primary text-white shadow-lg shadow-primary/30'
                    : 'bg-white dark:bg-white/5 text-slate-500 border border-slate-200 dark:border-white/10'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Desktop: Sidebar */}
      <div className="hidden lg:flex flex-col gap-2" role="list" aria-label="Categories desktop">
        {categories.map((cat) => {
          const selected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleChange(cat.id)}
              role="listitem"
              aria-pressed={selected}
              className={`flex items-center justify-between rounded-2xl px-5 py-4 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                selected
                  ? 'bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-none border border-primary/20 scale-105'
                  : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-3">
                {cat.icon && <Icon name={cat.icon as any} size={20} className={selected ? 'text-primary' : 'text-slate-400'} />}
                <span className={`text-sm font-bold ${selected ? 'text-slate-900 dark:text-white' : ''}`}>{cat.label}</span>
              </div>
              <span className="text-[10px] font-bold opacity-50">{cat.count ?? 0}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}