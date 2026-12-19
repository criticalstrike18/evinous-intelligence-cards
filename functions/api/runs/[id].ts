/**
 * Cloudflare Pages Functions API Handler
 * Path: /api/runs/[id]
 * Supports DELETE, GET, and PATCH for a specific run ID.
 * Writes are enabled only when RUNS_ADMIN_TOKEN is configured.
 */

interface Env {
  DB?: D1Database;
  RUNS_KV?: KVNamespace;
  /** Secret required for write operations (PATCH/DELETE). Writes are disabled when unset. */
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
  const { request, env, params } = context;
  const runId = params.id as string;

  if (env.DB) {
    try {
      const row: any = await env.DB.prepare(
        'SELECT * FROM intelligence_runs WHERE id = ?'
      ).bind(runId).first();

      if (row) {
        return jsonResponse(
          {
            ...row,
            categories: typeof row.categories === 'string' ? JSON.parse(row.categories) : (row.categories || []),
            cards: typeof row.cards === 'string' ? JSON.parse(row.cards) : (row.cards || []),
            labels: typeof row.labels === 'string' ? JSON.parse(row.labels) : (row.labels || []),
          },
          200,
          request,
          env,
        );
      }
    } catch (err: any) {
      return jsonResponse({ error: err.message }, 500, request, env);
    }
  }

  return jsonResponse({ error: 'Not found' }, 404, request, env);
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const runId = params.id as string;

  const denied = checkAdmin(request, env);
  if (denied) return denied;

  if (env.DB) {
    try {
      await env.DB.prepare('DELETE FROM intelligence_runs WHERE id = ?').bind(runId).run();
    } catch (err: any) {
      return jsonResponse({ error: err.message }, 500, request, env);
    }
  }

  if (env.RUNS_KV) {
    const existing: any[] = (await env.RUNS_KV.get('all_runs', { type: 'json' })) || [];
    const updated = existing.filter((r) => r.id !== runId);
    await env.RUNS_KV.put('all_runs', JSON.stringify(updated));
  }

  return jsonResponse({ status: 'ok', deleted: runId }, 200, request, env);
};

export const onRequestPatch: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const runId = params.id as string;

  const denied = checkAdmin(request, env);
  if (denied) return denied;

  try {
    const body: any = await request.json();

    if (env.DB) {
      if (body.labels !== undefined) {
        const labelsJson = JSON.stringify(body.labels || []);
        await env.DB.prepare(
          'UPDATE intelligence_runs SET labels = ? WHERE id = ?'
        ).bind(labelsJson, runId).run();
      }
      if (body.run_name !== undefined) {
        await env.DB.prepare(
          'UPDATE intelligence_runs SET run_name = ? WHERE id = ?'
        ).bind(body.run_name, runId).run();
      }
      if (body.notes !== undefined) {
        await env.DB.prepare(
          'UPDATE intelligence_runs SET notes = ? WHERE id = ?'
        ).bind(body.notes, runId).run();
      }
    }

    return jsonResponse({ status: 'ok', id: runId, updated: true }, 200, request, env);
  } catch (err: any) {
    return jsonResponse({ error: err.message }, 400, request, env);
  }
};
