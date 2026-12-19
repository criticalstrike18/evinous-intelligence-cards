interface Env {
  DB?: any;
  RUNS_KV?: any;
  /** Secret required for write operations (POST/PATCH). Writes are disabled when unset. */
  RUNS_ADMIN_TOKEN?: string;
  /** Optional comma-separated origin allowlist. Same-origin needs no entry. */
  ALLOWED_ORIGIN?: string;
}

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGIN || '').trim();
  if (!allowed) return {};
  if (allowed === '*') {
    return { 'Access-Control-Allow-Origin': '*', Vary: 'Origin' };
  }
  const list = allowed.split(',').map((value) => value.trim()).filter(Boolean);
  if (origin && list.includes(origin)) {
    return { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
  }
  return {};
}

function jsonResponse(
  body: unknown,
  status: number,
  request: Request,
  env: Env,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...corsHeaders(request, env),
    },
  });
}

/**
 * Standard latest-first sort helper for Cloudflare Functions
 */
function sortRunsLatestFirst(runs: any[]): any[] {
  return [...runs].sort((a, b) => {
    const numA = parseInt((a.run_name || '').match(/Run\s*(\d+)/i)?.[1] || '0', 10);
    const numB = parseInt((b.run_name || '').match(/Run\s*(\d+)/i)?.[1] || '0', 10);
    if (numA > 0 && numB > 0 && numA !== numB) {
      return numB - numA;
    }
    const timeA = new Date(a.uploaded_at || 0).getTime();
    const timeB = new Date(b.uploaded_at || 0).getTime();
    return timeB - timeA;
  });
}

/**
 * Writes require RUNS_ADMIN_TOKEN. If the secret is not configured, all writes
 * are rejected (fail closed) so a public deployment cannot be modified.
 */
function checkAdmin(request: Request, env: Env): Response | null {
  const adminToken = (env.RUNS_ADMIN_TOKEN || '').trim();
  if (!adminToken) {
    return jsonResponse({ error: 'Writes are disabled' }, 403, request, env);
  }
  const auth = request.headers.get('Authorization') || '';
  if (auth !== `Bearer ${adminToken}`) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }
  return null;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  // 1. Check Cloudflare D1 Database binding first
  if (env.DB) {
    try {
      const { results } = await env.DB.prepare(
        'SELECT * FROM intelligence_runs ORDER BY uploaded_at DESC'
      ).all();

      if (results && results.length > 0) {
        const formatted = results.map((row: any) => ({
          ...row,
          categories: typeof row.categories === 'string' ? JSON.parse(row.categories) : (row.categories || []),
          cards: typeof row.cards === 'string' ? JSON.parse(row.cards) : (row.cards || []),
          labels: typeof row.labels === 'string' ? JSON.parse(row.labels) : (row.labels || []),
        }));
        const sorted = sortRunsLatestFirst(formatted);
        return jsonResponse(sorted, 200, request, env);
      }
    } catch (err: any) {
      console.error('D1 query error:', err.message);
    }
  }

  // 2. Check Cloudflare KV binding
  if (env.RUNS_KV) {
    const list = await env.RUNS_KV.get('all_runs', { type: 'json' });
    if (list && Array.isArray(list)) {
      const sorted = sortRunsLatestFirst(list);
      return jsonResponse(sorted, 200, request, env);
    }
  }

  // 3. Fallback: return empty array; browser uses local-first persistent storage
  return jsonResponse([], 200, request, env);
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const denied = checkAdmin(request, env);
  if (denied) return denied;

  try {
    const body: any = await request.json();

    if (!body || typeof body.id !== 'string' || !body.id.trim()) {
      return jsonResponse({ error: 'Run id is required' }, 400, request, env);
    }

    const labelsJson = JSON.stringify(body.labels || []);
    const categoriesJson = JSON.stringify(body.categories || []);
    const cardsJson = JSON.stringify(body.cards || []);

    // 1. Insert or update in Cloudflare D1
    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO intelligence_runs (id, run_name, uploaded_at, card_count, categories, cards, source_filename, notes, labels)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           run_name = excluded.run_name,
           uploaded_at = excluded.uploaded_at,
           card_count = excluded.card_count,
           categories = excluded.categories,
           cards = excluded.cards,
           source_filename = excluded.source_filename,
           notes = excluded.notes,
           labels = excluded.labels`
      ).bind(
        body.id,
        body.run_name || 'Unnamed Run',
        body.uploaded_at || new Date().toISOString(),
        body.card_count || 0,
        categoriesJson,
        cardsJson,
        body.source_filename || null,
        body.notes || null,
        labelsJson
      ).run();
    }

    // 2. Also mirror to KV if available
    if (env.RUNS_KV) {
      const existing: any[] = (await env.RUNS_KV.get('all_runs', { type: 'json' })) || [];
      const updated = sortRunsLatestFirst([body, ...existing.filter((r) => r.id !== body.id)]);
      await env.RUNS_KV.put('all_runs', JSON.stringify(updated));
    }

    return jsonResponse({ status: 'ok', id: body.id, labels: body.labels || [] }, 200, request, env);
  } catch (err: any) {
    return jsonResponse({ error: err.message }, 400, request, env);
  }
};

/**
 * PATCH: Update run labels, name, or notes dynamically without re-uploading all cards
 */
export const onRequestPatch: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const denied = checkAdmin(request, env);
  if (denied) return denied;

  try {
    const body: any = await request.json();
    if (!body || typeof body.id !== 'string' || !body.id.trim()) {
      return jsonResponse({ error: 'Run id is required' }, 400, request, env);
    }

    if (env.DB) {
      if (body.labels !== undefined) {
        const labelsJson = JSON.stringify(body.labels || []);
        await env.DB.prepare(
          'UPDATE intelligence_runs SET labels = ? WHERE id = ?'
        ).bind(labelsJson, body.id).run();
      }
      if (body.run_name !== undefined) {
        await env.DB.prepare(
          'UPDATE intelligence_runs SET run_name = ? WHERE id = ?'
        ).bind(body.run_name, body.id).run();
      }
      if (body.notes !== undefined) {
        await env.DB.prepare(
          'UPDATE intelligence_runs SET notes = ? WHERE id = ?'
        ).bind(body.notes, body.id).run();
      }
    }

    return jsonResponse({ status: 'ok', id: body.id, updated: true }, 200, request, env);
  } catch (err: any) {
    return jsonResponse({ error: err.message }, 400, request, env);
  }
};
