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
import { getCardCategory } from '../lib/database';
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
  const categoryLabel = getCardCategory(card);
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
              aria-label="Close Article"
              title="Close Article"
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
                  <Badge variant="secondary" className="text-xs uppercase font-mono tracking-wider">
                    {card.lifecycle_horizon}
                  </Badge>
                )}
                {consensusDelta && (
                  <Badge variant="outline" className="text-xs font-mono capitalize">
                    Consensus: {consensusDelta}
                  </Badge>
                )}
              </div>

              {/* Editorial Headline */}
              <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold leading-tight tracking-tight text-foreground">
                {headline}
              </h1>

              {/* Byline, Source and Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-border/60 text-xs text-muted-foreground font-sans">
                <div className="flex items-center gap-4 flex-wrap">
                  {card.lead_author && (
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>By <strong className="text-foreground font-medium">{card.lead_author}</strong></span>
                    </div>
                  )}
                  {card.total_cluster_items !== undefined && (
                    <div className="flex items-center gap-1.5 font-mono">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{card.total_cluster_items} Sources Synthesized</span>
                    </div>
                  )}
                  {card.total_cluster_comments !== undefined && (
                    <div className="flex items-center gap-1.5 font-mono">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{card.total_cluster_comments} Comments Analyzed</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {metrics?.cultural_heat_score !== undefined && (
                    <span className="flex items-center gap-1 font-mono font-medium text-foreground bg-orange-500/10 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded-full">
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
                      <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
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
                  <h2>I. Strategic Context &amp; Macro Horizon</h2>
                </div>
                <div className="prose prose-neutral dark:prose-invert max-w-none">
                  <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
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
                    <span>Expert &amp; Industry Insider Perspective</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase font-mono text-violet-500 border-violet-500/30">
                    Analytical Forecast
                  </Badge>
                </div>
                <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                  {triad?.expert_insider && triad.expert_insider.length > 0 ? (
                    triad.expert_insider.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-violet-600 dark:text-violet-400 font-bold shrink-0 mt-0.5">—</span>
                        <span>{item}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground italic">No expert insider perspective available.</p>
                  )}
                </div>
              </div>

              {/* Public Practitioner */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-sm">
                    <Users className="w-4 h-4" />
                    <span>Public &amp; Community Practitioner Sentiment</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase font-mono text-blue-500 border-blue-500/30">
                    Cultural Pulse
                  </Badge>
                </div>
                <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                  {triad?.public_practitioner && triad.public_practitioner.length > 0 ? (
                    triad.public_practitioner.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-blue-600 dark:text-blue-400 font-bold shrink-0 mt-0.5">—</span>
                        <span>{item}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground italic">No public reaction data available.</p>
                  )}
                </div>
              </div>
            </section>

            <Separator className="my-8" />

            {/* 5. Section: Downstream Impact & Cultural Trajectory */}
            {dossier?.downstream_impact && (
              <section className="space-y-3 pb-8">
                <div className="flex items-center gap-2 text-foreground font-bold text-lg tracking-tight">
                  <Target className="w-5 h-5 text-primary" />
                  <h2>III. Downstream Impact &amp; Second-Order Effects</h2>
                </div>
                <div className="prose prose-neutral dark:prose-invert max-w-none">
                  <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                    {dossier.downstream_impact}
                  </p>
                </div>
              </section>
            )}

            {/* End of Dossier Sign-off */}
            <div className="pt-6 border-t border-border flex items-center justify-between text-xs text-muted-foreground font-mono">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Evinous Synthesis Engine</span>
              </span>
              <span>CONFIDENTIAL // EDITORIAL INTELLIGENCE</span>
            </div>
          </article>
        </ScrollArea>
      </div>
    </div>
  );
};
