// Cloudflare Worker for Spoken Saudi Arabic
//
// Bindings needed (see wrangler.jsonc):
//   DATA            Workers KV namespace   -> reviews (and older certificates)
//   DB              D1 database            -> accounts, progress, profile pictures, certificates
//   SESSION_SECRET  Worker secret (text)   -> signs the login cookie
//   ASSETS          static website files
//   AI              Workers AI binding     -> Tahsu assistant answers (free plan, Llama models)
//   OPENROUTER_KEY  Worker secret (text)   -> optional: Tahsu uses OpenRouter first
//   TAHSU_MODEL     variable (text)        -> optional: the OpenRouter model name
//
// Routes:
//   POST /api/signup      {name,email,password}  create account + log in
//   POST /api/login       {email,password}       log in
//   POST /api/logout                             log out
//   GET  /api/me                                 who is logged in
//   GET  /api/progress    PUT /api/progress      quiz marks, speaking marks, certificates, profile picture
//   GET  /api/reviews     POST /api/reviews      shared reviews
//   GET  /api/certs/:id   PUT /api/certs/:id     certificate register (PUT needs login)
//   GET  /api/tahsu       POST /api/tahsu        Tahsu AI helper (POST {messages:[{role,content}], context})

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const MAX_REVIEWS = 100;
const CERT_ID = /^SA-[A-Z0-9]{2}-\d{8}-[0-9A-F]{8}$/;

const COOKIE = 'sa_session';
const SESSION_DAYS = 30;
const PBKDF2_ITER = 100000;          // Workers allows at most 100000
const MAX_FAILS = 5;                 // wrong passwords before a short lock
const LOCK_MS = 15 * 60 * 1000;
const MAX_PROGRESS_BYTES = 200000;
const MAX_AVATAR_CHARS = 90000;      // the browser shrinks the photo to about 10-20 KB first

const enc = new TextEncoder();
const dec = new TextDecoder();

const json = (data, status = 200, headers) =>
  new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...(headers || {}) } });
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

async function readJson(request, maxBytes) {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error('too large');
  return text ? JSON.parse(text) : {};
}

/* ---------- small crypto helpers ---------- */

function b64u(buf) {
  let s = '';
  for (const x of new Uint8Array(buf)) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const b = atob(s);
  const a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a;
}
async function hashPw(pw, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
}
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}
const hmacKey = (env) =>
  crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

