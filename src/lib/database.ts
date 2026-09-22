import type { RunRecord, IntelligenceCard } from '../types/card';

const STORAGE_KEY = 'evinous_intelligence_runs_v1';

export function sanitizeCards(rawCards: readonly unknown[] | unknown[]): IntelligenceCard[] {
  return rawCards.map((item, idx) => {
    const card = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
    const archetype = (card.archetype as string) || (card.category as string) || 'general';
    const category = archetype.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    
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
        return data as RunRecord[];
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
        return parsed;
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
    // Ingest API endpoint optional
  }
}

/**
 * Updates labels for a run dynamically in local storage and Cloudflare D1
 */
export async function updateRunLabels(runId: string, labels: string[]): Promise<void> {
  // 1. Update local storage
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: RunRecord[] = JSON.parse(raw);
      const updated = parsed.map((r) => (r.id === runId ? { ...r, labels } : r));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  } catch (err) {
    console.error('Failed to update run labels in local storage:', err);
  }

  // 2. Update via PATCH endpoint
  const apiEndpoint = import.meta.env.VITE_RUNS_API_URL || '/api/runs';
  try {
    await fetch(`${apiEndpoint}/${runId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ labels }),
    });
  } catch {
    // Ignored in offline mode
  }
}

/**
 * Deletes a run
 */
export async function deleteRun(runId: string): Promise<void> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const updated = parsed.filter((r: RunRecord) => r.id !== runId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
    }
  } catch (err) {
    console.error('Failed to delete run locally:', err);
  }

  const apiEndpoint = import.meta.env.VITE_RUNS_API_URL || '/api/runs';
  try {
    await fetch(`${apiEndpoint}/${runId}`, { method: 'DELETE' });
  } catch {
    // Ignored in offline mode
  }
}
