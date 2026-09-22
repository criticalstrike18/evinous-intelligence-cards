import React, { useEffect } from 'react';
import { 
  X, 
  ExternalLink, 
  ShieldCheck, 
  Users, 
  TrendingUp, 
  Flame, 
  Compass, 
  Target, 
  FileText 
} from 'lucide-react';
import type { IntelligenceCard } from '../types/card';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/80 dark:bg-black/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-[#121215] border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-auto text-left">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-sm">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-mono font-bold tracking-wider text-blue-600 dark:text-blue-400">
                  Mode 2 Analytical Dossier
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                  Rank #{card.rank || 1}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100 mt-0.5 line-clamp-1">
                {dossier?.headline || card.canonical_headline}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dossier"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto p-5 sm:p-8 space-y-8">
          
          {/* Executive Overview & Serving Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-200/80 dark:border-zinc-800/80">
            <div>
              <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                Category / Archetype
              </span>
              <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mt-1 block">
                {card.category || card.archetype}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                Cultural Heat
              </span>
              <span className="text-sm font-semibold text-orange-600 dark:text-orange-400 mt-1 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                {metrics?.cultural_heat_score ? Math.round(metrics.cultural_heat_score) : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                Audience Interest
              </span>
              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1 block">
                {metrics?.audience_interest_pct ? `${metrics.audience_interest_pct}%` : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">
                Consensus Delta
              </span>
              <span className="text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mt-1 block truncate">
                {metrics?.consensus_delta ? String(metrics.consensus_delta).replace(/_/g, ' ') : 'stable'}
              </span>
            </div>
          </div>

          {/* Deep Summary Key Takeaways */}
          {dossier?.key_takeaways && dossier.key_takeaways.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-3 flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-500" />
                Executive Summary & Key Takeaways
              </h3>
              <div className="space-y-2.5">
                {dossier.key_takeaways.map((point, idx) => (
                  <div 
                    key={idx} 
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800/60 text-sm text-slate-700 dark:text-zinc-200 leading-relaxed flex items-start gap-3"
                  >
                    <span className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-mono text-xs flex items-center justify-center shrink-0 font-bold mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Perspective Triad: Trade Anchor, Expert Insider & Public Practitioner */}
          {triad && (
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-4 flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-500" />
                Triad Perspectives (Trade, Expert & Public Discourse)
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* 1. Trade Anchor */}
                <div className="p-4 rounded-xl border bg-slate-50/50 dark:bg-zinc-900/30 border-slate-200/80 dark:border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-zinc-100">
                      <ShieldCheck className="w-4 h-4 text-indigo-500" />
                      <h4 className="text-xs font-bold uppercase tracking-wider">
                        Trade Anchor
                      </h4>
                    </div>
                    <ul className="space-y-2">
                      {triad.trade_anchor?.map((item, idx) => (
                        <li key={idx} className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed flex items-start gap-2">
                          <span className="text-indigo-500 font-bold shrink-0">•</span>
                          <span>{item}</span>
                        </li>
                      )) || (
                        <li className="text-xs text-slate-400">No trade anchor records available.</li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* 2. Expert Insider */}
                <div className="p-4 rounded-xl border bg-slate-50/50 dark:bg-zinc-900/30 border-slate-200/80 dark:border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-zinc-100">
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                      <h4 className="text-xs font-bold uppercase tracking-wider">
                        Expert Opinion
                      </h4>
                    </div>
                    <ul className="space-y-2">
                      {triad.expert_insider?.map((item, idx) => (
                        <li key={idx} className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed flex items-start gap-2">
                          <span className="text-emerald-500 font-bold shrink-0">•</span>
                          <span>{item}</span>
                        </li>
                      )) || (
                        <li className="text-xs text-slate-400">No expert opinions recorded.</li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* 3. Public Practitioner */}
                <div className="p-4 rounded-xl border bg-slate-50/50 dark:bg-zinc-900/30 border-slate-200/80 dark:border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-zinc-100">
                      <Users className="w-4 h-4 text-amber-500" />
                      <h4 className="text-xs font-bold uppercase tracking-wider">
                        Public Opinion
                      </h4>
                    </div>
                    <ul className="space-y-2">
                      {triad.public_practitioner?.map((item, idx) => (
                        <li key={idx} className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed flex items-start gap-2">
                          <span className="text-amber-500 font-bold shrink-0">•</span>
                          <span>{item}</span>
                        </li>
                      )) || (
                        <li className="text-xs text-slate-400">No public practitioner records.</li>
                      )}
                    </ul>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Strategic Context & Downstream Impact */}
          {(dossier?.strategic_context || dossier?.downstream_impact) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dossier.strategic_context && (
                <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 mb-2">
                    Strategic Context
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {dossier.strategic_context}
                  </p>
                </div>
              )}

              {dossier.downstream_impact && (
                <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-2">
                    Downstream Impact
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {dossier.downstream_impact}
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40 flex items-center justify-between">
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            Story ID: <code className="font-mono text-slate-700 dark:text-zinc-300">{card.story_id}</code>
          </div>

          <div className="flex items-center gap-3">
            {card.lead_url && (
              <a
                href={card.lead_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-colors"
              >
                <span>Lead Source</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-white dark:text-zinc-950 hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
