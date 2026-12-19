interface Env {
  AMPERE_API_URL?: string;
  AMPERE_AUTH_TOKEN?: string;
  /** Optional shared secret required from callers of this proxy (recommended). */
  PREVIEW_ACCESS_TOKEN?: string;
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

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const requestUrl = new URL(request.url);

  const base = (env.AMPERE_API_URL || '').trim().replace(/\/+$/, '');
  const upstreamToken = (env.AMPERE_AUTH_TOKEN || '').trim();

  // Fail closed: no built-in defaults. Configure via Pages environment variables.
  if (!base || !upstreamToken) {
    return jsonResponse(
      { success: false, error: 'Live preview proxy is not configured' },
      503,
      request,
      env,
    );
  }

  // If a caller token is configured, require it.
  const requiredCallerToken = (env.PREVIEW_ACCESS_TOKEN || '').trim();
  if (requiredCallerToken) {
    const auth = request.headers.get('Authorization') || '';
    if (auth !== `Bearer ${requiredCallerToken}`) {
      return jsonResponse(
        { success: false, error: 'Unauthorized' },
        401,
        request,
        env,
      );
    }
  }

  const targetUrl = new URL(`${base}/cards/preview`);
  requestUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.set(key, value);
  });

  try {
    const upstreamResp = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${upstreamToken}`,
        'User-Agent': 'EvinousCloudflareProxy/1.0',
      },
    });

    const body = await upstreamResp.text();
    return new Response(body, {
      status: upstreamResp.status,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        ...corsHeaders(request, env),
      },
    });
  } catch {
    return jsonResponse(
      { success: false, error: 'Upstream preview feed is unavailable' },
      502,
      request,
      env,
    );
  }
};

export const onRequestOptions: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(request, env),
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
};