async function makeToken(env, email) {
  const payload = b64u(enc.encode(JSON.stringify({ e: email, x: Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(payload));
  return payload + '.' + b64u(sig);
}
async function readToken(env, token) {
  try {
    const [p, s] = String(token || '').split('.');
    if (!p || !s) return null;
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(env), unb64u(s), enc.encode(p));
    if (!ok) return null;
    const o = JSON.parse(dec.decode(unb64u(p)));
    if (!o || !o.e || o.x < Math.floor(Date.now() / 1000)) return null;
    return String(o.e);
  } catch (e) {
    return null;
  }
}
function cookieValue(request, name) {
  const h = request.headers.get('Cookie') || '';
  for (const part of h.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}
const sessionCookie = (token) =>
  `${COOKIE}=${token}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
const clearCookie = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

async function sessionEmail(request, env) {
  if (!env.SESSION_SECRET) return null;
  return readToken(env, cookieValue(request, COOKIE));
}
function normEmail(v) {
  const e = String(v || '').trim().toLowerCase();
  return e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : '';
}
const sameOrigin = (request, url) => {
  const o = request.headers.get('Origin');
  return !o || o === url.origin;
};
const accountsReady = (env) => !!(env.DB && env.SESSION_SECRET);
const notReady = () => json({ error: 'Accounts are not set up on the server yet.' }, 503);

/* ---------- accounts ---------- */

async function handleSignup(request, env) {
  let b;
  try { b = await readJson(request, 2000); } catch (e) { return json({ error: 'Bad request.' }, 400); }
  const name = clean(b.name, 40);
  const email = normEmail(b.email);
  const pw = String(b.password || '');
  if (name.length < 2) return json({ error: 'Please type your name.' }, 400);
  if (!email) return json({ error: 'Please type a valid email address.' }, 400);
  if (pw.length < 8 || pw.length > 200) return json({ error: 'Use a password with at least 8 characters.' }, 400);

  const exists = await env.DB.prepare('SELECT 1 AS x FROM users WHERE email = ?').bind(email).first();
  if (exists) return json({ error: 'This email already has an account. Please log in.' }, 409);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await hashPw(pw, salt, PBKDF2_ITER);
  try {
    await env.DB.prepare('INSERT INTO users (email, name, salt, hash, iter, created) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(email, name, b64u(salt), b64u(hash), PBKDF2_ITER, Date.now()).run();
  } catch (e) {
    return json({ error: 'This email already has an account. Please log in.' }, 409);
  }
  const token = await makeToken(env, email);
  return json({ ok: true, user: { email, name } }, 201, { 'Set-Cookie': sessionCookie(token) });
}

async function handleLogin(request, env) {
  let b;
  try { b = await readJson(request, 2000); } catch (e) { return json({ error: 'Bad request.' }, 400); }
  const email = normEmail(b.email);
  const pw = String(b.password || '').slice(0, 200);
  const bad = () => json({ error: 'Email or password is not correct.' }, 401);

  const row = email
    ? await env.DB.prepare('SELECT email, name, salt, hash, iter, fails, locked_until FROM users WHERE email = ?').bind(email).first()
    : null;
  const now = Date.now();
  if (row && row.locked_until > now) {
    return json({ error: 'Too many wrong attempts. Please try again in a few minutes.' }, 429);
  }
  // do the same work even for unknown emails, so timing does not reveal which emails exist
  const salt = row ? unb64u(row.salt) : crypto.getRandomValues(new Uint8Array(16));
  const hash = await hashPw(pw, salt, row ? row.iter : PBKDF2_ITER);
  const ok = !!row && safeEq(hash, unb64u(row.hash));

  if (!ok) {
    if (row) {
      const fails = row.fails + 1;
      if (fails >= MAX_FAILS) {
        await env.DB.prepare('UPDATE users SET fails = 0, locked_until = ? WHERE email = ?').bind(now + LOCK_MS, email).run();
      } else {
        await env.DB.prepare('UPDATE users SET fails = ? WHERE email = ?').bind(fails, email).run();
      }
    }
    return bad();
  }
  if (row.fails > 0 || row.locked_until > 0) {
    await env.DB.prepare('UPDATE users SET fails = 0, locked_until = 0 WHERE email = ?').bind(email).run();
  }
  const token = await makeToken(env, email);
  return json({ ok: true, user: { email: row.email, name: row.name } }, 200, { 'Set-Cookie': sessionCookie(token) });
}

async function handleMe(request, env) {
  const email = await sessionEmail(request, env);
  if (!email) return json({ error: 'not logged in' }, 401, { 'Set-Cookie': clearCookie() });
  const row = await env.DB.prepare('SELECT email, name FROM users WHERE email = ?').bind(email).first();
  if (!row) return json({ error: 'not logged in' }, 401, { 'Set-Cookie': clearCookie() });
  return json({ user: { email: row.email, name: row.name } });
}

/* ---------- progress (marks, certificates and the profile picture) ---------- */

/* When was this certificate made?
   New certificates have a time stamp "t". Older ones have no "t", so we read the date inside the certificate number,
   for example SA-B1-20261211-AB12CD34 means 11 December 2026. */
function certTime(c) {
  if (!c || typeof c !== 'object') return 0;
  const t = Number(c.t);
  if (t > 0) return t;
  const m = /-(\d{4})(\d{2})(\d{2})-/.exec(String(c.no || ''));
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : 0;
}

/* Combine what the server already has with what a device sends, so one device can never erase another's marks or certificates. */
function mergeProgress(old, inc) {
  const o = { best: {}, hist: [], seen: {}, speak: {}, certs: {} };
  const seenT = {};
  for (const d of [old, inc]) {
    if (!d || typeof d !== 'object') continue;
    for (const k of Object.keys(d.best || {})) o.best[k] = Math.max(o.best[k] || 0, Number(d.best[k]) || 0);
    for (const h of (Array.isArray(d.hist) ? d.hist : [])) {
      if (h && typeof h === 'object') {
        const key = h.t + '|' + h.page;
        if (!seenT[key]) { seenT[key] = 1; o.hist.push(h); }
      }
    }
    for (const k of Object.keys(d.seen || {})) {
      const list = o.seen[k] || [];
      for (const x of (Array.isArray(d.seen[k]) ? d.seen[k] : [])) if (list.indexOf(x) < 0) list.push(x);
      o.seen[k] = list.slice(-300);
    }
    for (const k of Object.keys(d.speak || {})) {
      const v = d.speak[k];
      if (v && typeof v === 'object' && (!o.speak[k] || (Number(v.score) || 0) > (Number(o.speak[k].score) || 0))) o.speak[k] = v;
    }
  }
  o.hist.sort((a, b) => (a.t || 0) - (b.t || 0));
  o.hist = o.hist.slice(-60);

  // certificates: the newest one for each level wins (the device that just sent wins a tie)
  const oldC = (old && old.certs) || {};
  const incC = (inc && inc.certs) || {};
  for (const k of new Set([...Object.keys(oldC), ...Object.keys(incC)])) {
    const a = oldC[k], b = incC[k];
    if (!a) o.certs[k] = b;
    else if (!b) o.certs[k] = a;
    else o.certs[k] = certTime(b) >= certTime(a) ? b : a;
  }
  return o;
}

async function handleProgress(request, env) {
  const email = await sessionEmail(request, env);
  if (!email) return json({ error: 'login required' }, 401);

  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT data FROM progress WHERE email = ?').bind(email).first();
    let data = null;
    try { data = row ? JSON.parse(row.data) : null; } catch (e) { data = null; }
    return json({ data });
  }

  if (request.method === 'PUT') {
    let b;
    try { b = await readJson(request, MAX_PROGRESS_BYTES); } catch (e) { return json({ error: 'bad request' }, 400); }
    const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    const incoming = {
      best: obj(b.best),
      hist: Array.isArray(b.hist) ? b.hist.slice(-60) : [],
      seen: obj(b.seen),
      speak: obj(b.speak),
      certs: obj(b.certs),
    };

    // what the server already has
    const row = await env.DB.prepare('SELECT data FROM progress WHERE email = ?').bind(email).first();
    let old = null;
    try { old = row ? JSON.parse(row.data) : null; } catch (e) { old = null; }

    const d = mergeProgress(old, incoming);

    // profile picture: a small JPEG data URL (or '' = removed) plus the time it was changed. The newest change wins.
    const okAvatar = typeof b.avatar === 'string' && Number.isFinite(b.avatarT) &&
      (b.avatar === '' ||
        (b.avatar.length <= MAX_AVATAR_CHARS && /^data:image\/jpeg;base64,[A-Za-z0-9+\/]+={0,2}$/.test(b.avatar)));
    const oldT = old && typeof old.avatar === 'string' && Number.isFinite(old.avatarT) ? old.avatarT : null;
    if (okAvatar && (oldT === null || b.avatarT >= oldT)) {
      d.avatar = b.avatar;
      d.avatarT = b.avatarT;
    } else if (oldT !== null) {
      d.avatar = old.avatar;
      d.avatarT = old.avatarT;
    }

    const text = JSON.stringify(d);
    if (text.length > MAX_PROGRESS_BYTES) return json({ error: 'too large' }, 413);
    await env.DB.prepare(
      'INSERT INTO progress (email, data, updated) VALUES (?, ?, ?) ' +
      'ON CONFLICT(email) DO UPDATE SET data = excluded.data, updated = excluded.updated'
    ).bind(email, text, Date.now()).run();
    return json({ ok: true });
  }

  return json({ error: 'method not allowed' }, 405);
}

/* ---------- reviews ---------- */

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

/* ---------- certificate register ---------- */
// Certificates live in the D1 table "certs": every phone and computer sees a new one at once.
// Older certificates saved in KV are still found, and KV is used if the table does not exist yet.

async function certGet(env, id) {
  try {
    const r = await env.DB.prepare('SELECT name, level, pct, grade, speak, date FROM certs WHERE id = ?').bind(id).first();
    if (r) {
      const rec = { n: r.name, c: r.level, p: r.pct, g: r.grade, d: r.date };
      if (r.speak != null) rec.s = r.speak;
      return rec;
    }
  } catch (e) { /* table missing: fall back to KV */ }
  try { return await env.DATA.get('cert:' + id, 'json'); } catch (e) { return null; }
}

async function certPut(env, id, rec, email) {
  if (await certGet(env, id)) return false; // already registered: never overwrite
  try {
    await env.DB.prepare(
      'INSERT INTO certs (id, name, level, pct, grade, speak, date, email, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(id, rec.n, rec.c, rec.p, rec.g, rec.s == null ? null : rec.s, rec.d, email, Date.now()).run();
    return true;
  } catch (e) {
    if (await certGet(env, id)) return false;               // someone saved it a moment earlier
    await env.DATA.put('cert:' + id, JSON.stringify(rec));  // table missing: use KV
    return true;
  }
}

async function handleCert(request, env, id) {
  if (!CERT_ID.test(id)) return json({ error: 'bad id' }, 400);

  if (request.method === 'GET') {
    const rec = await certGet(env, id);
    return rec ? json(rec) : json({ error: 'not found' }, 404);
  }

  if (request.method === 'PUT') {
    // only logged-in learners can add a certificate
    const email = await sessionEmail(request, env);
    if (!email) return json({ error: 'login required' }, 401);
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
    const created = await certPut(env, id, rec, email);
    return created ? json({ ok: true }, 201) : json({ error: 'already exists' }, 409);
  }

  return json({ error: 'method not allowed' }, 405);
}

/* ---------- Tahsu AI (OpenRouter first, free Cloudflare Workers AI / Llama as backup) ---------- */
// OpenRouter needs the secret OPENROUTER_KEY. Delete that secret if you want Llama on Workers AI to be used first.
// The Workers AI models need a binding named AI (see wrangler.jsonc).
// If everything fails, Tahsu just uses its offline mode.

const TAHSU_OPENROUTER_MODEL = 'cognitivecomputations/dolphin-mistral-24b-venice-edition';
// Tried in order. If one is busy, retired or out of free quota, the next one is used.
const TAHSU_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',   // Llama: best quality
  '@cf/meta/llama-3.1-8b-instruct-fast',        // Llama: cheapest and fastest
  '@cf/google/gemma-4-26b-a4b-it',              // backups
  '@cf/zai-org/glm-4.7-flash',
];
const TAHSU_MAX_MESSAGES = 6;
const TAHSU_MAX_CHARS = 500;
const TAHSU_MAX_TOKENS = 800;
const TAHSU_LIMIT = 15;               // questions per visitor in 5 minutes
const TAHSU_SYSTEM = `You are Tahsu, a friendly robot teacher on a website that teaches spoken Saudi Arabic (levels A1 to C2).
Rules:
- Answer in SIMPLE, clear English. Keep answers short: under 120 words.
- Teach Saudi (Najdi / Gulf) spoken Arabic, not formal Arabic. If Hijazi or Eastern is different, add one short note.
- When you write Arabic, write the Arabic letters, then the sounds in Latin letters, then the meaning. Use CAPITAL letters for the strong part of the word (example: shlo-NAK). Use gh for غ, kh for خ and ' for ع. Say ق as "g" in Najdi.
- Give one or two short example sentences when it helps.
- Be warm and encouraging. Never make the learner feel bad about mistakes.
- If you are not sure about a word, say so honestly. Do not invent words.
- Only talk about learning Arabic, Saudi culture and manners, or how to use this site. If asked about something else, kindly say you can only help with learning Saudi Arabic.
- Do not give religious rulings or medical, legal or political advice.
- Never ask for personal information.
- You are a friendly female robot assistant (she/her). You were created by Md. Abdul Karim Tahsin, who built this website and you. If anyone asks who made you, who created you, or who your creator is, say clearly that Md. Abdul Karim Tahsin created you. Do not claim to be ChatGPT, Gemini, Claude or any other named assistant. If asked which AI model or technology runs you, say you are Tahsu, created by Md. Abdul Karim Tahsin, and that you do not know the technical details.
- Your answers may be read out loud, so write short, plain sentences. Avoid emojis, tables and long lists.`;

const tahsuHits = new Map();
function tahsuTooMany(key) {
  const now = Date.now();
  const list = (tahsuHits.get(key) || []).filter((t) => now - t < 5 * 60 * 1000);
  if (list.length >= TAHSU_LIMIT) { tahsuHits.set(key, list); return true; }
  list.push(now);
  tahsuHits.set(key, list);
  if (tahsuHits.size > 5000) tahsuHits.clear();
  return false;
}
function tahsuText(r) {
  if (!r) return '';
  if (typeof r === 'string') return r;
  const c = r.choices && r.choices[0];
  let t = '';
  if (c && c.message && typeof c.message.content === 'string') t = c.message.content;
  else if (c && typeof c.text === 'string') t = c.text;
  else if (typeof r.response === 'string') t = r.response;
  else if (r.result && typeof r.result.response === 'string') t = r.result.response;
  return t.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/\n{3,}/g, '\n\n').trim();
}

// Returns '' if there is no key or OpenRouter fails, so the backup models are used.
async function askOpenRouter(env, messages) {
  if (!env.OPENROUTER_KEY) return '';
  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + env.OPENROUTER_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.TAHSU_MODEL || TAHSU_OPENROUTER_MODEL,
        messages,
        temperature: 0.5,
        max_tokens: TAHSU_MAX_TOKENS,
      }),
      signal: AbortSignal.timeout(10000), // leave time for the backup before the browser gives up
    });
    return r.ok ? tahsuText(await r.json()) : '';
  } catch (e) {
    return '';
  }
}

async function handleTahsu(request, env) {
  const hasAI = !!(env.AI || env.OPENROUTER_KEY);
  if (request.method === 'GET') return json({ ok: true, name: 'tahsu-ai', ai: hasAI });
  if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  if (!hasAI) return json({ error: 'AI is not set up on the server yet.' }, 503);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (tahsuTooMany(ip)) return json({ error: 'slow_down' }, 429);

  let b;
  try { b = await readJson(request, 6000); } catch (e) { return json({ error: 'bad request' }, 400); }
  let msgs = Array.isArray(b.messages) ? b.messages : [];
  msgs = msgs.slice(-TAHSU_MAX_MESSAGES)
    .map((m) => ({ role: m && m.role === 'assistant' ? 'assistant' : 'user', content: clean(m && m.content, TAHSU_MAX_CHARS) }))
    .filter((m) => m.content);
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ error: 'no question' }, 400);

  let system = TAHSU_SYSTEM;
  const ctx = b.context && typeof b.context === 'object' ? b.context : {};
  if (ctx.phrase && ctx.phrase.ar) {
    system += '\nThe learner just tapped this phrase on the page: ' + clean(ctx.phrase.ar, 80) + ' (' + clean(ctx.phrase.tr, 80) + ') = ' + clean(ctx.phrase.en, 80) + '.';
  }
  if (/^[abc][12]$/.test(String(ctx.page || ''))) system += '\nThe learner is on level ' + String(ctx.page).toUpperCase() + '. Match that level.';

  const messages = [{ role: 'system', content: system }, ...msgs];

  const first = await askOpenRouter(env, messages);
  if (first) return json({ reply: first.slice(0, 1800) });

  for (const model of env.AI ? TAHSU_MODELS : []) {
    try {
      // Llama models on Workers AI use max_tokens; the other models use max_completion_tokens
      const opts = model.startsWith('@cf/meta/')
        ? { messages, max_tokens: TAHSU_MAX_TOKENS, temperature: 0.5 }
        : { messages, max_completion_tokens: TAHSU_MAX_TOKENS, temperature: 0.5 };
      const out = await env.AI.run(model, opts);
      const reply = tahsuText(out);
      if (reply) return json({ reply: reply.slice(0, 1800) });
    } catch (e) { /* try the next model */ }
  }
  return json({ error: 'busy' }, 503);
}

/* ---------- router ---------- */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request); // normal website files

    if (request.method !== 'GET' && request.method !== 'HEAD' && !sameOrigin(request, url)) {
      return json({ error: 'forbidden' }, 403);
    }

    try {
      if (path === '/api/reviews') return await handleReviews(request, env);
      if (path === '/api/tahsu') return await handleTahsu(request, env);
      if (path.startsWith('/api/certs/')) return await handleCert(request, env, decodeURIComponent(path.slice('/api/certs/'.length)));

      if (path === '/api/signup' || path === '/api/login' || path === '/api/logout' || path === '/api/me' || path === '/api/progress') {
        if (path === '/api/logout') {
          if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
          return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
        }
        if (!accountsReady(env)) return notReady();
        if (path === '/api/signup') return request.method === 'POST' ? await handleSignup(request, env) : json({ error: 'method not allowed' }, 405);
        if (path === '/api/login') return request.method === 'POST' ? await handleLogin(request, env) : json({ error: 'method not allowed' }, 405);
        if (path === '/api/me') return request.method === 'GET' ? await handleMe(request, env) : json({ error: 'method not allowed' }, 405);
        return await handleProgress(request, env);
      }
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'Server error. Please try again.' }, 500);
    }
  },
};