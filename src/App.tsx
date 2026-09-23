import { useState, useEffect, useMemo, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { RunSelector } from './components/RunSelector';
import { CategoryFilter } from './components/CategoryFilter';
import { CardItem } from './components/CardItem';
import { CardSpotlight } from './components/CardSpotlight';
import { DeepAnalysisModal } from './components/DeepAnalysisModal';
import { UploadModal } from './components/UploadModal';
import { useTheme } from './hooks/useTheme';
import { fetchAllRuns, saveRun, updateRunLabels, sanitizeCards, getCardCategory, sortRunsLatestFirst } from './lib/database';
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
          const sorted = sortRunsLatestFirst(loaded);
          setRuns(sorted);
          setActiveRunId(sorted[0].id);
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
            labels: ['v1.0', 'baseline'],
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
        const archetype = (card.archetype || '').toLowerCase();
        const author = (card.lead_author || '').toLowerCase();
        const takeaways = (card.mode_1_quick_read?.executive_takeaways || card.mode_1_quick_read?.key_takeaways || []).join(' ').toLowerCase();
        const deepTakeaways = (card.mode_2_deep_analytical_dossier?.executive_takeaways || card.mode_2_deep_analytical_dossier?.key_takeaways || []).join(' ').toLowerCase();
        const triad = [
          card.mode_2_deep_analytical_dossier?.core_analytical_triad?.thesis,
          card.mode_2_deep_analytical_dossier?.core_analytical_triad?.antithesis,
          card.mode_2_deep_analytical_dossier?.core_analytical_triad?.synthesis,
        ].filter(Boolean).join(' ').toLowerCase();
        const strategicContext = (card.mode_2_deep_analytical_dossier?.strategic_context || '').toLowerCase();
        const downstreamImpact = (
          card.mode_2_deep_analytical_dossier?.downstream_impact_assessment ||
          card.mode_2_deep_analytical_dossier?.downstream_impact ||
          ''
        ).toLowerCase();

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
    setRuns((prev) => sortRunsLatestFirst([newRun, ...prev.filter((r) => r.id !== newRun.id)]));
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

        {/* Categories Bar & Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          {/* Horizontal Scrollable Categories Filter Bar */}
          <div className="min-w-0 flex-1">
            <CategoryFilter
              categories={categoriesList}
              categoryCounts={categoryCounts}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              totalCards={activeRun?.cards?.length || 0}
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

        {/* Active Filter Summary State (if category or query active) */}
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
                — showing {filteredCards.length} of {activeRun?.cards?.length || 0} cards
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

        {/* Cards Grid or Empty State */}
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
                key={card.story_id || index}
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
            <h3 className="font-semibold text-foreground text-base">No intelligence cards match your criteria</h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              Try selecting another category pill above or clear your search query to see all cards in this run.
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
              Clear all filters
            </Button>
          </Card>
        )}
      </main>

      {/* Footer System Status */}
      <footer className="border-t border-border/60 py-4 px-4 sm:px-6 lg:px-8 text-center text-xs text-muted-foreground mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Evinous Intelligence Desk • High-Density Synthesis Engine</p>
          <p className="font-mono text-[11px] text-muted-foreground/80">
            Active Run: <span className="text-foreground">{activeRun?.run_name || 'None'}</span> ({filteredCards.length} cards)
          </p>
        </div>
      </footer>

      {/* Modals */}
      {spotlightIndex !== null && activeRun && (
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

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}
