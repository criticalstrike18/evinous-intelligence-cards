import React from 'react';
import { Button } from './ui/button';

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
    <div className="relative w-full overflow-hidden">
      {/* Scrollable category pills container */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar scroll-smooth">
        <Button
          variant={selectedCategory === null ? 'default' : 'outline'}
          size="sm"
          onClick={() => onSelectCategory(null)}
          className={`h-8 text-xs shrink-0 cursor-pointer rounded-lg px-3 transition-all ${
            selectedCategory === null
              ? 'font-semibold shadow-xs'
              : 'font-medium text-muted-foreground hover:text-foreground border-border/70 hover:bg-muted/40'
          }`}
        >
          <span>All Categories</span>
          <span
            className={`ml-1.5 font-mono tabular-nums text-[11px] px-1.5 py-0.2 rounded-full ${
              selectedCategory === null
                ? 'bg-primary-foreground/20 text-primary-foreground'
                : 'bg-muted/80 text-muted-foreground'
            }`}
          >
            {totalCards}
          </span>
        </Button>

        {categories.map((cat) => {
          const count = categoryCounts[cat] || 0;
          const isActive = selectedCategory === cat;
          return (
            <Button
              key={cat}
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSelectCategory(cat)}
              className={`h-8 text-xs shrink-0 cursor-pointer rounded-lg px-3 transition-all ${
                isActive
                  ? 'font-semibold shadow-xs'
                  : 'font-medium text-muted-foreground hover:text-foreground border-border/70 hover:bg-muted/40'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`ml-1.5 font-mono tabular-nums text-[11px] px-1.5 py-0.2 rounded-full ${
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-muted/80 text-muted-foreground'
                }`}
              >
                {count}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
};
