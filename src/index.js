// Cloudflare Worker for Spoken Saudi Arabic
// Stores shared reviews and the certificate register in Workers KV (binding name: DATA).
// Routes:
//   GET  /api/reviews        -> list of reviews (newest last)
//   POST /api/reviews        -> add a review
//   GET  /api/certs/:id      -> one certificate record (404 if unknown)
//   PUT  /api/certs/:id      -> create a certificate record (only once per id)

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const MAX_REVIEWS = 100;
const CERT_ID = /^SA-[A-Z0-9]{2}-\d{8}-[0-9A-F]{8}$/;

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

async function readJson(request, maxBytes) {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error('too large');
  return JSON.parse(text);
}

async function handleReviews(request, env) {
  if (request.method === 'GET') {
    const list = (await env.DATA.get('reviews', 'json')) || [];
    return json(list);
  }
  if (request.method === 'POST') {
    let b;
    try { b = await readJson(request, 2000); } catch (e) { return json({ error: 'bad request' }, 400); }
    const r = Number(b.r);
    const t = clean(b.t, 500);
    const e = clean(b.e, 60);
    const d = clean(b.d, 30);
    if (!(r >= 1 && r <= 5) || !Number.isInteger(r) || t.length < 3 || !e || !d) {
      return json({ error: 'invalid review' }, 400);
    }
    const list = (await env.DATA.get('reviews', 'json')) || [];
    list.push({ r, e, t, d });
    await env.DATA.put('reviews', JSON.stringify(list.slice(-MAX_REVIEWS)));
    return json({ ok: true }, 201);
  }
  return json({ error: 'method not allowed' }, 405);
}

async function handleCert(request, env, id) {
  if (!CERT_ID.test(id)) return json({ error: 'bad id' }, 400);
  const key = 'cert:' + id;

  if (request.method === 'GET') {
    const rec = await env.DATA.get(key, 'json');
    return rec ? json(rec) : json({ error: 'not found' }, 404);
  }

  if (request.method === 'PUT') {
    let b;
    try { b = await readJson(request, 1500); } catch (e) { return json({ error: 'bad request' }, 400); }
    const rec = {
      n: clean(b.n, 40),
      c: clean(b.c, 80),
      p: Math.max(0, Math.min(100, Math.round(Number(b.p)))),
      g: clean(b.g, 3),
      d: clean(b.d, 30),
    };
    if (b.s != null) rec.s = Math.max(0, Math.min(100, Math.round(Number(b.s))));
    if (!rec.n || !rec.c || !rec.d || Number.isNaN(rec.p)) return json({ error: 'invalid certificate' }, 400);
    if (await env.DATA.get(key)) return json({ error: 'already exists' }, 409); // never overwrite
    await env.DATA.put(key, JSON.stringify(rec));
    return json({ ok: true }, 201);
  }

  return json({ error: 'method not allowed' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/reviews') return handleReviews(request, env);
    if (path.startsWith('/api/certs/')) return handleCert(request, env, decodeURIComponent(path.slice('/api/certs/'.length)));
    if (path.startsWith('/api/')) return json({ error: 'not found' }, 404);

    // everything else is your normal website files
    return env.ASSETS.fetch(request);
  },
};

