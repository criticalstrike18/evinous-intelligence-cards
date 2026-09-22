import React from 'react';
import { PlayCircle, Clock, Trash2, ChevronDown, Check } from 'lucide-react';
import type { RunRecord } from '../types/card';

interface RunSelectorProps {
  runs: RunRecord[];
  activeRunId: string | null;
  onSelectRun: (id: string) => void;
  onDeleteRun: (id: string, e: React.MouseEvent) => void;
}

export const RunSelector: React.FC<RunSelectorProps> = ({
  runs,
  activeRunId,
  onSelectRun,
  onDeleteRun,
}) => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const activeRun = runs.find((r) => r.id === activeRunId) || runs[0];

  if (!activeRun) return null;

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="relative w-full">
      {/* Mobile/Desktop Selected Run summary banner + selector trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border bg-white dark:bg-[#121215] border-slate-200 dark:border-zinc-800 shadow-xs">
        
        {/* Left side: Current Run Info */}
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 mt-0.5 sm:mt-0">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-semibold text-slate-900 dark:text-zinc-100 text-base">
                {activeRun.run_name}
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400">
                {activeRun.card_count} {activeRun.card_count === 1 ? 'card' : 'cards'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400 mt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatDate(activeRun.uploaded_at)}
              </span>
              {activeRun.source_filename && (
                <span className="truncate max-w-[200px]">
                  • {activeRun.source_filename}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right side: Switch Run Dropdown button */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium border bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <span>Switch Run ({runs.length})</span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setDropdownOpen(false)} 
              />
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border bg-white dark:bg-[#18181b] border-slate-200 dark:border-zinc-800 shadow-xl z-50 py-2 max-h-96 overflow-y-auto">
                <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 border-b border-slate-100 dark:border-zinc-800/60">
                  Recorded Test Runs
                </div>
                {runs.map((r) => {
                  const isSelected = r.id === activeRun.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => {
                        onSelectRun(r.id);
                        setDropdownOpen(false);
                      }}
                      className={`flex items-center justify-between px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer text-left ${
                        isSelected ? 'bg-slate-50 dark:bg-zinc-800/40' : ''
                      }`}
                    >
                      <div className="flex-1 min-w-0 pr-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-medium truncate ${
                            isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-800 dark:text-zinc-200'
                          }`}>
                            {r.run_name}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                          <span>{r.card_count} cards</span>
                          <span>•</span>
                          <span>{formatDate(r.uploaded_at)}</span>
                        </div>
                      </div>

                      {/* Delete button (prevent delete if it's the last run) */}
                      {runs.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Delete run "${r.run_name}"?`)) {
                              onDeleteRun(r.id, e);
                            }
                          }}
                          aria-label="Delete run"
                          className="p-1.5 text-slate-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
