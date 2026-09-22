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
  FileText,
  MessageSquare,
  Layers,
  User,
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent } from './ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-4xl h-[90vh] flex flex-col rounded-xl bg-card border border-border shadow-2xl overflow-hidden my-auto text-left">
        {/* Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-border bg-card shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="p-2.5 rounded-lg bg-primary text-primary-foreground shrink-0 mt-0.5">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="font-mono text-xs font-bold px-2 py-0.5">
                    Rank #{card.rank || 1}
                  </Badge>
                  <Badge variant="outline" className="capitalize text-xs">
                    {categoryLabel}
                  </Badge>
                  {card.lifecycle_horizon && (
                    <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                      {card.lifecycle_horizon}
                    </Badge>
                  )}
                  {consensusDelta && (
                    <Badge variant="outline" className="capitalize text-xs text-primary border-primary/30">
                      {consensusDelta}
                    </Badge>
                  )}
                </div>
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground line-clamp-2">
                  {dossier?.headline || card.canonical_headline}
                </h2>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 rounded-full shrink-0 cursor-pointer"
              aria-label="Close dossier"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Scrollable Content Body with Tabs */}
        <Tabs defaultValue="triad" className="flex-1 flex flex-col min-h-0">
          <div className="px-4 sm:px-6 pt-3 pb-2 border-b border-border/50 shrink-0 bg-muted/20">
            <TabsList className="grid grid-cols-3 w-full sm:w-auto h-9">
              <TabsTrigger value="triad" className="text-xs">
                Perspective Triad
              </TabsTrigger>
              <TabsTrigger value="summary" className="text-xs">
                Executive Overview
              </TabsTrigger>
              <TabsTrigger value="strategic" className="text-xs">
                Strategic Impact
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1 p-4 sm:p-6">
            {/* Tab 1: Perspective Triad */}
            <TabsContent value="triad" className="mt-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Trade Anchor */}
                <Card className="border-border/80 shadow-xs flex flex-col">
                  <CardHeader className="p-4 pb-3 space-y-1">
                    <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Trade Anchor</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Verified industry reporting & data
                    </p>
                  </CardHeader>
                  <Separator />
                  <CardContent className="p-4 pt-3 flex-1 text-xs space-y-2.5">
                    {triad?.trade_anchor && triad.trade_anchor.length > 0 ? (
                      triad.trade_anchor.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-foreground/90 leading-relaxed">
                          <span className="text-primary font-bold shrink-0 mt-0.5">•</span>
                          <span>{item}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground italic">No trade anchor records available.</p>
                    )}
                  </CardContent>
                </Card>

                {/* 2. Expert Insider */}
                <Card className="border-border/80 shadow-xs flex flex-col">
                  <CardHeader className="p-4 pb-3 space-y-1">
                    <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 font-semibold text-xs uppercase tracking-wider">
                      <TrendingUp className="w-4 h-4" />
                      <span>Expert & Insider</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Analytical commentary & forecasts
                    </p>
                  </CardHeader>
                  <Separator />
                  <CardContent className="p-4 pt-3 flex-1 text-xs space-y-2.5">
                    {triad?.expert_insider && triad.expert_insider.length > 0 ? (
                      triad.expert_insider.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-foreground/90 leading-relaxed">
                          <span className="text-violet-500 font-bold shrink-0 mt-0.5">•</span>
                          <span>{item}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground italic">No expert commentary available.</p>
                    )}
                  </CardContent>
                </Card>

                {/* 3. Public Practitioner */}
                <Card className="border-border/80 shadow-xs flex flex-col">
                  <CardHeader className="p-4 pb-3 space-y-1">
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider">
                      <Users className="w-4 h-4" />
                      <span>Public Discourse</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Audience consensus & sentiment
                    </p>
                  </CardHeader>
                  <Separator />
                  <CardContent className="p-4 pt-3 flex-1 text-xs space-y-2.5">
                    {triad?.public_practitioner && triad.public_practitioner.length > 0 ? (
                      triad.public_practitioner.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-foreground/90 leading-relaxed">
                          <span className="text-emerald-500 font-bold shrink-0 mt-0.5">•</span>
                          <span>{item}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground italic">No public commentary available.</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick takeaways box inside Triad tab */}
              <Card className="p-4 bg-muted/30 border-border/80">
                <span className="text-xs font-semibold uppercase tracking-wider font-mono text-muted-foreground block mb-2">
                  Takeaway Summary
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-foreground/90">
                  {takeaways.map((pt, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-primary font-bold shrink-0">•</span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>

            {/* Tab 2: Executive Overview */}
            <TabsContent value="summary" className="mt-0 space-y-6">
              {/* Serving Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card className="p-3">
                  <span className="text-[11px] font-mono text-muted-foreground uppercase block">
                    Cultural Heat
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 font-mono font-semibold text-sm">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span>{metrics?.cultural_heat_score ? Math.round(metrics.cultural_heat_score) : 'N/A'}</span>
                  </div>
                </Card>

                <Card className="p-3">
                  <span className="text-[11px] font-mono text-muted-foreground uppercase block">
                    Audience Interest
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 font-semibold text-sm">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    <span>{metrics?.audience_interest_pct ?? 0}%</span>
                  </div>
                </Card>

                <Card className="p-3">
                  <span className="text-[11px] font-mono text-muted-foreground uppercase block">
                    Cluster Sources
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 text-sm font-semibold">
                    <Layers className="w-4 h-4 text-muted-foreground" />
                    <span>{card.total_cluster_items ?? 1} items</span>
                  </div>
                </Card>

                <Card className="p-3">
                  <span className="text-[11px] font-mono text-muted-foreground uppercase block">
                    Discourse Volume
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 text-sm font-semibold">
                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    <span>{card.total_cluster_comments ?? 0} comments</span>
                  </div>
                </Card>
              </div>

              {/* Complete Key Takeaways List */}
              <Card className="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider font-mono text-muted-foreground block mb-3">
                  Synthesized Intelligence Takeaways
                </span>
                <ul className="space-y-3">
                  {takeaways.map((pt, idx) => (
                    <li key={idx} className="text-sm text-foreground/90 leading-relaxed flex items-start gap-2.5">
                      <span className="text-primary font-bold shrink-0 mt-0.5">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* Original Lead Source */}
              {(card.lead_author || card.lead_url || card.canonical_headline) && (
                <Card className="p-4 bg-muted/20">
                  <span className="text-xs font-mono uppercase text-muted-foreground block mb-1">
                    Canonical Anchor Source
                  </span>
                  <p className="text-xs text-foreground font-medium mb-2">
                    {card.canonical_headline}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    {card.lead_author && (
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        <span>Author: {card.lead_author}</span>
                      </span>
                    )}
                    {card.lead_url && (
                      <a
                        href={card.lead_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <span>Open Canonical Source</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </Card>
              )}
            </TabsContent>

            {/* Tab 3: Strategic Impact */}
            <TabsContent value="strategic" className="mt-0 space-y-6">
              {/* Strategic Context */}
              {dossier?.strategic_context && (
                <Card className="p-5 border-l-4 border-l-primary">
                  <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider mb-2">
                    <Compass className="w-4 h-4" />
                    <span>Strategic Context & Macro Horizon</span>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {dossier.strategic_context}
                  </p>
                </Card>
              )}

              {/* Downstream Impact */}
              {dossier?.downstream_impact && (
                <Card className="p-5 border-l-4 border-l-emerald-500">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider mb-2">
                    <Target className="w-4 h-4" />
                    <span>Downstream Forecasts & Follow-Up Signals</span>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {dossier.downstream_impact}
                  </p>
                </Card>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-border bg-muted/20 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground truncate">
            {card.lead_url && (
              <a
                href={card.lead_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-primary hover:underline truncate"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Open Source Article</span>
              </a>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="cursor-pointer"
          >
            Close Dossier
          </Button>
        </div>
      </div>
    </div>
  );
};
