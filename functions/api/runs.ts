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

function sortRunsLatestFirst(runs: any[]): any[] {
  return [...runs].sort((a, b) => {
    const extractRunNum = (r: any) => {
      const matchName = r.run_name?.match(/Run\s*(\d+)/i);
      if (matchName) return parseInt(matchName[1], 10);
      const matchId = r.id?.match(/run_(\d+)/i);
      if (matchId) return parseInt(matchId[1], 10);
      return null;
    };

    const numA = extractRunNum(a);
    const numB = extractRunNum(b);

    if (numA !== null && numB !== null && numA !== numB) {
      return numB - numA;
    }

    const timeA = new Date(a.uploaded_at).getTime() || 0;
    const timeB = new Date(b.uploaded_at).getTime() || 0;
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
        return new Response(JSON.stringify(sorted), {\n          headers: {\n            'Content-Type': 'application/json',\n            'Access-Control-Allow-Origin': '*',\n            'Cache-Control': 'no-cache',\n          },\n        });\n      }\n    } catch (err: any) {\n      console.error('D1 query error:', err.message);\n    }\n  }\n\n  // 2. Check Cloudflare KV binding\n  if (env.RUNS_KV) {\n    const list = await env.RUNS_KV.get('all_runs', { type: 'json' });\n    if (list && Array.isArray(list)) {\n      const sorted = sortRunsLatestFirst(list);\n      return new Response(JSON.stringify(sorted), {\n        headers: {\n          'Content-Type': 'application/json',\n          'Access-Control-Allow-Origin': '*',\n          'Cache-Control': 'no-cache',\n        },\n      });\n    }\n  }\n\n  // 3. Fallback: return empty array; browser uses local-first persistent storage\n  return new Response(JSON.stringify([]), {\n    headers: {\n      'Content-Type': 'application/json',\n      'Access-Control-Allow-Origin': '*',\n    },\n  });\n};\n\nexport const onRequestPost: PagesFunction<Env> = async (context) => {\n  const { request, env } = context;\n\n  try {\n    const body: any = await request.json();\n\n    const labelsJson = JSON.stringify(body.labels || []);\n    const categoriesJson = JSON.stringify(body.categories || []);\n    const cardsJson = JSON.stringify(body.cards || []);\n\n    // 1. Insert or update in Cloudflare D1\n    if (env.DB) {\n      await env.DB.prepare(\n        `INSERT INTO intelligence_runs (id, run_name, uploaded_at, card_count, categories, cards, source_filename, notes, labels)\n         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\n         ON CONFLICT(id) DO UPDATE SET\n           run_name = excluded.run_name,\n           uploaded_at = excluded.uploaded_at,\n           card_count = excluded.card_count,\n           categories = excluded.categories,\n           cards = excluded.cards,\n           source_filename = excluded.source_filename,\n           notes = excluded.notes,\n           labels = excluded.labels`\n      ).bind(\n        body.id,\n        body.run_name || 'Unnamed Run',\n        body.uploaded_at || new Date().toISOString(),\n        body.card_count || 0,\n        categoriesJson,\n        cardsJson,\n        body.source_filename || null,\n        body.notes || null,\n        labelsJson\n      ).run();\n    }\n\n    // 2. Also mirror to KV if available\n    if (env.RUNS_KV) {\n      const existing: any[] = (await env.RUNS_KV.get('all_runs', { type: 'json' })) || [];\n      const updated = sortRunsLatestFirst([body, ...existing.filter((r) => r.id !== body.id)]);\n      await env.RUNS_KV.put('all_runs', JSON.stringify(updated));\n    }\n\n    return new Response(JSON.stringify({ status: 'ok', id: body.id, labels: body.labels || [] }), {\n      headers: {\n        'Content-Type': 'application/json',\n        'Access-Control-Allow-Origin': '*',\n      },\n    });\n  } catch (err: any) {\n    return new Response(JSON.stringify({ error: err.message }), {\n      status: 400,\n      headers: { 'Content-Type': 'application/json' },\n    });\n  }\n};\n\n/**\n * PATCH: Update run labels or notes dynamically without re-uploading all cards\n */\nexport const onRequestPatch: PagesFunction<Env> = async (context) => {\n  const { request, env } = context;\n\n  try {\n    const body: any = await request.json();\n    if (!body.id) {\n      return new Response(JSON.stringify({ error: 'Run id is required' }), {\n        status: 400,\n        headers: { 'Content-Type': 'application/json' },\n      });\n    }\n\n    if (env.DB) {\n      if (body.labels !== undefined) {\n        const labelsJson = JSON.stringify(body.labels || []);\n        await env.DB.prepare(\n          'UPDATE intelligence_runs SET labels = ? WHERE id = ?'\n        ).bind(labelsJson, body.id).run();\n      }\n      if (body.run_name !== undefined) {\n        await env.DB.prepare(\n          'UPDATE intelligence_runs SET run_name = ? WHERE id = ?'\n        ).bind(body.run_name, body.id).run();\n      }\n      if (body.notes !== undefined) {\n        await env.DB.prepare(\n          'UPDATE intelligence_runs SET notes = ? WHERE id = ?'\n        ).bind(body.notes, body.id).run();\n      }\n    }\n\n    return new Response(JSON.stringify({ status: 'ok', id: body.id, updated: true }), {\n      headers: {\n        'Content-Type': 'application/json',\n        'Access-Control-Allow-Origin': '*',\n      },\n    });\n  } catch (err: any) {\n    return new Response(JSON.stringify({ error: err.message }), {\n      status: 400,\n      headers: { 'Content-Type': 'application/json' },\n    });\n  }\n};\n