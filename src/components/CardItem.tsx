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
import { getCardCategory } from '../lib/database';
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

  // Format consensus color scheme with semantic contrast
  const getConsensusBadge = (delta: string) => {
    const lower = delta.toLowerCase();
    if (lower.includes('celebration') || lower.includes('positive')) {
      return (
        <Badge
          variant="outline"
          className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 capitalize text-[10px] font-medium tracking-tight px-2 py-0.5 h-5 shrink-0"
        >
          {delta}
        </Badge>
      );
    }
    if (lower.includes('backlash') || lower.includes('controversy') || lower.includes('polarization')) {
      return (
        <Badge
          variant="outline"
          className="border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 capitalize text-[10px] font-medium tracking-tight px-2 py-0.5 h-5 shrink-0"
        >
          {delta}
        </Badge>
      );
    }
    if (lower.includes('warning') || lower.includes('divided') || lower.includes('shift')) {
      return (
        <Badge
          variant="outline"
          className="border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 capitalize text-[10px] font-medium tracking-tight px-2 py-0.5 h-5 shrink-0"
        >
          {delta}
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="border-border/70 bg-muted/40 text-muted-foreground capitalize text-[10px] font-medium tracking-tight px-2 py-0.5 h-5 shrink-0"
      >
        {delta}
      </Badge>
    );
  };

  return (
    <Card
      onClick={() => onOpenCard(card, index)}
      className="group flex flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:border-primary/50 cursor-pointer text-left bg-card border border-border/80 dark:border-border/60 shadow-xs h-full min-h-[340px]"
    >
      {/* Card Header: Rank, Archetype, Status tags */}
      <CardHeader className="p-4 sm:p-5 pb-2.5 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2 min-h-[1.75rem]">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Rank */}
            <Badge variant="secondary" className="font-mono tabular-nums font-bold text-xs px-2 py-0.5 h-5">
              #{card.rank ?? index + 1}
            </Badge>

            {/* Archetype / Category */}
            <Badge variant="outline" className="text-xs capitalize font-medium px-2 py-0.5 h-5 border-border/80">
              {categoryLabel}
            </Badge>

            {/* Lifecycle Horizon */}
            {card.lifecycle_horizon && (
              <Badge variant="secondary" className="text-[10px] uppercase font-mono tracking-wider px-1.5 py-0.5 h-5">
                {card.lifecycle_horizon}
              </Badge>
            )}
          </div>

          {/* Consensus Delta Badge */}
          {consensusDelta && getConsensusBadge(consensusDelta)}
        </div>

        {/* Normalized Editorial Headline: Newsreader serif, 2 lines guaranteed height */}
        <CardTitle className="font-serif font-bold text-[16px] sm:text-[17px] leading-snug tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-2 h-[2.75rem] flex items-start pt-0.5">
          {headline}
        </CardTitle>
      </CardHeader>

      {/* Card Body: Standardized Key Takeaways and Attribution */}
      <CardContent className="px-4 sm:px-5 pb-3.5 pt-0 flex-1 flex flex-col justify-between">
        {/* Bullets with consistent row bounds & pixel-perfect baseline dot */}
        <div className="min-h-[5.5rem] flex flex-col justify-start">
          {takeaways.length > 0 && (
            <ul className="space-y-2">
              {takeaways.slice(0, 3).map((pt, idx) => (
                <li key={idx} className="text-xs text-muted-foreground leading-relaxed flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/85 shrink-0 mt-[5px]" />
                  <span className="line-clamp-2">{pt}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Lead Source attribution line with WCAG touch target */}
        <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-2.5 border-t border-border/40 mt-3 min-h-[1.75rem]">
          {card.lead_author ? (
            <span className="flex items-center gap-1.5 truncate max-w-[210px]">
              <User className="w-3 h-3 shrink-0 opacity-70" />
              <span className="truncate">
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
        {/* Signal Metrics with Tabular Numerals */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {metrics?.cultural_heat_score !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums font-medium text-foreground" title="Cultural Heat Score">
              <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <span>{Math.round(metrics.cultural_heat_score)}</span>
            </span>
          )}
          {metrics?.audience_interest_pct !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums font-medium text-foreground" title="Audience Interest">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>{metrics.audience_interest_pct}%</span>
            </span>
          )}
          {card.total_cluster_items !== undefined && (
            <span className="hidden xs:flex sm:flex items-center gap-1 font-mono tabular-nums text-[11px]" title="Cluster Items">
              <Layers className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span>{card.total_cluster_items}</span>
            </span>
          )}
          {card.total_cluster_comments !== undefined && (
            <span className="flex items-center gap-1 font-mono tabular-nums text-[11px]" title="Comments Analyzed">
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
            onClick={(e) => onOpenDeepAnalysis(card, e)}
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
