import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Flame,
  TrendingUp,
  FileSearch,
  ExternalLink,
  MessageSquare,
  Layers,
  User,
  Sparkles,
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface CardSpotlightProps {
  cards: IntelligenceCard[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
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
  const currentCard = cards[currentIndex];

  // Keyboard navigation: Left Arrow (prev), Right Arrow (next), Esc (close)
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

  const quickRead = currentCard.mode_1_quick_read;
  const metrics = currentCard.frontend_serving_metrics;
  const takeaways = quickRead?.key_takeaways || [];
  const headline = quickRead?.headline || currentCard.canonical_headline || 'Intelligence Item';
  const categoryLabel = currentCard.category || currentCard.archetype?.replace(/_/g, ' ') || 'Intelligence';
  const consensusDelta = metrics?.consensus_delta?.replace(/_/g, ' ') || null;

  const getConsensusBadge = (delta: string) => {
    const lower = delta.toLowerCase();
    if (lower.includes('celebration') || lower.includes('positive')) {
      return (
        <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 capitalize text-xs font-medium">
          {delta}
        </Badge>
      );
    }
    if (lower.includes('backlash') || lower.includes('divided')) {
      return (
        <Badge variant="outline" className="border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 capitalize text-xs font-medium">
          {delta}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 capitalize text-xs font-medium">
        {delta}
      </Badge>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Main Spotlight Container */}
      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center">
        {/* Top Control Bar: Pagination counter & Prev/Next/Close controls */}
        <div className="w-full flex items-center justify-between text-muted-foreground mb-3 px-1">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs px-2.5 py-0.5">
              Card {currentIndex + 1} of {cards.length}
            </Badge>
            <span className="text-[11px] hidden sm:inline text-muted-foreground/80 font-mono">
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
              className="h-7 w-7 rounded-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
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
              className="h-7 w-7 rounded-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Next card"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-7 w-7 rounded-lg cursor-pointer hover:bg-muted ml-1"
              aria-label="Close spotlight"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Animated Central Card */}
        <div className="relative w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentCard.story_id || currentIndex}
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_e, info) => {
                if (info.offset.x < -60 && currentIndex < cards.length - 1) onNext();
                else if (info.offset.x > 60 && currentIndex > 0) onPrev();
              }}
              className="w-full"
            >
              <Card className="shadow-2xl border-border bg-card text-card-foreground overflow-hidden text-left rounded-2xl max-h-[85vh] flex flex-col">
                {/* Scrollable Card Body */}
                <div className="overflow-y-auto flex-1">
                  {/* Header */}
                  <CardHeader className="p-5 sm:p-7 pb-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className="font-mono font-bold text-xs px-2.5 py-0.5">
                          #{currentCard.rank ?? currentIndex + 1}
                        </Badge>
                        <Badge variant="outline" className="capitalize text-xs font-medium">
                          {categoryLabel}
                        </Badge>
                        {currentCard.lifecycle_horizon && (
                          <Badge variant="secondary" className="text-[10px] uppercase font-mono tracking-wider">
                            {currentCard.lifecycle_horizon}
                          </Badge>
                        )}
                      </div>
                      {consensusDelta && getConsensusBadge(consensusDelta)}
                    </div>

                    {/* Headline in Editorial Serif */}
                    <CardTitle className="font-serif text-xl sm:text-2xl md:text-3xl font-bold leading-snug tracking-tight text-foreground">
                      {headline}
                    </CardTitle>
                  </CardHeader>

                  {/* Content: Key Takeaways in Structured Box */}
                  <CardContent className="px-5 sm:px-7 pb-6 pt-0 space-y-5">
                    <div className="rounded-xl border border-border/70 bg-muted/25 p-4 sm:p-5 space-y-3">
                      <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-wider text-muted-foreground">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                        <span>Core Intelligence Signals</span>
                      </div>
                      <ul className="space-y-3">
                        {takeaways.map((point, idx) => (
                          <li key={idx} className="text-sm sm:text-[15px] text-foreground/90 leading-relaxed flex items-start gap-2.5">
                            <span className="text-primary font-bold shrink-0 mt-0.5">•</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Source Information */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 flex-wrap gap-2">
                      {currentCard.lead_author ? (
                        <span className="flex items-center gap-1.5 truncate">
                          <User className="w-3.5 h-3.5 shrink-0 opacity-70" />
                          <span>Reported by <strong className="text-foreground/90 font-medium">{currentCard.lead_author}</strong></span>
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
                </div>

                {/* Footer Metrics & Comprehensive Dossier CTA */}
                <CardFooter className="px-5 py-3 sm:px-7 sm:py-4 flex items-center justify-between bg-muted/30 border-t border-border/80 shrink-0">
                  <div className="flex items-center gap-4 text-xs">
                    {metrics?.cultural_heat_score !== undefined && (
                      <span className="flex items-center gap-1.5 font-mono font-medium text-foreground" title="Cultural Heat Score">
                        <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>{Math.round(metrics.cultural_heat_score)} Heat</span>
                      </span>
                    )}
                    {metrics?.audience_interest_pct !== undefined && (
                      <span className="flex items-center gap-1.5 font-mono font-medium text-foreground" title="Audience Interest">
                        <TrendingUp className="w-4 h-4 text-blue-500 shrink-0" />
                        <span>{metrics.audience_interest_pct}% Interest</span>
                      </span>
                    )}
                    {currentCard.total_cluster_items !== undefined && (
                      <span className="hidden sm:flex items-center gap-1.5 font-mono text-muted-foreground" title="Cluster Sources">
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span>{currentCard.total_cluster_items} sources</span>
                      </span>
                    )}
                    {currentCard.total_cluster_comments !== undefined && (
                      <span className="hidden sm:flex items-center gap-1.5 font-mono text-muted-foreground" title="Comments Analyzed">
                        <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                        <span>{currentCard.total_cluster_comments} comments</span>
                      </span>
                    )}
                  </div>

                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => onOpenDeepAnalysis(currentCard)}
                    className="gap-2 cursor-pointer shadow-xs text-xs sm:text-sm font-medium h-8.5 px-3.5 rounded-lg"
                  >
                    <FileSearch className="w-4 h-4" />
                    <span>View Dossier</span>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
