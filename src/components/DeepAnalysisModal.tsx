import React, { useEffect } from 'react';
import {
  X,
  ExternalLink,
  ShieldCheck,
  Users,
  Flame,
  TrendingUp,
  Compass,
  Target,
  Clock,
  User,
  Layers,
  MessageSquare,
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';

interface DeepAnalysisModalProps {
  card: IntelligenceCard | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DeepAnalysisModal: React.FC<DeepAnalysisModalProps> = ({
  card,
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !card) return null;

  const dossier = card.mode_2_deep_analytical_dossier;
  const triad = dossier?.perspective_triad;
  const metrics = card.frontend_serving_metrics;
  const takeaways = dossier?.key_takeaways || card.mode_1_quick_read?.key_takeaways || [];
  const categoryLabel = card.category || card.archetype?.replace(/_/g, ' ') || 'Intelligence';
  const consensusDelta = metrics?.consensus_delta?.replace(/_/g, ' ') || null;
  const headline = dossier?.headline || card.canonical_headline || 'Intelligence Item';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container formatted as a Longform Editorial Article */}
      <div className="relative z-10 w-full max-w-4xl h-[94vh] flex flex-col rounded-2xl bg-card border border-border shadow-2xl overflow-hidden my-auto text-left font-sans">
        {/* Sticky Article Navigation & Actions Bar */}
        <header className="px-4 sm:px-8 py-3.5 border-b border-border bg-card/95 backdrop-blur-md flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Badge variant="secondary" className="font-mono text-xs font-bold px-2 py-0.5 shrink-0">
              Rank #{card.rank || 1}
            </Badge>
            <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider truncate">
              {categoryLabel} • Deep Dossier
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {card.lead_url && (
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="h-8 text-xs gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <a href={card.lead_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Source Article</span>
                </a>
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 rounded-full cursor-pointer hover:bg-muted"
              aria-label="Close dossier"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* Scrollable Article Body */}
        <ScrollArea className="flex-1">
          <article className="max-w-3xl mx-auto px-5 sm:px-10 py-8 sm:py-12 space-y-10">
            
            {/* 1. Article Header Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="capitalize text-xs font-medium border-primary/30 text-primary">
                  {categoryLabel}
                </Badge>
                {card.lifecycle_horizon && (
                  <Badge variant="secondary" className="text-[10px] uppercase font-mono tracking-wider">
                    {card.lifecycle_horizon}
                  </Badge>
                )}
                {consensusDelta && (
                  <Badge variant="outline" className="capitalize text-xs">
                    {consensusDelta}
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground ml-auto flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>5 min read</span>
                </span>
              </div>

              {/* Editorial Serif Headline */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold tracking-tight text-foreground leading-[1.25]">
                {headline}
              </h1>

              {/* Author, Source & Signal Heat Metadata Row */}
              <div className="flex items-center justify-between flex-wrap gap-4 py-3 border-y border-border/60 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold font-mono text-sm shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground text-sm">
                      {card.lead_author || 'Evinous Intelligence Desk'}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Synthesized cross-platform intelligence analysis
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  {metrics?.cultural_heat_score !== undefined && (
                    <span className="flex items-center gap-1 font-mono font-semibold text-foreground bg-orange-500/10 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded-full">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{Math.round(metrics.cultural_heat_score)} Heat</span>
                    </span>
                  )}
                  {metrics?.audience_interest_pct !== undefined && (
                    <span className="flex items-center gap-1 font-medium font-mono text-foreground bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-full">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{metrics.audience_interest_pct}% Interest</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Executive Key Takeaways (Lead Summary Box) */}
            <section className="space-y-4">
              <div className="p-6 rounded-xl bg-muted/40 border border-border/80 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest font-mono text-primary flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  Executive Takeaway Summary
                </h3>
                <ul className="space-y-3">
                  {takeaways.map((pt, idx) => (
                    <li key={idx} className="text-sm sm:text-base text-foreground/90 leading-relaxed flex items-start gap-3">
                      <span className="text-primary font-bold text-lg leading-none shrink-0">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 3. Section: Strategic Context & Macro Horizon (Editorial Serif Body) */}
            {dossier?.strategic_context && (
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-foreground font-bold text-lg tracking-tight">
                  <Compass className="w-5 h-5 text-primary" />
                  <h2>I. Strategic Context & Industry Horizon</h2>
                </div>
                <div className="prose prose-zinc dark:prose-invert max-w-none">
                  <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif">
                    {dossier.strategic_context}
                  </p>
                </div>
              </section>
            )}

            <Separator className="my-8" />

            {/* 4. Section: Perspective Triad (Structured Editorial Analysis) */}
            <section className="space-y-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-foreground font-bold text-lg tracking-tight">
                  <Layers className="w-5 h-5 text-primary" />
                  <h2>II. Cross-Platform Perspective Triad</h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  Rigorous comparison of verified trade reporting, expert insider analysis, and public reaction.
                </p>
              </div>

              {/* Trade Anchor */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    <span>The Trade Anchor</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase font-mono">
                    Verified Industry Facts
                  </Badge>
                </div>
                <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                  {triad?.trade_anchor && triad.trade_anchor.length > 0 ? (
                    triad.trade_anchor.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-primary font-bold shrink-0 mt-0.5">—</span>
                        <span>{item}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground italic">No trade anchor records available.</p>
                  )}
                </div>
              </div>

              {/* Expert Insider */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 font-semibold text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>Expert & Industry Insider Perspective</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase font-mono text-violet-500 border-violet-500/30">
                    Analytical Forecast
                  </Badge>
                </div>
                <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                  {triad?.expert_insider && triad.expert_insider.length > 0 ? (
                    triad.expert_insider.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-violet-500 font-bold shrink-0 mt-0.5">—</span>
                        <span>{item}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground italic">No expert commentary available.</p>
                  )}
                </div>
              </div>

              {/* Public Practitioner */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                    <Users className="w-4 h-4" />
                    <span>Public Discourse & Audience Sentiment</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase font-mono text-emerald-500 border-emerald-500/30">
                    Community Consensus
                  </Badge>
                </div>
                <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                  {triad?.public_practitioner && triad.public_practitioner.length > 0 ? (
                    triad.public_practitioner.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-emerald-500 font-bold shrink-0 mt-0.5">—</span>
                        <span>{item}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground italic">No public commentary available.</p>
                  )}
                </div>
              </div>
            </section>

            {/* 5. Section: Downstream Impact & Actionable Signals */}
            {dossier?.downstream_impact && (
              <>
                <Separator className="my-8" />
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-foreground font-bold text-lg tracking-tight">
                    <Target className="w-5 h-5 text-emerald-500" />
                    <h2>III. Downstream Impact & Critical Signals</h2>
                  </div>
                  <div className="p-5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                    <p className="text-sm sm:text-base text-foreground/85 leading-relaxed">
                      {dossier.downstream_impact}
                    </p>
                  </div>
                </section>
              </>
            )}

            {/* 6. Cluster Signal Metrics & Citation Footer */}
            <div className="pt-6 border-t border-border/80 space-y-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground flex-wrap gap-3">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 font-mono">
                    <Layers className="w-4 h-4 text-muted-foreground" />
                    <span><strong>{card.total_cluster_items ?? 1}</strong> sources cross-referenced</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-mono">
                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    <span><strong>{card.total_cluster_comments ?? 0}</strong> comments parsed</span>
                  </span>
                </div>

                {card.lead_url && (
                  <a
                    href={card.lead_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-primary hover:underline font-medium"
                  >
                    <span>Read Original Article</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

          </article>
        </ScrollArea>

        {/* Article Footer Bar */}
        <footer className="px-4 sm:px-8 py-3 border-t border-border bg-muted/20 flex items-center justify-between gap-4 shrink-0 text-xs text-muted-foreground">
          <div className="truncate">
            <span>Evinous Mode-2 Editorial Synthesis</span>
          </div>
          <Button
            variant="default"
            size="sm"
            onClick={onClose}
            className="cursor-pointer"
          >
            Close Article
          </Button>
        </footer>
      </div>
    </div>
  );
};
