import React from 'react';
import {
  Flame,
  TrendingUp,
  Maximize2,
  FileSearch,
  User,
  ExternalLink,
  Layers,
  MessageSquare,
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';
import { getCardCategory, getCardKeywords } from '../lib/database';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface CardItemProps {
  card: IntelligenceCard;
  index: number;
  onOpenSpotlight: () => void;
  onOpenDeepAnalysis: () => void;
  onOpenCard?: (card: IntelligenceCard, index: number) => void;
}

export const CardItem: React.FC<CardItemProps> = ({
  card,
  index,
  onOpenSpotlight,
  onOpenDeepAnalysis,
  onOpenCard = onOpenSpotlight,
}) => {
  const headline =
    card.mode_1_quick_read?.headline ||
    card.canonical_headline ||
    'Untitled Story';

  const takeaways = card.mode_1_quick_read?.executive_takeaways || [];
  const metrics = card.frontend_serving_metrics;
  const keywords = getCardKeywords(card);
  const categoryLabel = getCardCategory(card);
  const consensusDelta = card.mode_1_quick_read?.consensus_delta;

  const getConsensusBadge = (delta: string) => {
    const l = delta.toLowerCase();
    if (l.includes('backlash') || l.includes('divided')) {
      return (
        <Badge
          variant="outline"
          className="border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300 dark:border-rose-500/30 dark:bg-rose-950/40 capitalize text-[10px] sm:text-[11px] font-medium tracking-normal px-2 py-0.5 h-5 rounded-md shrink-0"
        >
          {delta}
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300 dark:border-amber-500/30 dark:bg-amber-950/40 capitalize text-[10px] sm:text-[11px] font-medium tracking-normal px-2 py-0.5 h-5 rounded-md shrink-0"
      >
        {delta}
      </Badge>
    );
  };

  return (
    <Card
      onClick={() => onOpenCard(card, index)}
      className="group flex flex-col justify-between overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-1 hover:border-primary/50 border-border/80 bg-card text-card-foreground h-full min-w-0"
    >
      {/* Top Header: Rank, Archetype/Category, Lifecycle horizon, Consensus */}
      <CardHeader className="p-4 sm:p-5 pb-3 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <Badge
              variant="secondary"
              className="font-mono tabular-nums text-[11px] font-semibold tracking-wider px-2 py-0.5 h-5 rounded-md bg-secondary text-secondary-foreground border border-border/60 shrink-0"
            >
              #{card.rank ?? index + 1}
            </Badge>
            <Badge
              variant="outline"
              className="capitalize text-[11px] font-medium tracking-normal px-2 py-0.5 h-5 rounded-md border-border/80 bg-background text-foreground truncate max-w-[130px] sm:max-w-none"
            >
              {categoryLabel}
            </Badge>
            {card.lifecycle_horizon && (
              <Badge
                variant="secondary"
                className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 h-5 rounded-md text-muted-foreground bg-muted/50 border border-border/60 shrink-0"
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
                className="inline-flex items-center text-[10px] font-mono tracking-wider text-muted-foreground/80 bg-muted/40 hover:bg-muted/70 px-1.5 py-0.5 rounded border border-border/40 transition-colors truncate max-w-[150px] sm:max-w-none"
              >
                #{kw}
              </span>
            ))}
          </div>
        )}

        {/* Metadata: Lead Author and Direct Source Link */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2.5 border-t border-border/50 mt-2 gap-2 flex-wrap min-w-0">
          {card.lead_author ? (
            <span className="flex items-center gap-1.5 truncate max-w-[160px] sm:max-w-[200px]">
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
              className="inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-primary/85 hover:text-primary hover:bg-primary/10 px-2.5 h-7 sm:h-8 rounded-md border border-border/40 hover:border-primary/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 shrink-0 ml-auto cursor-pointer relative after:absolute after:-inset-2 after:content-['']"
              title="Open Source Publication"
            >
              <span>Source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </CardContent>

      {/* Card Footer: Metrics & Actions consistently anchored */}
      <CardFooter className="px-3.5 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-2 bg-muted/20 border-t border-border/70 shrink-0 mt-auto min-w-0">
        {/* Signal Metrics with Tabular Numerals & Consistent Verbal Descriptors */}
        <div className="flex items-center gap-2.5 sm:gap-3 text-xs text-muted-foreground">
          {metrics?.cultural_heat_score !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider font-medium text-foreground" title="Cultural Heat Score">
              <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <span>{Math.round(metrics.cultural_heat_score)}</span>
              <span className="text-[11px] font-sans font-normal text-muted-foreground hidden sm:inline">Heat</span>
            </span>
          )}
          {metrics?.audience_interest_pct !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums tracking-wider font-medium text-foreground" title="Audience Interest">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>{metrics.audience_interest_pct}%</span>
              <span className="text-[11px] font-sans font-normal text-muted-foreground hidden sm:inline">Interest</span>
            </span>
          )}
          {card.total_cluster_items !== undefined && (
            <span className="hidden sm:flex items-center gap-1 font-mono tabular-nums tracking-wider text-[11px]" title="Cluster Items">
              <Layers className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span>{card.total_cluster_items}</span>
              <span className="text-[11px] font-sans font-normal text-muted-foreground hidden lg:inline">Sources</span>
            </span>
          )}
          {card.total_cluster_comments !== undefined && (
            <span className="hidden sm:flex items-center gap-1 font-mono tabular-nums tracking-wider text-[11px]" title="Comments Analyzed">
              <MessageSquare className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span>{card.total_cluster_comments}</span>
              <span className="text-[11px] font-sans font-normal text-muted-foreground hidden lg:inline">Comments</span>
            </span>
          )}
        </div>

        {/* Action Buttons standardized to h-8 button scale */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCard(card, index);
            }}
            className="h-8 text-xs px-2 sm:px-2.5 gap-1.5 cursor-pointer hover:bg-muted"
            title="Open Card Spotlight"
          >
            <Maximize2 className="w-3 h-3" />
            <span className="hidden sm:inline">Spotlight</span>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDeepAnalysis();
            }}
            className="h-8 text-xs px-2.5 gap-1.5 cursor-pointer shadow-xs"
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
