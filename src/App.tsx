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
import { archivedRuns, LIVE_RECENT_RUN_LIMIT } from './data/archived_runs';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [liveCardCount, setLiveCardCount] = useState<number>(0);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Load runs on mount or initialize archived production runs
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const loaded = await fetchAllRuns();
        const fallbackArchived = archivedRuns.map((run) => {
          const sanitized = sanitizeCards(run.cards || []);
          const categoriesSet = new Set<string>();
          sanitized.forEach((c) => {
            if (c.category) categoriesSet.add(c.category);
          });
          return {
            ...run,
            cards: sanitized,
            categories: Array.from(categoriesSet),
          };
        });

        if (loaded && loaded.length > 0) {
          // If browser localStorage only had the old 1-run baseline, include the full archived set
          const existingIds = new Set(loaded.map((r) => r.id));
          const merged =
            loaded.length === 1 && loaded[0].id === 'run_baseline_seed_test_1'
              ? [...loaded, ...fallbackArchived.filter((r) => !existingIds.has(r.id))]
              : loaded;
          const sorted = sortRunsLatestFirst(merged);
          setRuns(sorted);
          const initialArchive = sorted.slice(LIVE_RECENT_RUN_LIMIT);
          setActiveRunId(initialArchive[0]?.id || sorted[0]?.id || null);
        } else {
          const sorted = sortRunsLatestFirst(fallbackArchived);
          setRuns(sorted);
          const initialArchive = sorted.slice(LIVE_RECENT_RUN_LIMIT);
          setActiveRunId(initialArchive[0]?.id || sorted[0]?.id || null);
        }
      } catch (err) {
        console.error('Error initializing data:', err);
        const sorted = sortRunsLatestFirst(archivedRuns);
        setRuns(sorted);
        const initialArchive = sorted.slice(LIVE_RECENT_RUN_LIMIT);
        setActiveRunId(initialArchive[0]?.id || sorted[0]?.id || null);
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

  // Split strictly: latest 5 runs in Cycle Desk (/), all earlier runs from Run 1 onward in Runs Archive (/runs)
  const liveDeskRuns = runs.slice(0, LIVE_RECENT_RUN_LIMIT);
  const archiveRuns = runs.slice(LIVE_RECENT_RUN_LIMIT);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors flex flex-col font-sans selection:bg-primary/20">
      {/* Top Navbar with Route Navigation Tabs & Live Status */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenUpload={() => setIsUploadOpen(true)}
        runCount={archiveRuns.length}
        liveCardCount={liveCardCount}
        isLiveConnected={isLiveConnected}
      />

      {/* Primary Routes: / (Latest 5 Runs / Live Desk) vs /runs (Earlier Archive) */}
      <Routes>
        <Route
          path="/"
          element={
            <LiveDeskPage
              runs={liveDeskRuns}
              onLiveCountChange={setLiveCardCount}
              onLiveStatusChange={setIsLiveConnected}
            />
          }
        />
        <Route
          path="/runs"
          element={
            <RunsArchivePage
              runs={archiveRuns}
              activeRunId={archiveRuns.some((r) => r.id === activeRunId) ? activeRunId : (archiveRuns[0]?.id || null)}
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
