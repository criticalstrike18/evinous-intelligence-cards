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
  Sparkles,
  Radar,
} from 'lucide-react';
import type { IntelligenceCard, SignalToWatchItem } from '../types/card';
import {
  getCardCategory,
  getCardKeywords,
  getCardTakeaways,
  getCardMetrics,
  getCardHeadline,
} from '../lib/database';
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
  const headline = getCardHeadline(card);
  const takeaways = getCardTakeaways(card);
  const { heatScore, interestPct, sourcesCount, commentsCount } = getCardMetrics(card);
  const categoryLabel = getCardCategory(card);
  const consensusDelta = card.frontend_serving_metrics?.consensus_delta?.replace(/_/g, ' ') || card.mode_1_quick_read?.consensus_delta || null;
  const keywords = getCardKeywords(card);
  const downstreamImpact = dossier?.downstream_impact_assessment || dossier?.downstream_impact;

  // Check if Julian Shapiro 4-section narrative essay format is present
  const hasNarrativeSections = Boolean(
    dossier?.section_1_narrative_hook ||
    dossier?.section_2_industry_calculus ||
    dossier?.section_3_ground_floor_sentiment ||
    dossier?.section_4_bottom_line ||
    dossier?.section_4_signals_to_watch
  );

  // Calibrated semantic consensus badge scaling across themes
  const getConsensusBadge = (delta: string) => {
    const lower = delta.toLowerCase();
    if (lower.includes('celebration') || lower.includes('positive')) {
      return (
        <Badge
          variant="outline"
          className="border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-950/40 capitalize text-xs font-medium tracking-normal h-5 rounded-md px-2"
        >
          {delta}
        </Badge>
      );
    }
    if (lower.includes('backlash') || lower.includes('divided')) {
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
            <Badge variant="secondary" className="font-mono tabular-nums tracking-wider text-xs font-bold px-2 py-0.5 shrink-0">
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
          <article className="max-w-3xl mx-auto px-4 sm:px-10 py-6 sm:py-10 space-y-8 sm:space-y-10">
            
            {/* 1. Article Header Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className="capitalize text-xs font-medium tracking-normal h-5 rounded-md border-primary/30 text-primary px-2"
                >
                  {categoryLabel}
                </Badge>
                {card.lifecycle_horizon && (
                  <Badge
                    variant="secondary"
                    className="text-xs uppercase font-mono tracking-wider h-5 rounded-md px-2 text-muted-foreground bg-muted/50 border border-border/60"
                  >
                    {card.lifecycle_horizon}
                  </Badge>
                )}
                {consensusDelta && getConsensusBadge(consensusDelta)}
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
                  {sourcesCount !== undefined && (
                    <div className="flex items-center gap-1.5 font-mono tabular-nums tracking-wider">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{sourcesCount} Sources Synthesized</span>
                    </div>
                  )}
                  {commentsCount !== undefined && (
                    <div className="flex items-center gap-1.5 font-mono tabular-nums tracking-wider">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{commentsCount} Comments Analyzed</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {heatScore !== undefined && (
                    <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider font-medium text-foreground bg-orange-500/10 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded-full">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{Math.round(heatScore)} Heat</span>
                    </span>
                  )}
                  {interestPct !== undefined && (
                    <span className="flex items-center gap-1 font-medium font-mono tabular-nums tracking-wider text-foreground bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-full">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{interestPct}% Interest</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Entity Chips */}
              {keywords.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70 mr-1">
                    Entities & Topics:
                  </span>
                  {keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center text-[11px] font-mono tracking-wider text-muted-foreground bg-muted/40 hover:bg-muted/70 px-2 py-0.5 rounded-md border border-border/50 transition-colors"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Executive Key Takeaways (Lead Summary Box) */}
            {takeaways.length > 0 && (
              <section className="space-y-4">
                <div className="p-5 sm:p-6 rounded-xl bg-muted/40 border border-border/80 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-primary flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    Executive Takeaway Summary
                  </h3>
                  <ul className="space-y-3">
                    {takeaways.map((pt, idx) => (
                      <li key={idx} className="text-sm sm:text-base text-foreground/90 leading-relaxed flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-[1.5px] bg-primary/85 rotate-45 ring-2 ring-primary/20 shrink-0 mt-2" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* 3. Julian Shapiro 4-Section Narrative Architecture */}
            {hasNarrativeSections ? (
              <div className="space-y-8 sm:space-y-10">
                {/* Section 1: Narrative Hook */}
                {dossier?.section_1_narrative_hook && (
                  <section className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-5 h-5 text-primary shrink-0" />
                      <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        I. Narrative Hook & Cultural Anomaly
                      </h2>
                    </div>
                    <div className="prose prose-neutral dark:prose-invert max-w-none">
                      <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                        {dossier.section_1_narrative_hook}
                      </p>
                    </div>
                  </section>
                )}

                {/* Section 2: Industry Calculus */}
                {dossier?.section_2_industry_calculus && (
                  <section className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                      <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        II. Industry Calculus & Business Mechanics
                      </h2>
                    </div>
                    <div className="prose prose-neutral dark:prose-invert max-w-none space-y-3">
                      {Array.isArray(dossier.section_2_industry_calculus) ? (
                        dossier.section_2_industry_calculus.map((para, i) => (
                          <p key={i} className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                            {para}
                          </p>
                        ))
                      ) : (
                        <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                          {dossier.section_2_industry_calculus}
                        </p>
                      )}
                    </div>
                  </section>
                )}

                {/* Section 3: Ground Floor Sentiment */}
                {dossier?.section_3_ground_floor_sentiment && (
                  <section className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <Users className="w-5 h-5 text-primary shrink-0" />
                      <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        III. Ground-Floor Sentiment & Audience Pulse
                      </h2>
                    </div>
                    <div className="prose prose-neutral dark:prose-invert max-w-none space-y-3">
                      {Array.isArray(dossier.section_3_ground_floor_sentiment) ? (
                        dossier.section_3_ground_floor_sentiment.map((para, i) => (
                          <p key={i} className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                            {para}
                          </p>
                        ))
                      ) : (
                        <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                          {dossier.section_3_ground_floor_sentiment}
                        </p>
                      )}
                    </div>
                  </section>
                )}

                {/* Section 4: Bottom Line & Signals to Watch */}
                {(dossier?.section_4_signals_to_watch || dossier?.section_4_bottom_line) && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <Radar className="w-5 h-5 text-primary shrink-0" />
                      <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        IV. Strategic Trajectory & Signals to Watch
                      </h2>
                    </div>

                    {/* Structured Signals List */}
                    {dossier?.section_4_signals_to_watch && dossier.section_4_signals_to_watch.length > 0 ? (
                      <div className="grid grid-cols-1 gap-3.5">
                        {dossier.section_4_signals_to_watch.map((sig, idx) => {
                          const isObj = typeof sig === 'object' && sig !== null;
                          const tag = isObj ? (sig as SignalToWatchItem).tag : null;
                          const text = isObj ? (sig as SignalToWatchItem).text : String(sig);
                          return (
                            <div key={idx} className="p-4 rounded-xl border border-border/80 bg-muted/20 space-y-1.5">
                              {tag && (
                                <Badge variant="secondary" className="font-mono text-[11px] font-semibold tracking-wider px-2 py-0.5 mb-1 bg-primary/10 text-primary border-primary/20">
                                  {tag}
                                </Badge>
                              )}
                              <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                                {text}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : Array.isArray(dossier?.section_4_bottom_line) ? (
                      <ul className="space-y-3">
                        {dossier.section_4_bottom_line.map((item, idx) => (
                          <li key={idx} className="text-sm sm:text-base text-foreground/90 leading-relaxed flex items-start gap-3">
                            <span className="w-1.5 h-1.5 rounded-[1.5px] bg-primary/85 rotate-45 ring-2 ring-primary/20 shrink-0 mt-2" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : typeof dossier?.section_4_bottom_line === 'string' ? (
                      <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                        {dossier.section_4_bottom_line}
                      </p>
                    ) : null}
                  </section>
                )}
              </div>
            ) : (
              /* Fallback Standard Strategic Context if narrative sections not defined */
              dossier?.strategic_context && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <Compass className="w-5 h-5 text-primary shrink-0" />
                    <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                      I. Strategic Context & Macro Horizon
                    </h2>
                  </div>
                  <div className="prose prose-neutral dark:prose-invert max-w-none">
                    <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                      {dossier.strategic_context}
                    </p>
                  </div>
                </section>
              )
            )}

            {/* 4. Section: Perspective Triad (Structured Editorial Analysis) */}
            {triad && (triad.trade_anchor?.length || triad.expert_insider?.length || triad.public_practitioner?.length) ? (
              <>
                <Separator className="my-8" />
                <section className="space-y-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-5 h-5 text-primary shrink-0" />
                      <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        Cross-Platform Perspective Triad
                      </h2>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Rigorous comparison of verified trade reporting, expert insider analysis, and public reaction.
                    </p>
                  </div>

                  {/* Trade Anchor */}
                  {triad.trade_anchor && triad.trade_anchor.length > 0 && (
                    <div className="p-5 rounded-xl border border-border bg-card space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-primary" />
                          <h3 className="font-serif font-bold text-base text-foreground tracking-tight">
                            The Trade Anchor
                          </h3>
                        </div>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                          Verified Industry Facts
                        </Badge>
                      </div>
                      <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                        {triad.trade_anchor.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                            <span className="text-primary font-bold shrink-0 mt-0.5">—</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expert Insider */}
                  {triad.expert_insider && triad.expert_insider.length > 0 && (
                    <div className="p-5 rounded-xl border border-border bg-card space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                          <h3 className="font-serif font-bold text-base text-violet-700 dark:text-violet-300 tracking-tight">
                            Expert & Industry Insider Perspective
                          </h3>
                        </div>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider text-violet-500 border-violet-500/30">
                          Analytical Forecast
                        </Badge>
                      </div>
                      <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                        {triad.expert_insider.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                            <span className="text-violet-600 dark:text-violet-400 font-bold shrink-0 mt-0.5">—</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Public Practitioner */}
                  {triad.public_practitioner && triad.public_practitioner.length > 0 && (
                    <div className="p-5 rounded-xl border border-border bg-card space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <h3 className="font-serif font-bold text-base text-blue-700 dark:text-blue-300 tracking-tight">
                            Public & Community Practitioner Sentiment
                          </h3>
                        </div>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider text-blue-500 border-blue-500/30">
                          Cultural Pulse
                        </Badge>
                      </div>
                      <div className="space-y-2 text-xs sm:text-sm text-foreground/90">
                        {triad.public_practitioner.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                            <span className="text-blue-600 dark:text-blue-400 font-bold shrink-0 mt-0.5">—</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </>
            ) : null}

            {/* 5. Section: Downstream Impact & Cultural Trajectory (if not using 4-section architecture) */}
            {!hasNarrativeSections && downstreamImpact && (
              <>
                <Separator className="my-8" />
                <section className="space-y-3 pb-8">
                  <div className="flex items-center gap-2.5">
                    <Target className="w-5 h-5 text-primary shrink-0" />
                    <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                      Downstream Impact & Second-Order Effects
                    </h2>
                  </div>
                  <div className="prose prose-neutral dark:prose-invert max-w-none">
                    <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-serif whitespace-pre-line">
                      {downstreamImpact}
                    </p>
                  </div>
                </section>
              </>
            )}

            {/* End of Dossier Sign-off */}
            <div className="pt-6 border-t border-border flex items-center justify-between text-xs text-muted-foreground font-mono tracking-wider">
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
