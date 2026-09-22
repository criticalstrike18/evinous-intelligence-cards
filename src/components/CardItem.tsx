import React from 'react';
import {
  Flame,
  TrendingUp,
  ExternalLink,
  FileSearch,
  Maximize2,
  MessageSquare,
  Layers,
  User,
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';
import { getCardCategory, getCardKeywords } from '../lib/database';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface CardItemProps {
  card: IntelligenceCard;
  index: number;
  onOpenCard: (card: IntelligenceCard, index: number) => void;
  onOpenDeepAnalysis: (card: IntelligenceCard, e: React.MouseEvent) => void;
}

export const CardItem: React.FC<CardItemProps> = ({
  card,
  index,
  onOpenCard,
  onOpenDeepAnalysis,
}) => {
  const quickRead = card.mode_1_quick_read;
  const metrics = card.frontend_serving_metrics;
  const takeaways = quickRead?.key_takeaways || [];
  const headline = quickRead?.headline || card.canonical_headline || 'Intelligence Item';
  const categoryLabel = getCardCategory(card);
  const consensusDelta = metrics?.consensus_delta?.replace(/_/g, ' ') || null;
  const keywords = getCardKeywords(card);

  // Calibrated semantic consensus badge scaling across themes
  const getConsensusBadge = (delta: string) => {
    const lower = delta.toLowerCase();
    if (lower.includes('celebration') || lower.includes('positive')) {
      return (
        <Badge
          variant="outline"
          className="border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-950/40 capitalize text-[11px] font-medium h-5 rounded-md px-2 py-0.5 tracking-normal"
        >
          {delta}
        </Badge>
      );
    }
    if (lower.includes('backlash') || lower.includes('divided')) {
      return (
        <Badge
          variant="outline"
          className="border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300 dark:border-rose-500/30 dark:bg-rose-950/40 capitalize text-[11px] font-medium h-5 rounded-md px-2 py-0.5 tracking-normal"
        >
          {delta}
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300 dark:border-amber-500/30 dark:bg-amber-950/40 capitalize text-[11px] font-medium h-5 rounded-md px-2 py-0.5 tracking-normal"
      >
        {delta}
      </Badge>
    );
  };

  return (
    <Card
      onClick={() => onOpenCard(card, index)}
      className="group flex flex-col justify-between overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1 hover:border-primary/50 border-border/80 bg-card text-card-foreground h-full"
    >
      {/* Top Header: Rank, Archetype/Category, Lifecycle horizon, Consensus */}
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge
              variant="secondary"
              className="font-mono tabular-nums text-[11px] font-semibold tracking-wider px-2 py-0.5 h-5 rounded-md bg-secondary text-secondary-foreground border border-border/60"
            >
              #{card.rank ?? index + 1}
            </Badge>
            <Badge
              variant="outline"
              className="capitalize text-[11px] font-medium tracking-normal px-2 py-0.5 h-5 rounded-md border-border/80 bg-background text-foreground"
            >
              {categoryLabel}
            </Badge>
            {card.lifecycle_horizon && (
              <Badge
                variant="secondary"
                className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 h-5 rounded-md text-muted-foreground bg-muted/50 border border-border/60"
              >
                {card.lifecycle_horizon}
              </Badge>
            )}
          </div>

          {consensusDelta && getConsensusBadge(consensusDelta)}
        </div>

        {/* Editorial Headline */}
        <CardTitle className="font-serif font-bold text-[16px] sm:text-[17px] leading-snug tracking-tight text-foreground line-clamp-2 pt-0.5 group-hover:text-primary transition-colors">
          {headline}
        </CardTitle>
      </CardHeader>

      {/* Content: Mode 1 Quick Read Takeaways & Source */}
      <CardContent className="px-4 sm:px-5 pb-4 pt-0 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {takeaways.slice(0, 3).map((point, idx) => (
            <div key={idx} className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary/85 shrink-0 mt-[5px]" />
              <span className="line-clamp-2">{point}</span>
            </div>
          ))}
        </div>

        {/* Topical Keywords / Entity Chips */}
        {keywords.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {keywords.map((kw, i) => (
              <span
                key={i}
                className="inline-flex items-center text-[10px] font-mono tracking-wider text-muted-foreground/80 bg-muted/40 hover:bg-muted/70 px-1.5 py-0.5 rounded border border-border/40 transition-colors"
              >
                #{kw}
              </span>
            ))}
          </div>
        )}

        {/* Metadata: Lead Author and Direct Source Link */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2.5 border-t border-border/50 mt-2 gap-2 flex-wrap">
          {card.lead_author ? (
            <span className="flex items-center gap-1.5 truncate max-w-[170px] sm:max-w-[200px]">
              <User className="w-3.5 h-3.5 shrink-0 opacity-70" />
              <span className="truncate text-[11px]">
                By <strong className="text-foreground/90 font-medium">{card.lead_author}</strong>
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground/60 italic text-[11px]">Evinous Cluster</span>
          )}
          {card.lead_url && (
            <a
              href={card.lead_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-primary/80 hover:text-primary hover:bg-primary/10 px-2 py-1 -my-1 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring shrink-0 ml-auto"
              title="Open Source Publication"
            >
              <span>Source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </CardContent>

      {/* Card Footer: Metrics & Actions consistently anchored */}
      <CardFooter className="px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2 bg-muted/20 border-t border-border/70 shrink-0 mt-auto">
        {/* Signal Metrics with Tabular Numerals & Monospace Tracking */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {metrics?.cultural_heat_score !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider font-medium text-foreground" title="Cultural Heat Score">
              <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <span>{Math.round(metrics.cultural_heat_score)}</span>
            </span>
          )}
          {metrics?.audience_interest_pct !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider font-medium text-foreground" title="Audience Interest">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>{metrics.audience_interest_pct}%</span>
            </span>
          )}
          {card.total_cluster_items !== undefined && (
            <span className="hidden xs:flex sm:flex items-center gap-1 font-mono tabular-nums tracking-wider text-[11px]" title="Cluster Items">
              <Layers className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span>{card.total_cluster_items}</span>
            </span>
          )}
          {card.total_cluster_comments !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider text-[11px]" title="Comments Analyzed">
              <MessageSquare className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span>{card.total_cluster_comments}</span>
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCard(card, index);
            }}
            className="h-7 text-xs px-2.5 gap-1.5 cursor-pointer hover:bg-muted"
            title="Open Card Spotlight"
          >
            <Maximize2 className="w-3 h-3" />
            <span className="hidden xs:inline">Spotlight</span>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDeepAnalysis(card, e);
            }}
            className="h-7 text-xs px-2.5 gap-1.5 cursor-pointer shadow-xs"
            title="Read Deep Analytical Dossier"
          >
            <FileSearch className="w-3 h-3" />
            <span>Analysis</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};
