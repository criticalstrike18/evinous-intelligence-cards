import React, { useRef, useState, useEffect, useCallback } from 'react';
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll, categories]);

  return (
    <div className="relative w-full overflow-hidden">
      {/* Dynamic left fade cue when scrolled */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-background to-transparent z-10 transition-opacity" />
      )}

      {/* Scrollable category pills container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar scroll-smooth"
      >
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

      {/* Dynamic right fade cue when more categories exist off-screen */}
      {canScrollRight && (
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10 transition-opacity" />
      )}
    </div>
  );
};
