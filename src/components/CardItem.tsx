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
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';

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
  const categoryLabel = card.category || card.archetype?.replace(/_/g, ' ') || 'Intelligence';
  const consensusDelta = metrics?.consensus_delta?.replace(/_/g, ' ') || null;

  // Format consensus color scheme
  const getConsensusBadge = (delta: string) => {
    const lower = delta.toLowerCase();
    if (lower.includes('celebration') || lower.includes('positive')) {
      return (
        <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 capitalize text-[10px]">
          {delta}
        </Badge>
      );
    }
    if (lower.includes('backlash') || lower.includes('divided')) {
      return (
        <Badge variant="outline" className="border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 capitalize text-[10px]">
          {delta}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 capitalize text-[10px]">
        {delta}
      </Badge>
    );
  };

  return (
    <Card
      onClick={() => onOpenCard(card, index)}
      className="group relative flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:border-primary/50 cursor-pointer overflow-hidden text-left"
    >
      <div>
        {/* Card Header: Rank, Archetype, Status tags */}
        <CardHeader className="p-4 sm:p-5 pb-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Rank */}
              <Badge variant="secondary" className="font-mono font-bold text-xs px-2 py-0.5">
                #{card.rank ?? index + 1}
              </Badge>

              {/* Archetype / Category */}
              <Badge variant="outline" className="text-xs capitalize font-medium">
                {categoryLabel}
              </Badge>

              {/* Lifecycle Horizon */}
              {card.lifecycle_horizon && (
                <Badge variant="secondary" className="text-[10px] uppercase font-mono tracking-wider">
                  {card.lifecycle_horizon}
                </Badge>
              )}
            </div>

            {/* Consensus Delta Badge */}
            {consensusDelta && getConsensusBadge(consensusDelta)}
          </div>

          {/* Headline */}
          <CardTitle className="text-base font-semibold leading-snug group-hover:text-primary transition-colors pt-1">
            {headline}
          </CardTitle>
        </CardHeader>

        {/* Card Body: Key Takeaways */}
        <CardContent className="p-4 sm:p-5 pt-0 space-y-3">
          {takeaways.length > 0 && (
            <ul className="space-y-2">
              {takeaways.map((pt, idx) => (
                <li key={idx} className="text-xs text-muted-foreground leading-relaxed flex items-start gap-2">
                  <span className="text-primary font-bold shrink-0 leading-tight">•</span>
                  <span className="line-clamp-2">{pt}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Lead Source attribution */}
          {(card.lead_author || card.lead_url) && (
            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
              {card.lead_author && (
                <span className="flex items-center gap-1 truncate max-w-[200px]">
                  <User className="w-3 h-3 shrink-0" />
                  <span className="truncate">{card.lead_author}</span>
                </span>
              )}
              {card.lead_url && (
                <a
                  href={card.lead_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1 hover:text-foreground text-primary/80 shrink-0 ml-auto"
                  title="Open Source URL"
                >
                  <span>Source</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
        </CardContent>
      </div>

      {/* Card Footer: Metrics & Actions */}
      <div>
        <Separator />
        <CardFooter className="p-4 sm:p-5 pt-3 pb-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-muted/20">
          {/* Signal Metrics */}
          <div className="flex items-center gap-3.5 text-xs text-muted-foreground flex-wrap">
            {metrics?.cultural_heat_score !== undefined && (
              <span className="flex items-center gap-1 font-mono font-medium text-foreground" title="Cultural Heat Score">
                <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>{Math.round(metrics.cultural_heat_score)}</span>
              </span>
            )}
            {metrics?.audience_interest_pct !== undefined && (
              <span className="flex items-center gap-1 font-medium text-foreground" title="Audience Interest">
                <TrendingUp className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>{metrics.audience_interest_pct}%</span>
              </span>
            )}
            {card.total_cluster_items !== undefined && (
              <span className="flex items-center gap-1" title="Cluster Items">
                <Layers className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span>{card.total_cluster_items}</span>
              </span>
            )}
            {card.total_cluster_comments !== undefined && (
              <span className="flex items-center gap-1" title="Comments Analyzed">
                <MessageSquare className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span>{card.total_cluster_comments}</span>
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCard(card, index);
              }}
              className="h-7 text-xs px-2.5 gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Center</span>
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={(e) => onOpenDeepAnalysis(card, e)}
              className="h-7 text-xs px-2.5 gap-1.5 cursor-pointer shadow-xs"
            >
              <FileSearch className="w-3 h-3" />
              <span>Analysis</span>
            </Button>
          </div>
        </CardFooter>
      </div>
    </Card>
  );
};
