import { useState, useEffect, useMemo, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { RunSelector } from './components/RunSelector';
import { CategoryFilter } from './components/CategoryFilter';
import { CardItem } from './components/CardItem';
import { CardSpotlight } from './components/CardSpotlight';
import { DeepAnalysisModal } from './components/DeepAnalysisModal';
import { UploadModal } from './components/UploadModal';
import { useTheme } from './hooks/useTheme';
import { fetchAllRuns, saveRun, updateRunLabels, sanitizeCards, getCardCategory } from './lib/database';
import type { RunRecord, IntelligenceCard } from './types/card';
import { seedCards } from './data/seed_cards';
import { Search, X, Sparkles, FilterX } from 'lucide-react';
import { Card } from './components/ui/card';
import { Button } from './components/ui/button';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Modal states
  const [spotlightIndex, setSpotlightIndex] = useState<number | null>(null);
  const [deepAnalysisCard, setDeepAnalysisCard] = useState<IntelligenceCard | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Global keyboard shortcuts: ⌘K or / to focus search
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

  // Load runs on mount or initialize seed run
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const loaded = await fetchAllRuns();
        if (loaded && loaded.length > 0) {
          setRuns(loaded);
          setActiveRunId(loaded[0].id);
        } else {
          // Pre-seed with dual_mode_intelligence_cards.json
          const sanitized = sanitizeCards(seedCards);
          const categoriesSet = new Set<string>();
          sanitized.forEach((c) => {
            if (c.category) categoriesSet.add(c.category);
          });
          const seedRun: RunRecord = {
            id: 'run_baseline_seed_test_1',
            run_name: 'Baseline Seed Run (dual_mode_intelligence_cards.json)',
            uploaded_at: new Date('2026-09-22T12:00:00Z').toISOString(),
            card_count: sanitized.length,
            categories: Array.from(categoriesSet),
            cards: sanitized,
            source_filename: 'dual_mode_intelligence_cards.json',
            notes: 'Initial test synthesis cards with dual-mode quick read and analytical dossiers',
            labels: ['baseline', 'v1.0'],
          };
          await saveRun(seedRun);
          setRuns([seedRun]);
          setActiveRunId(seedRun.id);
        }
      } catch (err) {
        console.error('Error initializing data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Current active run
  const activeRun = useMemo(() => {
    return runs.find((r) => r.id === activeRunId) || runs[0] || null;
  }, [runs, activeRunId]);

  // Category counts within active run (using standardized getCardCategory)
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!activeRun) return counts;
    activeRun.cards.forEach((c) => {
      const cat = getCardCategory(c);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [activeRun]);

  // Categories list for active run
  const categoriesList = useMemo(() => {
    return Object.keys(categoryCounts).sort();
  }, [categoryCounts]);

  // Filtered cards based on Category and comprehensive Search Query
  const filteredCards = useMemo(() => {
    if (!activeRun) return [];
    return activeRun.cards.filter((card) => {
      // Category match
      if (selectedCategory && getCardCategory(card) !== selectedCategory) {
        return false;
      }
      // Comprehensive Search match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const headline = (card.mode_1_quick_read?.headline || card.canonical_headline || '').toLowerCase();
        const category = getCardCategory(card).toLowerCase();
        const archetype = (card.archetype || '').replace(/_/g, ' ').toLowerCase();
        const author = (card.lead_author || '').toLowerCase();
        const takeaways = (card.mode_1_quick_read?.key_takeaways || []).join(' ').toLowerCase();

        // Deep dossier context
        const dossier = card.mode_2_deep_analytical_dossier;
        const deepTakeaways = (dossier?.key_takeaways || []).join(' ').toLowerCase();
        const triad = [
          ...(dossier?.perspective_triad?.trade_anchor || []),
          ...(dossier?.perspective_triad?.expert_insider || []),
          ...(dossier?.perspective_triad?.public_practitioner || []),
        ].join(' ').toLowerCase();
        const strategicContext = (dossier?.strategic_context || '').toLowerCase();
        const downstreamImpact = (dossier?.downstream_impact || '').toLowerCase();

        return (
          headline.includes(query) ||
          category.includes(query) ||
          archetype.includes(query) ||
          author.includes(query) ||
          takeaways.includes(query) ||
          deepTakeaways.includes(query) ||
          triad.includes(query) ||
          strategicContext.includes(query) ||
          downstreamImpact.includes(query)
        );
      }
      return true;
    });
  }, [activeRun, selectedCategory, searchQuery]);

  // Spotlight Handlers
  const handleOpenSpotlight = (_card: IntelligenceCard, index: number) => {
    setSpotlightIndex(index);
  };

  const handleNextSpotlight = () => {
    if (spotlightIndex !== null && activeRun) {
      setSpotlightIndex((prev) => (prev !== null && prev < activeRun.cards.length - 1 ? prev + 1 : prev));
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

  // Deep Analysis Handlers (Closes Spotlight to prevent modal stacking & Escape collision)
  const handleOpenDeepAnalysis = (card: IntelligenceCard) => {
    setSpotlightIndex(null);
    setDeepAnalysisCard(card);
  };

  const handleCloseDeepAnalysis = () => {
    setDeepAnalysisCard(null);
  };

  // Upload Run Handler
  const handleUploadSuccess = async (newRun: RunRecord) => {
    await saveRun(newRun);
    setRuns((prev) => [newRun, ...prev]);
    setActiveRunId(newRun.id);
    setSelectedCategory(null);
  };

  // Update Run Labels Handler
  const handleUpdateLabels = async (runId: string, labels: string[]) => {
    await updateRunLabels(runId, labels);
    setRuns((prev) =>
      prev.map((r) => (r.id === runId ? { ...r, labels } : r))
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors flex flex-col font-sans selection:bg-primary/20">
      {/* Top Navbar */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenUpload={() => setIsUploadOpen(true)}
        runCount={runs.length}
      />

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Active Run Selector & Labels Header */}
        {activeRun && (
          <RunSelector
            runs={runs}
            activeRunId={activeRunId}
            onSelectRun={(id) => {
              setActiveRunId(id);
              setSelectedCategory(null);
            }}
            onUpdateLabels={handleUpdateLabels}
          />
        )}

        {/* Toolbar: Category Filters and Search */}
        {activeRun && (
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
            {/* Category Filter pills */}
            <div className="flex-1 overflow-x-auto min-w-0">
              <CategoryFilter
                categories={categoriesList}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                totalCards={activeRun.cards.length}
                categoryCounts={categoryCounts}
              />
            </div>

            {/* Search Input with Keyboard Shortcut & Focus Ring Glow */}
            <div className="relative w-full md:w-80 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                    searchInputRef.current?.blur();
                  }
                }}
                placeholder="Search headline, source, topics..."
                className="w-full h-8 pl-9 pr-12 rounded-lg border border-input bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/60 transition-all shadow-2xs"
              />
              {searchQuery ? (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-0.5"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:flex items-center gap-0.5">
                  <kbd className="text-[10px] font-mono font-medium text-muted-foreground/70 bg-muted/60 border border-border/80 px-1.5 py-0.2 rounded">
                    ⌘K
                  </kbd>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-64 p-5 flex flex-col justify-between bg-muted/20">
                <div className="space-y-3">
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                  <div className="h-6 bg-muted rounded w-4/5"></div>
                  <div className="h-3 bg-muted rounded w-full"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                </div>
                <div className="h-8 bg-muted rounded w-full"></div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty Search Results with Editorial Suggestion Chips */}
        {!isLoading && filteredCards.length === 0 && (
          <Card className="p-10 sm:p-14 text-center flex flex-col items-center justify-center space-y-4 border-dashed bg-card/60">
            <div className="p-3.5 rounded-2xl bg-muted/70 text-muted-foreground ring-8 ring-muted/30">
              <FilterX className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-foreground">
                No Matching Intelligence Cards
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                No cards matched your filter criteria &quot;{searchQuery || selectedCategory}&quot;.
              </p>
            </div>

            {/* Quick Category Suggestion Chips */}
            {categoriesList.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 max-w-lg">
                {categoriesList.slice(0, 5).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSearchQuery('');
                    }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/60 transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 flex-wrap justify-center">
              {searchQuery && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchQuery('')}
                  className="text-xs h-8 cursor-pointer"
                >
                  Clear search
                </Button>
              )}
              {selectedCategory && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs h-8 cursor-pointer"
                >
                  Show all categories
                </Button>
              )}
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory(null);
                }}
                className="text-xs h-8 cursor-pointer"
              >
                Reset all filters
              </Button>
            </div>
          </Card>
        )}

        {/* Dual-Mode Intelligence Cards Grid */}
        {!isLoading && filteredCards.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {filteredCards.map((card, index) => (
              <CardItem
                key={card.story_id || index}
                card={card}
                index={index}
                onOpenCard={handleOpenSpotlight}
                onOpenDeepAnalysis={handleOpenDeepAnalysis}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-border mt-auto py-5 bg-background text-muted-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="font-medium text-foreground">Evinous Dual-Mode Intelligence System</span>
          </div>
          <div>
            <span>Synthesizing breaking cultural signals, trade reporting, and audience sentiment</span>
          </div>
        </div>
      </footer>

      {/* Spotlight Carousel Modal */}
      {activeRun && (
        <CardSpotlight
          cards={activeRun.cards}
          currentIndex={spotlightIndex ?? 0}
          isOpen={spotlightIndex !== null}
          onClose={handleCloseSpotlight}
          onNext={handleNextSpotlight}
          onPrev={handlePrevSpotlight}
          onOpenDeepAnalysis={handleOpenDeepAnalysis}
        />
      )}

      {/* Deep Analytical Dossier Modal */}
      <DeepAnalysisModal
        card={deepAnalysisCard}
        isOpen={deepAnalysisCard !== null}
        onClose={handleCloseDeepAnalysis}
      />

      {/* Upload Run Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}
