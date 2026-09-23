import React, { useMemo } from 'react';
import { PlayCircle, Clock, ChevronDown, Check, FileText, Tag } from 'lucide-react';
import type { RunRecord } from '../types/card';
import { sortRunsLatestFirst } from '../lib/database';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface RunSelectorProps {
  runs: RunRecord[];
  activeRunId: string | null;
  onSelectRun: (id: string) => void;
  onUpdateLabels?: (runId: string, labels: string[]) => void;
}

export const formatRunDate = (isoString?: string): string => {
  if (!isoString) return 'Recent';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return isoString;
  }
};

export const RunSelector: React.FC<RunSelectorProps> = ({
  runs,
  activeRunId,
  onSelectRun,
}) => {
  const sortedRuns = useMemo(() => sortRunsLatestFirst(runs), [runs]);
  const activeRun = runs.find((r) => r.id === activeRunId) || sortedRuns[0] || runs[0];

  const currentLabels = activeRun?.labels || [];

  // Pick single primary version label (e.g., v4.0, v1.0, or first tag)
  const primaryVersionLabel = useMemo(() => {
    if (!currentLabels || currentLabels.length === 0) return null;
    const versionTag = currentLabels.find(
      (l) => /^v\d+(\.\d+)?$/i.test(l) || /version/i.test(l)
    );
    return versionTag || currentLabels[0];
  }, [currentLabels]);

  if (!activeRun) return null;

  return (
    <Card className="p-4 sm:p-5 transition-colors border-border/80 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Active Run Metadata & Streamlined Version Label */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5 sm:mt-0">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-semibold text-foreground text-sm sm:text-base tracking-tight truncate">
                {activeRun.run_name}
              </h2>

              {/* Number of Cards */}
              <Badge variant="secondary" className="font-mono tabular-nums text-xs px-2 py-0.5 h-5">
                {activeRun.card_count} {activeRun.card_count === 1 ? 'card' : 'cards'}
              </Badge>

              {/* Single Primary Version Label */}
              {primaryVersionLabel && (
                <Badge
                  variant="outline"
                  className="text-[11px] px-2 py-0.5 h-5 bg-primary/5 text-primary border-primary/20 flex items-center gap-1 font-mono"
                  title={currentLabels.length > 1 ? `Tags: ${currentLabels.join(', ')}` : undefined}
                >
                  <Tag className="w-2.5 h-2.5 opacity-70" />
                  <span>{primaryVersionLabel}</span>
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {formatRunDate(activeRun.uploaded_at)}
              </span>
              {activeRun.source_filename && (
                <span className="flex items-center gap-1 truncate max-w-[220px]">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{activeRun.source_filename}</span>
                </span>
              )}
              {activeRun.notes && (
                <span className="truncate max-w-[260px] italic">
                  &ldquo;{activeRun.notes}&rdquo;
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Switch Run Dropdown (Arranged latest-at-the-top, with clear badges) */}
        <div className="shrink-0 self-start sm:self-center w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full sm:w-auto justify-between gap-2.5 h-8 text-xs font-medium cursor-pointer rounded-lg border-border/80 hover:bg-muted/50"
                title={`Active Run: ${activeRun.run_name} (${formatRunDate(activeRun.uploaded_at)}) • Click to switch runs`}
                aria-label={`Active Run: ${activeRun.run_name}. Click to switch runs`}
              >
                <div className="flex items-center gap-1.5 truncate max-w-[200px] sm:max-w-[240px]">
                  <span className="text-muted-foreground text-[11px] font-normal">Run:</span>
                  <span className="truncate font-semibold text-foreground">{activeRun.run_name}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono tabular-nums text-[10px] text-muted-foreground bg-muted/70 px-1.5 py-0.2 rounded border border-border/50">
                    {sortedRuns.length} {sortedRuns.length === 1 ? 'run' : 'runs'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              collisionPadding={12}
              className="w-[calc(100vw-2rem)] max-w-sm sm:w-84 max-h-80 overflow-y-auto"
            >
              <DropdownMenuLabel className="text-xs text-muted-foreground font-mono uppercase tracking-wider flex items-center justify-between">
                <span>Select Pipeline Run</span>
                <span className="text-[10px] lowercase text-muted-foreground/70">Latest at top</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {sortedRuns.map((r, idx) => {
                const isSelected = r.id === activeRun.id;
                const isLatest = idx === 0;
                return (
                  <DropdownMenuItem
                    key={r.id}
                    onClick={() => onSelectRun(r.id)}
                    className={`flex items-start justify-between gap-2 p-2.5 cursor-pointer rounded-md transition-colors ${
                      isSelected ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs truncate font-medium text-foreground">
                          {r.run_name}
                        </span>
                        {isLatest && (
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                            Latest
                          </span>
                        )}
                        {isSelected && (
                          <span className="text-[9px] uppercase bg-primary/20 text-primary px-1.5 py-0.2 rounded font-mono">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                        <span className="font-mono tabular-nums">
                          {r.card_count} {r.card_count === 1 ? 'card' : 'cards'}
                        </span>
                        <span>•</span>
                        <span>{formatRunDate(r.uploaded_at)}</span>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </Card>
  );
};
