import React from 'react';

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  totalCards: number;
  categoryCounts: Record<string, number>;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  totalCards,
  categoryCounts,
}) => {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none no-scrollbar">
      <button
        onClick={() => onSelectCategory(null)}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
          selectedCategory === null
            ? 'bg-slate-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
            : 'bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 dark:text-zinc-300'
        }`}
      >
        All Categories ({totalCards})
      </button>

      {categories.map((cat) => {
        const count = categoryCounts[cat] || 0;
        const isActive = selectedCategory === cat;
        return (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              isActive
                ? 'bg-slate-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 dark:text-zinc-300'
            }`}
          >
            {cat} ({count})
          </button>
        );
      })}
    </div>
  );
};
