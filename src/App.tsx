import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { RunSelector } from './components/RunSelector';
import { CategoryFilter } from './components/CategoryFilter';
import { CardItem } from './components/CardItem';
import { CardSpotlight } from './components/CardSpotlight';
import { DeepAnalysisModal } from './components/DeepAnalysisModal';
import { UploadModal } from './components/UploadModal';
import { useTheme } from './hooks/useTheme';
import { fetchAllRuns, saveRun, deleteRun, sanitizeCards } from './lib/database';
import type { RunRecord, IntelligenceCard } from './types/card';
import { seedCards } from './data/seed_cards';
import { Search } from 'lucide-react';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [spotlightIndex, setSpotlightIndex] = useState<number | null>(null);
  const [deepAnalysisCard, setDeepAnalysisCard] = useState<IntelligenceCard | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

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

  // Category counts within active run
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!activeRun) return counts;
    activeRun.cards.forEach((c) => {
      const cat = c.category || 'General';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [activeRun]);

  // Categories list for active run
  const categoriesList = useMemo(() => {
    return Object.keys(categoryCounts).sort();
  }, [categoryCounts]);

  // Filtered cards based on Category and Search Query
  const filteredCards = useMemo(() => {
    if (!activeRun) return [];
    return activeRun.cards.filter((card) => {
      // Category match
      if (selectedCategory && card.category !== selectedCategory) {
        return false;
      }
      // Search match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const headline = (card.mode_1_quick_read?.headline || card.canonical_headline || '').toLowerCase();
        const category = (card.category || '').toLowerCase();
        const author = (card.lead_author || '').toLowerCase();
        return headline.includes(query) || category.includes(query) || author.includes(query);
      }
      return true;
    });
  }, [activeRun, selectedCategory, searchQuery]);

  // Spotlight Handlers
  const handleOpenSpotlight = (_card: IntelligenceCard, index: number) => {
    setSpotlightIndex(index);
  };

  const handleNextSpotlight = () => {
    if (spotlightIndex !== null && spotlightIndex < filteredCards.length - 1) {
      setSpotlightIndex(spotlightIndex + 1);
    }
  };

  const handlePrevSpotlight = () => {
    if (spotlightIndex !== null && spotlightIndex > 0) {
      setSpotlightIndex(spotlightIndex - 1);
    }
  };

  const handleCloseSpotlight = () => {
    setSpotlightIndex(null);
  };

  // Deep Analysis Handlers
  const handleOpenDeepAnalysis = (card: IntelligenceCard, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setDeepAnalysisCard(card);
  };

  // Upload Run Success Handler
  const handleUploadSuccess = async (newRun: RunRecord) => {
    await saveRun(newRun);
    setRuns((prev) => [newRun, ...prev.filter((r) => r.id !== newRun.id)]);
    setActiveRunId(newRun.id);
    setSelectedCategory(null);
    setSearchQuery('');
  };

  // Delete Run Handler
  const handleDeleteRun = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteRun(id);
    setRuns((prev) => {
      const remaining = prev.filter((r) => r.id !== id);
      if (activeRunId === id && remaining.length > 0) {
        setActiveRunId(remaining[0].id);
      }
      return remaining;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0c] text-slate-900 dark:text-zinc-100 transition-colors flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenUpload={() => setIsUploadOpen(true)}
        runCount={runs.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Run Selector */}
        {runs.length > 0 && (
          <RunSelector
            runs={runs}
            activeRunId={activeRunId}
            onSelectRun={(id) => {
              setActiveRunId(id);
              setSelectedCategory(null);
            }}
            onDeleteRun={handleDeleteRun}
          />
        )}

        {/* Filters and Search Row */}
        {activeRun && (
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2">
            {/* Category Filter pills */}
            <div className="flex-1 overflow-x-auto">
              <CategoryFilter
                categories={categoriesList}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                totalCards={activeRun.cards.length}
                categoryCounts={categoryCounts}
              />
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
              <input
                type="text"
                placeholder="Search cards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#121215] border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-100 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* Cards Grid */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm">Loading intelligence run...</p>
          </div>
        ) : filteredCards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredCards.map((card, idx) => (
              <CardItem
                key={card.story_id || idx}
                card={card}
                index={idx}
                onOpenCard={handleOpenSpotlight}
                onOpenDeepAnalysis={handleOpenDeepAnalysis}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 p-8">
            <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">
              No intelligence cards found matching your query.
            </p>
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                Clear category filter
              </button>
            )}
          </div>
        )}

      </main>

      {/* Centered Swipe Spotlight Modal */}
      <CardSpotlight
        cards={filteredCards}
        currentIndex={spotlightIndex ?? 0}
        isOpen={spotlightIndex !== null}
        onClose={handleCloseSpotlight}
        onNext={handleNextSpotlight}
        onPrev={handlePrevSpotlight}
        onOpenDeepAnalysis={(card) => {
          setSpotlightIndex(null);
          setDeepAnalysisCard(card);
        }}
      />

      {/* Deep Analysis Dossier Modal */}
      <DeepAnalysisModal
        card={deepAnalysisCard}
        isOpen={Boolean(deepAnalysisCard)}
        onClose={() => setDeepAnalysisCard(null)}
      />

      {/* Record/Upload Run Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}
