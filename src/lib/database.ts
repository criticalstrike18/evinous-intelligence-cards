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

export function sanitizeCards(rawCards: readonly unknown[] | unknown[]): IntelligenceCard[] {
  return rawCards.map((item, idx) => {
    const card = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
    const archetype = (card.archetype as string) || (card.category as string) || 'general';
    const category = getCardCategory({
      category: card.category as string,
      archetype,
    });
    
    return {
      story_id: (card.story_id as string) || `card-${Date.now()}-${idx}`,
      rank: (card.rank as number) ?? idx + 1,
      lifecycle_horizon: (card.lifecycle_horizon as string) || 'active',
      is_final_outcome: Boolean(card.is_final_outcome),
      canonical_headline: (card.canonical_headline as string) || (card.headline as string) || 'Untitled Story',
      archetype,
      category,
      lead_author: (card.lead_author as string) || undefined,
      lead_url: (card.lead_url as string) || undefined,
      total_cluster_items: (card.total_cluster_items as number) || 0,
      total_cluster_comments: (card.total_cluster_comments as number) || 0,
      frontend_serving_metrics: (card.frontend_serving_metrics as Record<string, unknown>) || {},
      mode_1_quick_read: (card.mode_1_quick_read as Record<string, unknown>) || {},
      mode_2_deep_analytical_dossier: (card.mode_2_deep_analytical_dossier as Record<string, unknown>) || {},
      ...card,
    } as IntelligenceCard;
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
        return data.map((run: RunRecord) => {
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
      }
    }
  } catch {
    // Ingestion worker not reachable or in standalone static mode; fallback to persistent local store
  }

  // Resilient browser-native local store
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((run: RunRecord) => {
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
      }
    }
  } catch (err) {
    console.error('Failed to load runs from local store:', err);
  }

  return [];
}

/**
 * Saves a run to both persistent local store and pushes to ingestion endpoint if available
 */
export async function saveRun(run: RunRecord): Promise<void> {
  // 1. Always persist locally
  try {
    const existing = await fetchAllRuns();
    const filtered = existing.filter((r) => r.id !== run.id);
    const updated = [run, ...filtered];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to persist run locally:', err);
  }

  // 2. Push to ingestion endpoint
  const apiEndpoint = import.meta.env.VITE_RUNS_API_URL || '/api/runs';
  try {
    await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(run),
    });
  } catch {
    // Silently continue if API is offline
  }
}

/**
 * Updates labels on an existing run in local store and ingestion API
 */
export async function updateRunLabels(runId: string, labels: string[]): Promise<void> {
  // Update local storage
  try {
    const runs = await fetchAllRuns();
    const target = runs.find((r) => r.id === runId);
    if (target) {
      target.labels = labels;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
    }
  } catch (err) {
    console.error('Failed to update labels locally:', err);
  }

  // Update backend via API
  const apiEndpoint = import.meta.env.VITE_RUNS_API_URL || '/api/runs';
  try {
    await fetch(`${apiEndpoint}?id=${encodeURIComponent(runId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ labels }),
    });
  } catch {
    // API endpoint offline
  }
}
