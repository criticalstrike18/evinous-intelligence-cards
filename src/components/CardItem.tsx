import React from 'react';
import { 
  Flame, 
  ExternalLink, 
  FileSearch, 
  ChevronRight, 
  MessageSquare 
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';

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

  return (
    <div
      onClick={() => onOpenCard(card, index)}
      className="group relative flex flex-col justify-between p-5 rounded-xl border bg-white dark:bg-[#121215] border-slate-200 dark:border-zinc-800/80 hover:border-blue-400 dark:hover:border-blue-500/50 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden text-left"
    >
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Rank badge */}
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
              #{card.rank ?? index + 1}
            </span>
            
            {/* Category badge */}
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40">
              {card.category || card.archetype || 'Intelligence'}
            </span>

            {/* Lifecycle horizon */}
            {card.lifecycle_horizon && (
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/40">
                {card.lifecycle_horizon}
              </span>
            )}
          </div>

          {/* Quick Deep Analysis Trigger icon */}
          <button
            onClick={(e) => onOpenDeepAnalysis(card, e)}
            title="Inspect Deep Analysis Dossier"
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
          >
            <FileSearch className="w-4 h-4" />
          </button>
        </div>

        {/* Headline */}
        <h3 className="font-semibold text-slate-900 dark:text-zinc-100 text-base leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-3">
          {headline}
        </h3>

        {/* Key Takeaways preview (First 2 points) */}
        {takeaways.length > 0 && (
          <ul className="space-y-1.5 mb-4">
            {takeaways.slice(0, 2).map((pt, idx) => (
              <li key={idx} className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed flex items-start gap-1.5 line-clamp-2">
                <span className="text-blue-500 font-bold shrink-0 leading-tight">•</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer Metrics & Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mt-2">
        <div className="flex items-center gap-3">
          {metrics?.cultural_heat_score !== undefined && (
            <div className="flex items-center gap-1 font-mono text-[11px]" title="Cultural Heat Score">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>{Math.round(metrics.cultural_heat_score)}</span>
            </div>
          )}
          {card.total_cluster_comments !== undefined && (
            <div className="flex items-center gap-1 text-[11px]" title="Cluster Comments Analyzed">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>{card.total_cluster_comments}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {card.lead_url && (
            <a
              href={card.lead_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1 hover:text-slate-900 dark:hover:text-zinc-100"
              title="Open Source Article"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <div className="flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
            <span>Center Card</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
};
