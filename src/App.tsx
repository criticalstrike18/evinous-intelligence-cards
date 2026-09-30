import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { UploadModal } from './components/UploadModal';
import { LiveDeskPage } from './pages/LiveDeskPage';
import { RunsArchivePage } from './pages/RunsArchivePage';
import { useTheme } from './hooks/useTheme';
import {
  fetchAllRuns,
  saveRun,
  updateRunLabels,
  sanitizeCards,
  sortRunsLatestFirst,
} from './lib/database';
import type { RunRecord } from './types/card';
import { seedCards } from './data/seed_cards';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [liveCardCount, setLiveCardCount] = useState<number>(0);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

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

  // Upload Run Handler
  const handleUploadSuccess = async (newRun: RunRecord) => {
    await saveRun(newRun);
    setRuns((prev) => sortRunsLatestFirst([newRun, ...prev.filter((r) => r.id !== newRun.id)]));
    setActiveRunId(newRun.id);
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
      {/* Top Navbar with Route Navigation Tabs & Live Status */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenUpload={() => setIsUploadOpen(true)}
        runCount={runs.length}
        liveCardCount={liveCardCount}
        isLiveConnected={isLiveConnected}
      />

      {/* Primary Routes: / (Live Daily Desk) vs /runs (Historical Archive) */}
      <Routes>
        <Route
          path="/"
          element={
            <LiveDeskPage
              onLiveCountChange={setLiveCardCount}
              onLiveStatusChange={setIsLiveConnected}
            />
          }
        />
        <Route
          path="/runs"
          element={
            <RunsArchivePage
              runs={runs}
              activeRunId={activeRunId}
              onSelectRun={setActiveRunId}
              onUpdateLabels={handleUpdateLabels}
              isLoading={isLoading}
            />
          }
        />
        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Unified Footer */}
      <footer className="border-t border-border/60 py-4 px-4 sm:px-6 lg:px-8 text-center text-xs text-muted-foreground mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Evinous Intelligence Desk • High-Density Synthesis Engine</p>
          <p className="font-mono text-[11px] text-muted-foreground/80">
            Cycle Boundary: <span className="text-foreground">7:00 PM IST (13:30 UTC)</span> • Dual-Mode Serving
          </p>
        </div>
      </footer>

      {/* Upload Run Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}
