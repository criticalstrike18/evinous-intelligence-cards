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
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar scroll-smooth">
      <Button
        variant={selectedCategory === null ? 'default' : 'outline'}
        size="sm"
        onClick={() => onSelectCategory(null)}
        className="h-8 text-xs font-medium shrink-0 cursor-pointer rounded-lg px-3"
      >
        All Categories ({totalCards})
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
            className="h-8 text-xs font-medium shrink-0 cursor-pointer rounded-lg px-3"
          >
            <span>{cat}</span>
            <span className={`ml-1 text-[11px] ${isActive ? 'opacity-80' : 'text-muted-foreground'}`}>
              ({count})
            </span>
          </Button>
        );
      })}
    </div>
  );
};
