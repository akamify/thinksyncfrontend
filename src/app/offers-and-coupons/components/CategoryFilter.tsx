'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface Category {
  id: string;
  label: string;
  icon: string;
  count: number;
}

interface CategoryFilterProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function CategoryFilter({
  categories,
  activeCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    return (
      <div className="rounded-xl bg-card p-6 shadow-warm-md">
        <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
          Offer Categories
        </h3>
        <div className="space-y-2">
          {categories.map((category) => (
            <button
              key={category.id}
              className={`flex w-full items-center justify-between rounded-lg px-4 py-3 font-body text-sm font-medium transition-smooth ${
                activeCategory === category.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  name={category.icon as any}
                  size={20}
                  className={activeCategory === category.id ? 'text-primary-foreground' : 'text-muted-foreground'}
                />
                <span>{category.label}</span>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 font-caption text-xs ${
                  activeCategory === category.id
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-primary/10 text-primary'
                }`}
              >
                {category.count}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-card p-6 shadow-warm-md">
      <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
        Offer Categories
      </h3>
      <div className="space-y-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`flex w-full items-center justify-between rounded-lg px-4 py-3 font-body text-sm font-medium transition-smooth hover:scale-[0.98] ${
              activeCategory === category.id
                ? 'bg-primary text-primary-foreground shadow-warm-sm'
                : 'bg-muted text-foreground hover:bg-muted/80'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Icon
                name={category.icon as any}
                size={20}
                className={activeCategory === category.id ? 'text-primary-foreground' : 'text-muted-foreground'}
              />
              <span>{category.label}</span>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 font-caption text-xs ${
                activeCategory === category.id
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-primary/10 text-primary'
              }`}
            >
              {category.count}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}