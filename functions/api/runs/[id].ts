/**
 * Cloudflare Pages Functions API Handler
 * Path: /api/runs/[id]
 * Supports DELETE, GET, and PATCH for a specific run ID
 */

interface Env {
  DB?: D1Database;
  RUNS_KV?: KVNamespace;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const runId = params.id as string;

  if (env.DB) {
    try {
      const row: any = await env.DB.prepare(
        'SELECT * FROM intelligence_runs WHERE id = ?'
      ).bind(runId).first();

      if (row) {
        return new Response(
          JSON.stringify({
            ...row,
            categories: typeof row.categories === 'string' ? JSON.parse(row.categories) : (row.categories || []),
            cards: typeof row.cards === 'string' ? JSON.parse(row.cards) : (row.cards || []),
            labels: typeof row.labels === 'string' ? JSON.parse(row.labels) : (row.labels || []),
          }),
          {
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          }
        );
      }
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
  }

  return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const runId = params.id as string;

  if (env.DB) {
    try {
      await env.DB.prepare('DELETE FROM intelligence_runs WHERE id = ?').bind(runId).run();
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
  }

  if (env.RUNS_KV) {
    const existing: any[] = (await env.RUNS_KV.get('all_runs', { type: 'json' })) || [];
    const updated = existing.filter((r) => r.id !== runId);
    await env.RUNS_KV.put('all_runs', JSON.stringify(updated));
  }

  return new Response(JSON.stringify({ status: 'ok', deleted: runId }), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
};

export const onRequestPatch: PagesFunction<Env> = async (context) => {
  const { env, params, request } = context;
  const runId = params.id as string;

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

    return new Response(JSON.stringify({ status: 'ok', id: runId, updated: true }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 400 });
  }
};
