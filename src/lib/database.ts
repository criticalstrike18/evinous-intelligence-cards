import type { RunRecord, IntelligenceCard } from '../types/card';

const STORAGE_KEY = 'evinous_intelligence_runs_v1';

export function getCardCategory(card: Partial<IntelligenceCard>): string {
  if (card.category && card.category.trim()) return card.category;
  if (card.archetype && card.archetype.trim()) {
    return card.archetype
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return 'General';
}

export function cleanSanitizedText(s: string): string {
  return s.replace(/[\ufffd]/g, '—').trim();
}

export function getCardHeadline(card: Partial<IntelligenceCard> | null | undefined): string {
  if (!card) return 'Untitled Story';
  const q = card.mode_1_quick_read as Record<string, unknown> | undefined;
  const d = card.mode_2_deep_analytical_dossier as Record<string, unknown> | undefined;
  const root = card as Record<string, unknown>;

  if (typeof q?.headline === 'string' && q.headline.trim()) return cleanSanitizedText(q.headline);
  if (typeof card.canonical_headline === 'string' && card.canonical_headline.trim()) return cleanSanitizedText(card.canonical_headline);
  if (typeof d?.headline === 'string' && d.headline.trim()) return cleanSanitizedText(d.headline);
  if (typeof root?.headline === 'string' && (root.headline as string).trim()) return cleanSanitizedText(root.headline as string);
  return 'Untitled Story';
}

export function getCardTakeaways(card: Partial<IntelligenceCard> | null | undefined): string[] {
  if (!card) return [];
  const q = card.mode_1_quick_read as Record<string, unknown> | undefined;
  const d = card.mode_2_deep_analytical_dossier as Record<string, unknown> | undefined;
  const root = card as Record<string, unknown>;

  const candidateLists = [
    q?.key_takeaways,
    q?.executive_takeaways,
    q?.takeaways,
    d?.key_takeaways,
    d?.executive_takeaways,
    d?.takeaways,
    root?.key_takeaways,
    root?.executive_takeaways,
    root?.takeaways,
  ];

  for (const cand of candidateLists) {
    if (Array.isArray(cand) && cand.length > 0) {
      return cand
        .map((item) => {
          if (typeof item === 'string') return cleanSanitizedText(item);
          if (typeof item === 'object' && item !== null && 'text' in item) {
            return cleanSanitizedText(String((item as { text: unknown }).text));
          }
          return '';
        })
        .filter(Boolean);
    }
  }
  return [];
}

export function getCardMetrics(card: Partial<IntelligenceCard> | null | undefined): {
  heatScore?: number;
  interestPct?: number;
  sourcesCount?: number;
  commentsCount?: number;
} {
  if (!card) return {};
  const f = card.frontend_serving_metrics as Record<string, unknown> | undefined;
  const q = card.mode_1_quick_read as Record<string, unknown> | undefined;
  const root = card as Record<string, unknown>;

  const heatScore =
    typeof root?.heat_score === 'number'
      ? root.heat_score
      : typeof f?.cultural_heat_score === 'number'
      ? f.cultural_heat_score
      : typeof q?.cultural_heat_score === 'number'
      ? q.cultural_heat_score
      : typeof root?.cultural_heat_score === 'number'
      ? (root.cultural_heat_score as number)
      : undefined;

  const interestPct =
    typeof root?.interest_pct === 'number'
      ? root.interest_pct
      : typeof f?.audience_interest_pct === 'number'
      ? f.audience_interest_pct
      : typeof q?.audience_interest_pct === 'number'
      ? q.audience_interest_pct
      : typeof root?.audience_interest_pct === 'number'
      ? (root.audience_interest_pct as number)
      : undefined;

  const sourcesCount =
    typeof card.total_cluster_items === 'number'
      ? card.total_cluster_items
      : typeof root?.sources_count === 'number'
      ? (root.sources_count as number)
      : undefined;

  const commentsCount =
    typeof card.total_cluster_comments === 'number'
      ? card.total_cluster_comments
      : typeof root?.comments_count === 'number'
      ? (root.comments_count as number)
      : undefined;

  return { heatScore, interestPct, sourcesCount, commentsCount };
}

export function getCardKeywords(card: Partial<IntelligenceCard>): string[] {
  if (Array.isArray(card.keywords) && card.keywords.length > 0) {
    return card.keywords.slice(0, 3);
  }
  if (Array.isArray(card.tags) && card.tags.length > 0) {
    return card.tags.slice(0, 3);
  }
  if (Array.isArray(card.entities) && card.entities.length > 0) {
    return card.entities.slice(0, 3);
  }

  const results: string[] = [];

  // 1. Archetype / Topic
  if (card.archetype) {
    const cleanArchetype = card.archetype
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    results.push(cleanArchetype);
  }

  // 2. Story entity from story_id
  if (card.story_id) {
    const parts = card.story_id
      .replace(/^evt_[a-z]+_/, '')
      .replace(/_\d{4}$/, '')
      .split('_');
    if (parts.length > 0 && parts[0]) {
      const entity = parts
        .slice(0, 2)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ');
      if (entity && !results.includes(entity)) {
        results.push(entity);
      }
    }
  }

  // 3. Lead Author or entity
  if (card.lead_author && !card.lead_author.toLowerCase().includes('bot') && results.length < 3) {
    if (!results.includes(card.lead_author)) {
      results.push(card.lead_author);
    }
  }

  return results.slice(0, 3);
}

export function sanitizeCards(rawCards: readonly unknown[] | unknown[]): IntelligenceCard[] {
  return rawCards.map((item, idx) => {
    const card = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
    const archetype = (card.archetype as string) || (card.category as string) || 'general';
    const category = getCardCategory({
      category: card.category as string,
      archetype,
    });

    const headline = getCardHeadline(card as Partial<IntelligenceCard>);
    const takeaways = getCardTakeaways(card as Partial<IntelligenceCard>);
    const metrics = getCardMetrics(card as Partial<IntelligenceCard>);

    const rawQ = (card.mode_1_quick_read as Record<string, unknown>) || {};
    const rawD = (card.mode_2_deep_analytical_dossier as Record<string, unknown>) || {};
    const rawF = (card.frontend_serving_metrics as Record<string, unknown>) || {};

    const normalizedQ = {
      ...rawQ,
      headline,
      key_takeaways: takeaways,
      executive_takeaways: takeaways,
    };

    const normalizedF = {
      ...rawF,
      ...(metrics.heatScore !== undefined ? { cultural_heat_score: metrics.heatScore } : {}),
      ...(metrics.interestPct !== undefined ? { audience_interest_pct: metrics.interestPct } : {}),
    };

    return {
      ...card,
      story_id: (card.story_id as string) || `card-${Date.now()}-${idx}`,
      rank: (card.rank as number) ?? idx + 1,
      lifecycle_horizon: (card.lifecycle_horizon as string) || 'active',
      is_final_outcome: Boolean(card.is_final_outcome),
      canonical_headline: headline,
      archetype,
      category,
      lead_author: (card.lead_author as string) || undefined,
      lead_url: (card.lead_url as string) || undefined,
      total_cluster_items: (card.total_cluster_items as number) ?? metrics.sourcesCount ?? 0,
      total_cluster_comments: (card.total_cluster_comments as number) ?? metrics.commentsCount ?? 0,
      heat_score: metrics.heatScore,
      interest_pct: metrics.interestPct,
      frontend_serving_metrics: normalizedF,
      mode_1_quick_read: normalizedQ,
      mode_2_deep_analytical_dossier: rawD,
    } as IntelligenceCard;
  });
}

/**
 * Sorts runs latest-first, prioritizing run numbers (e.g., Run 11 > Run 10)
 * and sub-sorting by uploaded_at timestamp descending.
 */
export function sortRunsLatestFirst(runs: RunRecord[]): RunRecord[] {
  return [...runs].sort((a, b) => {
    const extractRunNum = (r: RunRecord) => {
      const matchName = r.run_name?.match(/Run\s*(\d+)/i);
      if (matchName) return parseInt(matchName[1], 10);
      const matchId = r.id?.match(/run_(\d+)/i);
      if (matchId) return parseInt(matchId[1], 10);
      return null;
    };

    const numA = extractRunNum(a);
    const numB = extractRunNum(b);

    // Higher run number comes first
    if (numA !== null && numB !== null && numA !== numB) {
      return numB - numA;
    }

    // Fallback to uploaded_at timestamp descending
    const timeA = new Date(a.uploaded_at).getTime() || 0;
    const timeB = new Date(b.uploaded_at).getTime() || 0;
    return timeB - timeA;
  });
}

/**
 * Loads all recorded runs from local storage or cloud ingestion endpoint
 */
export async function fetchAllRuns(): Promise<RunRecord[]> {
  const apiEndpoint = import.meta.env.VITE_RUNS_API_URL || '/api/runs';
  try {
    const res = await fetch(apiEndpoint, { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const formatted = data.map((run: RunRecord) => {
          const sanitizedCards = sanitizeCards(run.cards || []);
          const categoriesSet = new Set<string>();
          sanitizedCards.forEach((c) => {
            if (c.category) categoriesSet.add(c.category);
          });
          return {
            ...run,
            cards: sanitizedCards,
            categories: Array.from(categoriesSet),
          };
        }) as RunRecord[];
        return sortRunsLatestFirst(formatted);
      }
    }
  } catch {
    // Ingestion worker not reachable or in standalone static mode; fallback to persistent local store
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return sortRunsLatestFirst(parsed);
      }
    } catch {
      // Fallback
    }
  }
  return [];
}

/**
 * Persists a new run record locally and attempts to sync to backend D1 database
 */
export async function saveRun(run: RunRecord): Promise<void> {
  const existing = await fetchAllRuns();
  const filtered = existing.filter((r) => r.id !== run.id);
  const updated = sortRunsLatestFirst([run, ...filtered]);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  // Sync with cloud ingestion endpoint if available
  const apiEndpoint = import.meta.env.VITE_RUNS_API_URL || '/api/runs';
  try {
    await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(run),
    });
  } catch {
    // Local storage acts as offline-first backup
  }
}

/**
 * Updates tags/labels on an existing run record
 */
export async function updateRunLabels(runId: string, labels: string[]): Promise<void> {
  const runs = await fetchAllRuns();
  const updated = runs.map((r) => (r.id === runId ? { ...r, labels } : r));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  const apiEndpoint = import.meta.env.VITE_RUNS_API_URL || '/api/runs';
  try {
    await fetch(apiEndpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: runId, labels }),
    });
  } catch {
    // Local storage acts as offline-first backup
  }
}
