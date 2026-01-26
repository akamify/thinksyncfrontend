import Icon from '@/components/ui/AppIcon';

export default function CategoryFilter({ categories, activeCategory, onCategoryChange }: any) {
  return (
    <div className="flex flex-col gap-4">
      {/* Mobile: Horizontal Pill List */}
      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar lg:hidden">
        {categories.map((cat: any) => (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className={`whitespace-nowrap rounded-full px-6 py-2.5 text-xs font-bold transition-all ${
              activeCategory === cat.id ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-white/5 text-slate-500 border border-slate-200 dark:border-white/10'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Desktop: Modern Sidebar List */}
      <div className="hidden lg:flex flex-col gap-2">
        {categories.map((cat: any) => (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className={`flex items-center justify-between rounded-2xl px-5 py-4 transition-all duration-300 ${
              activeCategory === cat.id 
                ? 'bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-none border border-primary/20 scale-105' 
                : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon name={cat.icon as any} size={20} className={activeCategory === cat.id ? 'text-primary' : 'text-slate-400'} />
              <span className={`text-sm font-bold ${activeCategory === cat.id ? 'text-slate-900 dark:text-white' : ''}`}>
                {cat.label}
              </span>
            </div>
            <span className="text-[10px] font-bold opacity-50">{cat.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}