import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { DateCycleSelector } from '../components/DateCycleSelector';
import { CategoryFilter } from '../components/CategoryFilter';
import { CardItem } from '../components/CardItem';
import { CardSpotlight } from '../components/CardSpotlight';
import { DeepAnalysisModal } from '../components/DeepAnalysisModal';
import { fetchAmperePreviewCards } from '../lib/ampereApi';
import { getISTCycleKey, getCurrentISTCycleKey } from '../lib/dateUtils';
import {
  getCardCategory,
  getCardHeadline,
  getCardTakeaways,
  sanitizeCards,
} from '../lib/database';
import { seedCards } from '../data/seed_cards';
import type { IntelligenceCard } from '../types/card';
import { Search, X, Sparkles, FilterX, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';

interface LiveDeskPageProps {
  onLiveCountChange?: (count: number) => void;
  onLiveStatusChange?: (connected: boolean) => void;
}

export const LiveDeskPage: React.FC<LiveDeskPageProps> = ({
  onLiveCountChange,
  onLiveStatusChange,
}) => {
  const [allCards, setAllCards] = useState<IntelligenceCard[]>([]);
  const [activeCycle, setActiveCycle] = useState<string>(getCurrentISTCycleKey());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(true);
  const [lastFetchedAt, setLastFetchedAt] = useState<Date | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Modals state
  const [spotlightIndex, setSpotlightIndex] = useState<number | null>(null);
  const [deepAnalysisCard, setDeepAnalysisCard] = useState<IntelligenceCard | null>(null);

  // Keyboard shortcut: Cmd+K or / to focus search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const isTyping = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '');
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Fetch cards from Manager Ampere preview API
  const loadPreviewCards = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    setFetchError(null);

    try {
      const resp = await fetchAmperePreviewCards({ limit: 200 });

      if (resp.success && resp.cards.length > 0) {
        setAllCards(resp.cards);
        setIsLiveConnected(true);
        setLastFetchedAt(new Date());
        onLiveCountChange?.(resp.cards.length);
        onLiveStatusChange?.(true);
      } else {
        // Fallback: If Ampere instance has no unpublished cards or is temporarily offline,
        // use seed cards distributed across 7 PM IST cycles (today vs yesterday)
        setIsLiveConnected(false);
        setFetchError(
          resp.error || 'No unpublished cards currently in SYNTHESIZED state from Manager Ampere'
        );
        onLiveStatusChange?.(false);

        const currentCycle = getCurrentISTCycleKey();
        const [y, m, d] = currentCycle.split('-').map(Number);
        const yestDate = new Date(Date.UTC(y, m - 1, d - 1));

        // Distribute seed cards across Today and Yesterday cycles
        const fallback = sanitizeCards(seedCards).map((card, idx) => {
          // Half for today's cycle (after 7 PM yesterday or before 7 PM today)
          // Half for yesterday's cycle
          const isTodayCycle = idx % 2 === 0;
          const assignedTimestamp = isTodayCycle
            ? new Date(Date.UTC(y, m - 1, d, 8, 30, 0)).toISOString() // 8:30 AM UTC = 2:00 PM IST (same day)
            : new Date(Date.UTC(yestDate.getUTCFullYear(), yestDate.getUTCMonth(), yestDate.getUTCDate(), 5, 0, 0)).toISOString();

          return {
            ...card,
            rank: idx + 1,
            synthesized_at: assignedTimestamp,
            created_at: assignedTimestamp,
          };
        });

        setAllCards(fallback);
        onLiveCountChange?.(fallback.length);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setIsLiveConnected(false);
      setFetchError(msg);
      onLiveStatusChange?.(false);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [onLiveCountChange, onLiveStatusChange]);

  useEffect(() => {
    loadPreviewCards();
  }, [loadPreviewCards]);

  // Group cards into 7 PM IST Daily Cycles
  const { cycleGroups, availableCycles, cycleCounts } = useMemo(() => {
    const groups: Record<string, IntelligenceCard[]> = {};
    const counts: Record<string, number> = {};

    allCards.forEach((card) => {
      const timestamp = card.synthesized_at || card.created_at || card.updated_at;
      const cycleKey = getISTCycleKey(timestamp);
      if (!groups[cycleKey]) {
        groups[cycleKey] = [];
      }
      groups[cycleKey].push(card);
      counts[cycleKey] = (counts[cycleKey] || 0) + 1;
    });

    const sortedCycles = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    // Ensure current cycle is always in the list even if 0 cards yet
    const currentKey = getCurrentISTCycleKey();
    if (!sortedCycles.includes(currentKey)) {
      sortedCycles.unshift(currentKey);
      counts[currentKey] = counts[currentKey] || 0;
      groups[currentKey] = groups[currentKey] || [];
    }

    return {
      cycleGroups: groups,
      availableCycles: sortedCycles,
      cycleCounts: counts,
    };
  }, [allCards]);

  // Set active cycle if current active is invalid
  useEffect(() => {
    if (!availableCycles.includes(activeCycle) && availableCycles.length > 0) {
      setActiveCycle(availableCycles[0]);
    }
  }, [availableCycles, activeCycle]);

  // Cards in active cycle, ordered by rank ascending (#1, #2, #3...)
  const activeCycleCards = useMemo(() => {
    const cards = cycleGroups[activeCycle] || [];
    return [...cards].sort((a, b) => {
      const rankA = a.rank ?? 999;
      const rankB = b.rank ?? 999;
      if (rankA !== rankB) return rankA - rankB;
      const heatA = a.heat_score ?? 0;
      const heatB = b.heat_score ?? 0;
      return heatB - heatA;
    });
  }, [cycleGroups, activeCycle]);

  // Category counts within active cycle
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    activeCycleCards.forEach((c) => {
      const cat = getCardCategory(c);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [activeCycleCards]);

  // Categories list for active cycle
  const categoriesList = useMemo(() => {
    return Object.keys(categoryCounts).sort();
  }, [categoryCounts]);

  // Filtered cards based on Category and Search Query
  const filteredCards = useMemo(() => {
    return activeCycleCards.filter((card) => {
      // Category match
      if (selectedCategory && getCardCategory(card) !== selectedCategory) {
        return false;
      }
      // Comprehensive Search match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const headline = getCardHeadline(card).toLowerCase();
        const category = getCardCategory(card).toLowerCase();
        const archetype = (card.archetype || '').toLowerCase();
        const author = (card.lead_author || '').toLowerCase();
        const takeaways = getCardTakeaways(card).join(' ').toLowerCase();
        const deepTakeaways = (
          card.mode_2_deep_analytical_dossier?.executive_takeaways ||
          card.mode_2_deep_analytical_dossier?.key_takeaways ||
          []
        ).join(' ').toLowerCase();

        return (
          headline.includes(query) ||
          category.includes(query) ||
          archetype.includes(query) ||
          author.includes(query) ||
          takeaways.includes(query) ||
          deepTakeaways.includes(query)
        );
      }
      return true;
    });
  }, [activeCycleCards, selectedCategory, searchQuery]);

  // Spotlight Handlers
  const handleOpenSpotlight = (_card: IntelligenceCard, index: number) => {
    setSpotlightIndex(index);
  };

  const handleNextSpotlight = () => {
    if (spotlightIndex !== null) {
      setSpotlightIndex((prev) => (prev !== null && prev < filteredCards.length - 1 ? prev + 1 : prev));
    }
  };

  const handlePrevSpotlight = () => {
    if (spotlightIndex !== null) {
      setSpotlightIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
    }
  };

  const handleCloseSpotlight = () => {
    setSpotlightIndex(null);
  };

  // Deep Analysis Handlers
  const handleOpenDeepAnalysis = (card: IntelligenceCard) => {
    setSpotlightIndex(null);
    setDeepAnalysisCard(card);
  };

  const handleCloseDeepAnalysis = () => {
    setDeepAnalysisCard(null);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Fallback Notice Banner if Ampere is unreachable */}
      {!isLiveConnected && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="truncate">
              <strong>Preview Notice:</strong> Manager Ampere preview endpoint ({import.meta.env.VITE_AMPERE_API_URL || '/api/v1'}) is not reachable. Showing fallback synthesis cards organized by 7 PM IST cycle.
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => loadPreviewCards(true)}
            className="h-7 text-xs px-2.5 rounded-lg border-amber-500/40 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 cursor-pointer shrink-0"
          >
            Retry Connection
          </Button>
        </div>
      )}

      {/* Date Cycle Selector Header (7 PM IST 24-Hour Day Breakup) */}
      <DateCycleSelector
        availableCycles={availableCycles}
        activeCycle={activeCycle}
        onSelectCycle={(cycle) => {
          setActiveCycle(cycle);
          setSelectedCategory(null);
        }}
        totalCardsInCycle={activeCycleCards.length}
        cycleCounts={cycleCounts}
        onRefresh={() => loadPreviewCards(true)}
        isRefreshing={isRefreshing}
        isLiveConnected={isLiveConnected}
        lastFetchedAt={lastFetchedAt}
        errorMessage={fetchError}
      />

      {/* Categories Bar & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
        {/* Horizontal Scrollable Categories Filter Bar */}
        <div className="min-w-0 flex-1">
          <CategoryFilter
            categories={categoriesList}
            categoryCounts={categoryCounts}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            totalCards={activeCycleCards.length}
          />
        </div>

        {/* Search Input Bar with Keyboard Shortcut Badge */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search headline, entity, dossier..."
            className="w-full pl-8 pr-14 h-8 text-xs rounded-lg border border-border/70 bg-card text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-1 focus:ring-ring transition-colors shadow-2xs"
          />
          {searchQuery ? (
            <button
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-0.5 rounded"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center gap-0.5 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-5 select-none rounded border border-border/70 bg-muted/60 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              <span className="text-[10px]">⌘</span>K
            </kbd>
          )}
        </div>
      </div>

      {/* Active Filter Summary State */}
      {(selectedCategory || searchQuery) && (
        <div className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-muted/40 border border-border/60 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-foreground">Active Filter:</span>
            {selectedCategory && (
              <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
                {selectedCategory}
              </span>
            )}
            {searchQuery && (
              <span className="px-2 py-0.5 rounded bg-muted text-foreground font-mono">
                &ldquo;{searchQuery}&rdquo;
              </span>
            )}
            <span className="text-muted-foreground">
              — showing {filteredCards.length} of {activeCycleCards.length} cards
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedCategory(null);
              setSearchQuery('');
            }}
            className="h-6 text-xs px-2 gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <FilterX className="w-3 h-3" />
            Reset filters
          </Button>
        </div>
      )}

      {/* Cards Grid by Rank */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 rounded-xl border border-border/60 bg-card/50 animate-pulse p-5 space-y-4"
            >
              <div className="flex justify-between">
                <div className="h-5 w-16 bg-muted rounded" />
                <div className="h-5 w-20 bg-muted rounded" />
              </div>
              <div className="h-6 w-3/4 bg-muted rounded" />
              <div className="space-y-2 pt-4">
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-5/6 bg-muted rounded" />
                <div className="h-4 w-4/6 bg-muted rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredCards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCards.map((card, index) => (
            <CardItem
              key={card.card_id || card.story_id || index}
              card={card}
              index={index}
              onOpenSpotlight={() => handleOpenSpotlight(card, index)}
              onOpenDeepAnalysis={() => handleOpenDeepAnalysis(card)}
            />
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center border-dashed border-border flex flex-col items-center justify-center space-y-3">
          <div className="p-3 rounded-full bg-muted/60 text-muted-foreground">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-foreground text-base">No intelligence cards produced for this cycle</h3>
          <p className="text-xs text-muted-foreground max-w-sm">
            Cards synthesized between yesterday 7:00 PM IST and today 7:00 PM IST will automatically appear here ranked by cultural heat score.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedCategory(null);
              setSearchQuery('');
            }}
            className="h-8 text-xs mt-2 cursor-pointer"
          >
            Clear filters
          </Button>
        </Card>
      )}

      {/* Modals */}
      {spotlightIndex !== null && (
        <CardSpotlight
          cards={filteredCards}
          currentIndex={spotlightIndex}
          isOpen={spotlightIndex !== null}
          onClose={handleCloseSpotlight}
          onNext={handleNextSpotlight}
          onPrev={handlePrevSpotlight}
          onIndexChange={(newIdx) => setSpotlightIndex(newIdx)}
          onOpenDeepAnalysis={handleOpenDeepAnalysis}
        />
      )}

      <DeepAnalysisModal
        card={deepAnalysisCard}
        isOpen={!!deepAnalysisCard}
        onClose={handleCloseDeepAnalysis}
      />
    </main>
  );
};
