import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Flame, 
  Sparkles, 
  FileSearch, 
  ExternalLink, 
  MessageSquare
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/70 dark:bg-black/85 backdrop-blur-md transition-opacity"
        onClick={onClose} 
      />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        
        {/* Top Control Bar: Card count & close */}
        <div className="w-full flex items-center justify-between text-white/90 mb-3 px-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono bg-white/10 dark:bg-zinc-800/80 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
              Card {currentIndex + 1} of {cards.length}
            </span>
            <span className="text-white/60 hidden sm:inline">
              (Use keyboard ← → or swipe)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenDeepAnalysis(currentCard)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all cursor-pointer"
            >
              <FileSearch className="w-3.5 h-3.5" />
              <span>Deep Analysis</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Centered Swipeable Card with Framer Motion */}
        <div className="relative w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentCard.story_id || currentIndex}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -15 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                const swipeThreshold = 50;
                if (info.offset.x < -swipeThreshold) {
                  onNext();
                } else if (info.offset.x > swipeThreshold) {
                  onPrev();
                }
              }}
              className="w-full rounded-2xl bg-white dark:bg-[#151518] border border-slate-200 dark:border-zinc-800 shadow-2xl p-6 sm:p-8 text-left select-none touch-pan-y"
            >
              {/* Category, Rank & Metadata Row */}
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-zinc-800/80">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                    Rank #{currentCard.rank ?? currentIndex + 1}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
                    {currentCard.category || currentCard.archetype || 'Intelligence'}
                  </span>
                  {currentCard.lifecycle_horizon && (
                    <span className="text-[11px] uppercase font-mono px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/40">
                      {currentCard.lifecycle_horizon}
                    </span>
                  )}
                </div>

                {metrics?.cultural_heat_score !== undefined && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 text-xs font-mono font-semibold">
                    <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                    <span>Heat {Math.round(metrics.cultural_heat_score)}</span>
                  </div>
                )}
              </div>

              {/* Story Canonical Headline */}
              <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight leading-snug mb-5">
                {headline}
              </h2>

              {/* Quick Read Key Takeaways */}
              {takeaways.length > 0 && (
                <div className="mb-6 space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    Key Takeaways & Core Developments
                  </h4>
                  <div className="space-y-2.5">
                    {takeaways.map((point, idx) => (
                      <div 
                        key={idx} 
                        className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800/60 flex items-start gap-3"
                      >
                        <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
                          {point}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Attribution and Metadata Details */}
              <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-zinc-400">
                <div className="flex items-center gap-4">
                  {currentCard.lead_author && (
                    <span>By <strong className="text-slate-700 dark:text-zinc-300">{currentCard.lead_author}</strong></span>
                  )}
                  {currentCard.total_cluster_comments !== undefined && (
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {currentCard.total_cluster_comments} community comments
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {currentCard.lead_url && (
                    <a
                      href={currentCard.lead_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      <span>Read Original Source</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* On-Screen Arrow Navigation Controls (Left & Right Buttons) */}
          <button
            onClick={onPrev}
            disabled={currentIndex === 0}
            aria-label="Previous card"
            className="absolute -left-4 sm:-left-12 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-xl text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-90"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <button
            onClick={onNext}
            disabled={currentIndex === cards.length - 1}
            aria-label="Next card"
            className="absolute -right-4 sm:-right-12 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-xl text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-90"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Bottom indicator dots */}
        <div className="flex items-center gap-1.5 mt-4 max-w-full overflow-x-auto py-1">
          {cards.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? 'w-6 bg-blue-500'
                  : 'w-1.5 bg-white/30 dark:bg-zinc-700'
              }`}
            />
          ))}
        </div>

      </div>
    </div>
  );
};
