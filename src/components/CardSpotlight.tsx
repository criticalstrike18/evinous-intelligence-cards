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
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Main Spotlight Container */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        {/* Top Control Bar: Pagination counter & keyboard hint */}
        <div className="w-full flex items-center justify-between text-muted-foreground mb-3 px-1 text-xs">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs px-2.5 py-0.5">
              Card {currentIndex + 1} of {cards.length}
            </Badge>
            <span className="text-[11px] hidden sm:inline">
              (Use keyboard ← → or swipe)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenDeepAnalysis(currentCard)}
              className="h-7 text-xs px-2.5 gap-1.5 cursor-pointer"
            >
              <FileSearch className="w-3.5 h-3.5 text-primary" />
              <span>Deep Analysis</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-7 w-7 rounded-full cursor-pointer hover:bg-muted"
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
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_e, info) => {
                if (info.offset.x < -60) onNext();
                else if (info.offset.x > 60) onPrev();
              }}
              className="w-full"
            >
              <Card className="shadow-2xl border-border bg-card text-card-foreground overflow-hidden text-left">
                {/* Header */}
                <CardHeader className="p-5 sm:p-6 pb-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="font-mono font-bold text-xs px-2.5 py-0.5">
                        #{currentCard.rank ?? currentIndex + 1}
                      </Badge>
                      <Badge variant="outline" className="capitalize text-xs">
                        {categoryLabel}
                      </Badge>
                      {currentCard.lifecycle_horizon && (
                        <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                          {currentCard.lifecycle_horizon}
                        </Badge>
                      )}
                    </div>
                    {consensusDelta && (
                      <Badge variant="outline" className="capitalize text-xs">
                        {consensusDelta}
                      </Badge>
                    )}
                  </div>

                  <CardTitle className="text-lg sm:text-xl font-bold leading-snug tracking-tight text-foreground">
                    {headline}
                  </CardTitle>
                </CardHeader>

                {/* Content: Key Takeaways */}
                <CardContent className="p-5 sm:p-6 pt-0 space-y-4">
                  <div className="space-y-2.5">
                    <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider block">
                      Core Intelligence Signals
                    </span>
                    <ul className="space-y-2.5">
                      {takeaways.map((point, idx) => (
                        <li key={idx} className="text-sm text-foreground/90 leading-relaxed flex items-start gap-2.5">
                          <span className="text-primary font-bold shrink-0 mt-0.5">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Sources info */}
                  {(currentCard.lead_author || currentCard.lead_url) && (
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                      {currentCard.lead_author && (
                        <span className="flex items-center gap-1.5 truncate">
                          <User className="w-3.5 h-3.5 shrink-0" />
                          <span>Reported by {currentCard.lead_author}</span>
                        </span>
                      )}
                      {currentCard.lead_url && (
                        <a
                          href={currentCard.lead_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary hover:underline shrink-0 ml-auto"
                        >
                          <span>Original Article</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </CardContent>

                <Separator />

                {/* Footer Metrics */}
                <CardFooter className="p-4 sm:p-5 flex items-center justify-between bg-muted/20">
                  <div className="flex items-center gap-4 text-xs">
                    {metrics?.cultural_heat_score !== undefined && (
                      <span className="flex items-center gap-1 font-mono font-medium text-foreground">
                        <Flame className="w-4 h-4 text-orange-500" />
                        <span>{Math.round(metrics.cultural_heat_score)} Heat</span>
                      </span>
                    )}
                    {metrics?.audience_interest_pct !== undefined && (
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <TrendingUp className="w-4 h-4 text-blue-500" />
                        <span>{metrics.audience_interest_pct}% Interest</span>
                      </span>
                    )}
                    {currentCard.total_cluster_items !== undefined && (
                      <span className="hidden sm:flex items-center gap-1 text-muted-foreground">
                        <Layers className="w-3.5 h-3.5" />
                        <span>{currentCard.total_cluster_items} sources</span>
                      </span>
                    )}
                    {currentCard.total_cluster_comments !== undefined && (
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{currentCard.total_cluster_comments} comments</span>
                      </span>
                    )}
                  </div>

                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => onOpenDeepAnalysis(currentCard)}
                    className="gap-1.5 cursor-pointer shadow-xs"
                  >
                    <FileSearch className="w-3.5 h-3.5" />
                    <span>View Dossier</span>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Floating On-Screen Navigation Controls */}
          {currentIndex > 0 && (
            <Button
              variant="secondary"
              size="icon"
              onClick={onPrev}
              className="absolute left-[-20px] sm:left-[-54px] top-1/2 -translate-y-1/2 h-10 w-10 rounded-full shadow-lg border border-border cursor-pointer z-20"
              aria-label="Previous card"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </Button>
          )}

          {currentIndex < cards.length - 1 && (
            <Button
              variant="secondary"
              size="icon"
              onClick={onNext}
              className="absolute right-[-20px] sm:right-[-54px] top-1/2 -translate-y-1/2 h-10 w-10 rounded-full shadow-lg border border-border cursor-pointer z-20"
              aria-label="Next card"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </Button>
          )}
        </div>

        {/* Bottom Navigation Dots */}
        <div className="flex items-center gap-1.5 mt-4">
          {cards.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                i === currentIndex
                  ? 'w-6 bg-primary'
                  : 'w-1.5 bg-muted-foreground/30'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
