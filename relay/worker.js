const SITE = 'https://danieljdixon1.github.io';
const MAX_BODY = 5 * 1024;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const okOrigin = allowed(origin);

    if (request.method === 'OPTIONS') {
      return okOrigin
        ? new Response(null, { status: 204, headers: cors(origin) })
        : new Response(null, { status: 403 });
    }
    if (request.method !== 'POST' || !okOrigin) {
      return new Response(null, { status: request.method === 'POST' ? 403 : 405 });
    }

    if (Number(request.headers.get('Content-Length')) > MAX_BODY) return json(413, origin);
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json(413, origin);

    let data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      return json(400, origin);
    }
    if (!data || typeof data !== 'object') return json(400, origin);

    const trap = data.website;
    if (typeof trap === 'string' ? trap.trim() : trap) return json(200, origin);

    const name = text(data.name);
    const contact = text(data.contact);
    const message = text(data.message);
    if (!name || !contact || !message || message.length > 2000) return json(400, origin);
    if (!env.WEBHOOK_KEY || !env.WEBHOOK_URL) return json(500, origin);

    try {
      const upstream = await fetch(env.WEBHOOK_URL, {
        method: 'POST',
        redirect: 'manual',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.WEBHOOK_KEY}`,
        },
        body: JSON.stringify({ name, contact, message }),
      });
      await upstream.arrayBuffer().catch(() => {});
      return json(upstream.ok ? 200 : 502, origin);
    } catch (error) {
      return json(502, origin);
    }
  },
};

function allowed(origin) {
  if (origin === SITE) return true;
  try {
    const url = new URL(origin);
    return url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
  } catch (error) {
    return false;
  }
}

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function json(status, origin) {
  return new Response(JSON.stringify({ ok: status === 200 }), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(origin) },
  });
}
