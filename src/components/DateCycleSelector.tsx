import React, { useMemo } from 'react';
import { Calendar, Clock, ChevronDown, Check, RefreshCw, Radio, Zap } from 'lucide-react';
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
import { formatCycleMetadata, formatISTDateTime } from '../lib/dateUtils';

interface DateCycleSelectorProps {
  availableCycles: string[];
  activeCycle: string;
  onSelectCycle: (cycle: string) => void;
  totalCardsInCycle: number;
  cycleCounts: Record<string, number>;
  onRefresh: () => void;
  isRefreshing: boolean;
  isLiveConnected: boolean;
  lastFetchedAt: Date | null;
  errorMessage?: string | null;
}

export const DateCycleSelector: React.FC<DateCycleSelectorProps> = ({
  availableCycles,
  activeCycle,
  onSelectCycle,
  totalCardsInCycle,
  cycleCounts,
  onRefresh,
  isRefreshing,
  isLiveConnected,
  lastFetchedAt,
  errorMessage,
}) => {
  const currentCycleMeta = useMemo(() => {
    return formatCycleMetadata(activeCycle);
  }, [activeCycle]);

  return (
    <Card className="p-4 sm:p-5 transition-colors border-border/80 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Active Cycle Metadata & 7 PM IST Boundary Indication */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0 relative">
            <Radio className="w-5 h-5" />
            {isLiveConnected && (
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
            )}
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-semibold text-foreground text-sm sm:text-base tracking-tight truncate">
                {currentCycleMeta.label}
              </h2>

              {/* Number of Cards in this Cycle */}
              <Badge variant="secondary" className="font-mono tabular-nums text-xs px-2 py-0.5 h-5">
                {totalCardsInCycle} {totalCardsInCycle === 1 ? 'card' : 'cards'}
              </Badge>

              {/* 7 PM IST Cycle Pill */}
              <Badge
                variant="outline"
                className="text-[11px] px-2 py-0.5 h-5 bg-primary/5 text-primary border-primary/20 flex items-center gap-1 font-mono"
                title="Cards produced after 7:00 PM IST roll over into the next day cycle. Cards before 7:00 PM IST remain in the same day."
              >
                <Zap className="w-2.5 h-2.5 text-primary opacity-80" />
                <span>7 PM IST Cycle</span>
              </Badge>

              {/* Live Connected Status */}
              <Badge
                variant="outline"
                className={`text-[10px] uppercase font-mono px-1.5 py-0 h-5 ${
                  isLiveConnected
                    ? 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                    : 'border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10'
                }`}
              >
                {isLiveConnected ? 'Ampere Live' : 'Archived Snapshot'}
              </Badge>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1.5" title="24-Hour Cycle Window">
                <Clock className="w-3.5 h-3.5 text-muted-foreground/70" />
                <span>{currentCycleMeta.cycleWindow}</span>
              </span>

              {lastFetchedAt && (
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-muted-foreground/80">
                  <span>•</span>
                  <span>Synced {formatISTDateTime(lastFetchedAt)}</span>
                </span>
              )}

              {errorMessage && (
                <span className="text-[11px] text-rose-500 dark:text-rose-400 font-mono truncate max-w-xs">
                  • {errorMessage}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Date Cycle Switcher & Live Refresh Action */}
        <div className="shrink-0 self-start sm:self-center w-full sm:w-auto flex items-center gap-2">
          {/* Refresh Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="h-8 px-2.5 text-xs font-medium cursor-pointer rounded-lg border-border/80 hover:bg-muted/50 gap-1.5 shrink-0"
            title="Fetch latest unpublished cards from Manager Ampere"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-primary' : 'text-muted-foreground'}`} />
            <span className="hidden xs:inline">{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </Button>

          {/* Cycle Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-initial justify-between gap-2.5 h-8 text-xs font-medium cursor-pointer rounded-lg border-border/80 hover:bg-muted/50"
                title={`Active Cycle: ${currentCycleMeta.label} • Click to switch day`}
                aria-label={`Active Cycle: ${currentCycleMeta.label}. Click to switch day`}
              >
                <div className="flex items-center gap-1.5 truncate max-w-[180px] sm:max-w-[220px]">
                  <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground text-[11px] font-normal">Day:</span>
                  <span className="truncate font-semibold text-foreground">{currentCycleMeta.displayDate}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono tabular-nums text-[10px] text-muted-foreground bg-muted/70 px-1.5 py-0.2 rounded border border-border/50">
                    {availableCycles.length} {availableCycles.length === 1 ? 'day' : 'days'}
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
                <span>Select 24h Cycle (7 PM IST)</span>
                <span className="text-[10px] lowercase text-muted-foreground/70">Latest at top</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {availableCycles.map((cycleKey) => {
                const meta = formatCycleMetadata(cycleKey);
                const count = cycleCounts[cycleKey] || 0;
                const isSelected = cycleKey === activeCycle;

                return (
                  <DropdownMenuItem
                    key={cycleKey}
                    onClick={() => onSelectCycle(cycleKey)}
                    className={`flex items-start justify-between gap-2 p-2.5 cursor-pointer rounded-md transition-colors ${
                      isSelected ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs truncate font-medium text-foreground">
                          {meta.displayDate}
                        </span>
                        {isLiveConnected && meta.isToday && (
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                            Current Cycle
                          </span>
                        )}
                        {isLiveConnected && meta.isYesterday && (
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-muted text-muted-foreground border border-border/60">
                            Previous Cycle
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
                          {count} {count === 1 ? 'card' : 'cards'}
                        </span>
                        <span>•</span>
                        <span className="text-[10px] truncate">{meta.cycleWindow}</span>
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
