import type { IntelligenceCard } from '../types/card';
import { sanitizeCards } from './database';

export interface AmperePreviewResponse {
  success: boolean;
  count: number;
  cards: IntelligenceCard[];
  error?: string;
  source: 'live_ampere' | 'fallback_cache';
}

/**
 * Resolves the configured base URL for the Manager Ampere preview API.
 * Defaults to the same-origin Pages Function proxy at /api/v1.
 * Override with VITE_AMPERE_API_URL when self-hosting the proxy elsewhere.
 */
export function getAmpereBaseUrl(): string {
  const envUrl = import.meta.env.VITE_AMPERE_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  return '/api/v1';
}

/**
 * Optional client bearer token for a private, directly-reached API.
 * Empty by default. VITE_* values ship in the browser bundle, so never put
 * a shared secret here in a public deployment — use the server-side proxy.
 */
export function getAmpereAuthToken(): string {
  return (import.meta.env.VITE_AMPERE_AUTH_TOKEN || '').trim();
}

/**
 * Fetches current unpublished / fresh cards directly from Manager Ampere's preview API.
 * Results are prioritized by rank ascending (#1, #2, #3...) and cultural heat score.
 */
export async function fetchAmperePreviewCards(options?: {
  limit?: number;
  vertical?: string;
}): Promise<AmperePreviewResponse> {
  const primaryBaseUrl = getAmpereBaseUrl();
  const limit = options?.limit ?? 200;
  const params = new URLSearchParams({ limit: String(limit) });
  if (options?.vertical) {
    params.set('vertical', options.vertical);
  }

  const token = getAmpereAuthToken();
  const endpointsToTry = [
    `${primaryBaseUrl}/cards/preview?${params.toString()}`,
  ];

  // If primary is not relative /api/v1, add /api/v1 as proxy fallback
  if (primaryBaseUrl !== '/api/v1' && !primaryBaseUrl.endsWith('/api/v1/cards/preview')) {
    endpointsToTry.push(`/api/v1/cards/preview?${params.toString()}`);
  }

  let lastError = '';

  for (const endpoint of endpointsToTry) {
    try {
      const requestHeaders: Record<string, string> = { Accept: 'application/json' };
      if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(endpoint, {
        method: 'GET',
        headers: requestHeaders,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        throw new Error(`Ampere preview returned HTTP ${res.status}: ${errText}`);
      }

      const data = await res.json();
      const rawCards = Array.isArray(data.cards) ? data.cards : [];
      const sanitized = sanitizeCards(rawCards);

      // Ensure cards without explicit synthesized_at have a valid timestamp fallback
      const enrichedCards = sanitized.map((card, idx) => {
        const raw = rawCards[idx] || {};
        const synthesizedAt =
          (raw.synthesized_at as string) ||
          (raw.created_at as string) ||
          (card.synthesized_at as string) ||
          new Date().toISOString();

        return {
          ...card,
          synthesized_at: synthesizedAt,
          created_at: (raw.created_at as string) || synthesizedAt,
          card_id: (raw.card_id as string) || card.story_id,
          vertical: (raw.vertical as string) || card.category,
        };
      });

      return {
        success: true,
        count: enrichedCards.length,
        cards: enrichedCards,
        source: 'live_ampere',
      };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err.message : String(err);
      // Try next endpoint in list
    }
  }

  return {
    success: false,
    count: 0,
    cards: [],
    error: lastError || 'Failed to fetch cards from Manager Ampere',
    source: 'fallback_cache',
  };
}

/**
 * Checks connectivity to the live Ampere manager instance health endpoint.
 */
export async function checkAmpereHealth(): Promise<{ ok: boolean; status?: string; error?: string }> {
  const baseUrl = getAmpereBaseUrl();
  const healthEndpoint = baseUrl.replace(/\/api\/v1\/?$/, '') + '/health';

  try {
    const res = await fetch(healthEndpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({ status: 'ok' }));
      return { ok: true, status: data.status || 'ok' };
    }
    return { ok: false, error: `HTTP ${res.status}` };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
