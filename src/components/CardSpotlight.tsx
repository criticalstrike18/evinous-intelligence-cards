import React, { useEffect, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Flame,
  TrendingUp,
  User,
  ExternalLink,
  FileSearch,
  Sparkles,
  Layers,
  MessageSquare,
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';
import { getCardCategory, getCardKeywords } from '../lib/database';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

interface CardSpotlightProps {
  cards: IntelligenceCard[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onIndexChange?: (newIndex: number) => void;
  onOpenDeepAnalysis: (card: IntelligenceCard) => void;
}

export const CardSpotlight: React.FC<CardSpotlightProps> = ({
  cards,
  currentIndex,
  isOpen,
  onClose,
  onNext,
  onPrev,
  onOpenDeepAnalysis,
}) => {
  const currentCard = cards[currentIndex] || cards[0];

  // Global keydown listeners for carousel navigation and dismissing
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    },
    [isOpen, onNext, onPrev, onClose]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!isOpen || !currentCard) return null;

  const headline =
    currentCard.mode_1_quick_read?.headline ||
    currentCard.canonical_headline ||
    'Intelligence Story';

  const takeaways = currentCard.mode_1_quick_read?.executive_takeaways || [];
  const metrics = currentCard.frontend_serving_metrics;
  const keywords = getCardKeywords(currentCard);
  const categoryLabel = getCardCategory(currentCard);
  const consensusDelta = currentCard.mode_1_quick_read?.consensus_delta;

  const getConsensusBadge = (delta: string) => {
    const l = delta.toLowerCase();
    if (l.includes('backlash') || l.includes('divided')) {
      return (
        <Badge
          variant="outline"
          className="border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300 dark:border-rose-500/30 dark:bg-rose-950/40 capitalize text-xs font-medium tracking-normal h-5 rounded-md px-2"
        >
          {delta}
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300 dark:border-amber-500/30 dark:bg-amber-950/40 capitalize text-xs font-medium tracking-normal h-5 rounded-md px-2"
      >
        {delta}
      </Badge>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Main Spotlight Container */}
      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center">
        {/* Top Control Bar: Pagination counter & Prev/Next/Close controls */}
        <div className="w-full flex items-center justify-between text-muted-foreground mb-2.5 sm:mb-3 px-1">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono tabular-nums tracking-wider text-xs px-2.5 py-0.5 h-6">
              Card {currentIndex + 1} of {cards.length}
            </Badge>
            <span className="text-[11px] hidden sm:inline text-muted-foreground/80 font-mono tracking-wider">
              (Use keyboard ← → or swipe)
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Quick Prev Button */}
            <Button
              variant="outline"
              size="icon"
              disabled={currentIndex <= 0}
              onClick={onPrev}
              className="h-8 w-8 rounded-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Previous card"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {/* Quick Next Button */}
            <Button
              variant="outline"
              size="icon"
              disabled={currentIndex >= cards.length - 1}
              onClick={onNext}
              className="h-8 w-8 rounded-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Next card"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 rounded-lg cursor-pointer hover:bg-muted ml-1"
              aria-label="Close spotlight"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Carousel Card Container */}
        <div className="relative w-full overflow-hidden flex items-center justify-center">
          <div className="w-full transition-transform duration-300 ease-out">
            <Card className="w-full shadow-2xl border-border bg-card overflow-hidden text-left flex flex-col max-h-[85vh]">
              {/* Scrollable Card Body using sleek Radix ScrollArea */}
              <ScrollArea className="flex-1 max-h-[calc(85vh-130px)]">
                {/* Header: Rank, Archetype, Consensus delta */}
                <CardHeader className="p-4 sm:p-7 pb-3 sm:pb-4 space-y-3 shrink-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0">
                      <Badge
                        variant="secondary"
                        className="font-mono tabular-nums tracking-wider font-bold text-xs px-2.5 py-0.5 h-5 rounded-md bg-secondary text-secondary-foreground border border-border/60"
                      >
                        #{currentCard.rank ?? currentIndex + 1}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="capitalize text-xs font-medium tracking-normal h-5 rounded-md border-border/80 bg-background text-foreground px-2 truncate max-w-[150px] sm:max-w-none"
                      >
                        {categoryLabel}
                      </Badge>
                      {currentCard.lifecycle_horizon && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] uppercase font-mono tracking-wider h-5 rounded-md px-2 text-muted-foreground bg-muted/50 border border-border/60"
                        >
                          {currentCard.lifecycle_horizon}
                        </Badge>
                      )}
                    </div>

                    {consensusDelta && getConsensusBadge(consensusDelta)}
                  </div>

                  {/* Headline formatted in sophisticated editorial serif */}
                  <CardTitle className="font-serif text-lg sm:text-2xl md:text-3xl font-bold leading-snug tracking-tight text-foreground">
                    {headline}
                  </CardTitle>
                </CardHeader>

                {/* Content: Key Takeaways in Structured Box */}
                <CardContent className="px-4 sm:px-7 pb-5 sm:pb-6 pt-0 space-y-4 sm:space-y-5">
                  <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5 sm:p-5 space-y-3">
                    <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-wider text-muted-foreground">
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      <span>Core Intelligence Signals</span>
                    </div>
                    <ul className="space-y-2.5 sm:space-y-3">
                      {takeaways.map((point, idx) => (
                        <li key={idx} className="text-xs sm:text-[15px] text-foreground/90 leading-relaxed flex items-start gap-2.5 sm:gap-3">
                          <span className="w-2 h-2 rounded-[1.5px] bg-primary/85 rotate-45 ring-2 ring-primary/20 shrink-0 mt-1 sm:mt-1.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Entity & Topic Keywords */}
                  {keywords.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70 mr-1">
                        Entities:
                      </span>
                      {keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center text-[10px] sm:text-[11px] font-mono tracking-wider text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md border border-border/50 truncate max-w-[160px] sm:max-w-none"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Source Information */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 flex-wrap gap-2">
                    {currentCard.lead_author ? (
                      <span className="flex items-center gap-1.5 truncate max-w-[180px] sm:max-w-none">
                        <User className="w-3.5 h-3.5 shrink-0 opacity-70" />
                        <span className="truncate">Reported by <strong className="text-foreground/90 font-medium">{currentCard.lead_author}</strong></span>
                      </span>
                    ) : (
                      <span className="italic text-muted-foreground/70">Evinous Multi-Source Cluster</span>
                    )}
                    {currentCard.lead_url && (
                      <a
                        href={currentCard.lead_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-primary hover:text-primary/80 font-medium shrink-0 ml-auto transition-colors"
                      >
                        <span>Original Publication</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </CardContent>
              </ScrollArea>

              {/* Footer Metrics & Comprehensive Dossier CTA (Responsive stack on mobile to prevent overflow) */}
              <CardFooter className="px-3.5 py-3 sm:px-7 sm:py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-muted/30 border-t border-border/80 shrink-0">
                {/* Metrics */}
                <div className="flex items-center justify-between sm:justify-start gap-2.5 sm:gap-4 text-xs">
                  {metrics?.cultural_heat_score !== undefined && (
                    <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider font-medium text-foreground" title="Cultural Heat Score">
                      <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                      <span>{Math.round(metrics.cultural_heat_score)}</span>
                      <span className="text-muted-foreground text-[11px] font-sans font-normal">Heat</span>
                    </span>
                  )}
                  {metrics?.audience_interest_pct !== undefined && (
                    <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider font-medium text-foreground" title="Audience Interest">
                      <TrendingUp className="w-4 h-4 text-blue-500 shrink-0" />
                      <span>{metrics.audience_interest_pct}%</span>
                      <span className="text-muted-foreground text-[11px] font-sans font-normal">Interest</span>
                    </span>
                  )}
                  {currentCard.total_cluster_items !== undefined && (
                    <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider text-muted-foreground" title="Cluster Items">
                      <Layers className="w-4 h-4 shrink-0" />
                      <span className="text-foreground font-medium">{currentCard.total_cluster_items}</span>
                      <span className="text-muted-foreground text-[11px] font-sans font-normal">Sources</span>
                    </span>
                  )}
                  {currentCard.total_cluster_comments !== undefined && (
                    <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider text-muted-foreground" title="Comments Analyzed">
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span className="text-foreground font-medium">{currentCard.total_cluster_comments}</span>
                      <span className="text-muted-foreground text-[11px] font-sans font-normal">Comments</span>
                    </span>
                  )}
                </div>

                {/* Full-width Dossier CTA on mobile, auto-width on desktop */}
                <Button
                  onClick={() => onOpenDeepAnalysis(currentCard)}
                  className="w-full sm:w-auto h-8 gap-2 cursor-pointer shadow-sm text-xs font-semibold shrink-0"
                >
                  <FileSearch className="w-3.5 h-3.5" />
                  <span>Deep Analytical Dossier</span>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
