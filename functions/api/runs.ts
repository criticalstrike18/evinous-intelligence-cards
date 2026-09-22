/**
 * Cloudflare Pages Functions API Handler
 * Path: /api/runs
 * 
 * Binds directly to Cloudflare D1 (env.DB) or Cloudflare KV (env.RUNS_KV)
 * with graceful fallback to an empty response when unconfigured.
 */

interface Env {
  DB?: D1Database;
  RUNS_KV?: KVNamespace;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env } = context;

  // 1. Check Cloudflare D1 Database binding first
  if (env.DB) {
    try {
      const { results } = await env.DB.prepare(
        'SELECT * FROM intelligence_runs ORDER BY uploaded_at DESC'
      ).all();

      if (results && results.length > 0) {
        const formatted = results.map((row: any) => ({
          ...row,
          categories: typeof row.categories === 'string' ? JSON.parse(row.categories) : row.categories,
          cards: typeof row.cards === 'string' ? JSON.parse(row.cards) : row.cards,
        }));
        return new Response(JSON.stringify(formatted), {
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-cache',
          },
        });
      }
    } catch (err: any) {
      console.error('D1 query error:', err.message);
    }
  }

  // 2. Check Cloudflare KV binding
  if (env.RUNS_KV) {
    const list = await env.RUNS_KV.get('all_runs', { type: 'json' });
    if (list) {
      return new Response(JSON.stringify(list), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-cache',
        },
      });
    }
  }

  // 3. Fallback: return empty array; browser uses local-first persistent storage
  return new Response(JSON.stringify([]), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const body: any = await request.json();

    // 1. Insert into Cloudflare D1
    if (env.DB) {
      const categoriesJson = JSON.stringify(body.categories || []);
      const cardsJson = JSON.stringify(body.cards || []);

      await env.DB.prepare(
        `INSERT INTO intelligence_runs (id, run_name, uploaded_at, card_count, categories, cards, source_filename, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           run_name = excluded.run_name,
           uploaded_at = excluded.uploaded_at,
           card_count = excluded.card_count,
           categories = excluded.categories,
           cards = excluded.cards,
           source_filename = excluded.source_filename,
           notes = excluded.notes`
      ).bind(
        body.id,
        body.run_name || 'Unnamed Run',
        body.uploaded_at || new Date().toISOString(),
        body.card_count || 0,
        categoriesJson,
        cardsJson,
        body.source_filename || null,
        body.notes || null
      ).run();
    }

    // 2. Also mirror to KV if available
    if (env.RUNS_KV) {
      const existing: any[] = (await env.RUNS_KV.get('all_runs', { type: 'json' })) || [];
      const updated = [body, ...existing.filter((r) => r.id !== body.id)];
      await env.RUNS_KV.put('all_runs', JSON.stringify(updated));
    }

    return new Response(JSON.stringify({ status: 'ok', id: body.id }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
