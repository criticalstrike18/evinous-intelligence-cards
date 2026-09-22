import React, { useState } from 'react';
import { PlayCircle, Clock, Trash2, ChevronDown, Check, FileText, Tag, Plus, X } from 'lucide-react';
import type { RunRecord } from '../types/card';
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
  onDeleteRun: (id: string, e: React.MouseEvent) => void;
  onUpdateLabels?: (runId: string, labels: string[]) => void;
}

export const RunSelector: React.FC<RunSelectorProps> = ({
  runs,
  activeRunId,
  onSelectRun,
  onDeleteRun,
  onUpdateLabels,
}) => {
  const activeRun = runs.find((r) => r.id === activeRunId) || runs[0];
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');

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

  const currentLabels = activeRun.labels || [];

  const handleAddLabel = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = newTagInput.trim().toLowerCase();
    if (tag && !currentLabels.includes(tag) && onUpdateLabels) {
      const updated = [...currentLabels, tag];
      onUpdateLabels(activeRun.id, updated);
      setNewTagInput('');
      setIsAddingTag(false);
    }
  };

  const handleRemoveLabel = (tagToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUpdateLabels) {
      const updated = currentLabels.filter((t) => t !== tagToRemove);
      onUpdateLabels(activeRun.id, updated);
    }
  };

  return (
    <Card className="p-4 sm:p-5 transition-colors border-border/80 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Active Run Metadata & Labels */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5 sm:mt-0">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-semibold text-foreground text-sm sm:text-base tracking-tight truncate">
                {activeRun.run_name}
              </h2>
              <Badge variant="secondary" className="font-mono text-xs px-2 py-0">
                {activeRun.card_count} {activeRun.card_count === 1 ? 'card' : 'cards'}
              </Badge>

              {/* Labels Badge Pill List */}
              {currentLabels.map((lbl) => (
                <Badge
                  key={lbl}
                  variant="outline"
                  className="text-[11px] px-2 py-0 bg-primary/5 text-primary border-primary/20 flex items-center gap-1 group font-mono"
                >
                  <Tag className="w-2.5 h-2.5 opacity-70" />
                  <span>{lbl}</span>
                  {onUpdateLabels && (
                    <button
                      onClick={(e) => handleRemoveLabel(lbl, e)}
                      className="opacity-50 hover:opacity-100 hover:text-destructive transition-opacity cursor-pointer ml-0.5"
                      title={`Remove label ${lbl}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </Badge>
              ))}

              {/* Quick Add Label Button / Form */}
              {onUpdateLabels && (
                <>
                  {isAddingTag ? (
                    <form onSubmit={handleAddLabel} className="inline-flex items-center gap-1">
                      <input
                        type="text"
                        autoFocus
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        placeholder="label..."
                        className="h-5 px-1.5 py-0 text-[10px] font-mono rounded border border-input bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-ring w-20"
                        onBlur={() => {
                          if (!newTagInput.trim()) setIsAddingTag(false);
                        }}
                      />
                      <button
                        type="submit"
                        className="text-[10px] text-primary hover:underline px-1 cursor-pointer"
                      >
                        Add
                      </button>
                    </form>
                  ) : (
                    <button
                      onClick={() => setIsAddingTag(true)}
                      className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer border border-dashed border-border rounded px-1.5 py-0 hover:border-primary/40"
                      title="Add label to this run"
                    >
                      <Plus className="w-3 h-3" />
                      <span>label</span>
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {formatDate(activeRun.uploaded_at)}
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

        {/* Right: Switch Run Dropdown */}
        <div className="shrink-0 self-start sm:self-center w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full sm:w-auto justify-between gap-2 text-xs font-medium cursor-pointer"
              >
                <span>Switch Run ({runs.length})</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 sm:w-80 max-h-80 overflow-y-auto">
              <DropdownMenuLabel className="text-xs uppercase font-mono tracking-wider text-muted-foreground">
                Recorded Pipeline Runs
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {runs.map((r) => {
                const isSelected = r.id === activeRun.id;
                const rLabels = r.labels || [];
                return (
                  <DropdownMenuItem
                    key={r.id}
                    onClick={() => onSelectRun(r.id)}
                    className="flex items-center justify-between p-2.5 cursor-pointer"
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium truncate ${isSelected ? 'text-primary font-semibold' : 'text-foreground'}`}>
                          {r.run_name}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                      </div>
                      
                      {/* Subtitle with labels */}
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5 flex-wrap">
                        <span>{r.card_count} cards</span>
                        <span>•</span>
                        <span>{formatDate(r.uploaded_at)}</span>
                        {rLabels.length > 0 && (
                          <div className="flex items-center gap-1">
                            {rLabels.map((l) => (
                              <span key={l} className="px-1 py-0 rounded bg-muted text-[9px] font-mono">
                                #{l}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {runs.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete run "${r.run_name}"?`)) {
                            onDeleteRun(r.id, e);
                          }
                        }}
                        title="Delete Run"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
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
