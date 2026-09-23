interface Env {
  DB?: any;
  RUNS_KV?: any;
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
          categories: typeof row.categories === 'string' ? JSON.parse(row.categories) : (row.categories || []),
          cards: typeof row.cards === 'string' ? JSON.parse(row.cards) : (row.cards || []),
          labels: typeof row.labels === 'string' ? JSON.parse(row.labels) : (row.labels || []),
        }));
        const sorted = sortRunsLatestFirst(formatted);
        return new Response(JSON.stringify(sorted), {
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
    if (list && Array.isArray(list)) {
      const sorted = sortRunsLatestFirst(list);
      return new Response(JSON.stringify(sorted), {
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

    return new Response(JSON.stringify({ status: 'ok', id: body.id, labels: body.labels || [] }), {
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

/**
 * PATCH: Update run labels or notes dynamically without re-uploading all cards
 */
export const onRequestPatch: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const body: any = await request.json();
    if (!body.id) {
      return new Response(JSON.stringify({ error: 'Run id is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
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

    return new Response(JSON.stringify({ status: 'ok', id: body.id, updated: true }), {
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
