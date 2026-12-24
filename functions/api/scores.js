// Ryku Space — global leaderboard API backed by Cloudflare D1.
// Deployed automatically as a Pages Function at /api/scores.
// The D1 binding is named DB and is configured in the Cloudflare Pages project.

const MAX_ROWS = 100;
const THROTTLE_MS = 15_000;
const MODES = new Set(['chill', 'classic', 'chaos']);

// Per server instance: slows down floods without touching the database.
const RATE = { limit: 10, windowMs: 5 * 60_000 };
const recentByNetwork = new Map();

function tooMany(request, now = Date.now()) {
  const network = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (recentByNetwork.size > 5_000) recentByNetwork.clear();
  const recent = (recentByNetwork.get(network) ?? []).filter((time) => time > now - RATE.windowMs);
  if (recent.length >= RATE.limit) return true;
  recentByNetwork.set(network, [...recent, now]);
  return false;
}

// The top list is kept at Cloudflare's edge for 30 seconds, so a busy board costs one query per half minute.
// A cache that fails or is missing never breaks the board.
const TOP_ROWS = 25;
const boardKey = (request) => new URL('/__board/top', request.url).href;

async function topScores(request, db) {
  const cache = globalThis.caches?.default;
  try {
    const hit = await cache?.match(boardKey(request));
    if (hit) return await hit.json();
  } catch (_) { /* Read the database instead. */ }
  const { results } = await db
    .prepare('SELECT id, name, score, wave, mode, date FROM space_scores ORDER BY score DESC, wave DESC, date ASC LIMIT ?')
    .bind(TOP_ROWS)
    .all();
  const rows = results || [];
  try {
    await cache?.put(boardKey(request), Response.json(rows, { headers: { 'cache-control': 'public, s-maxage=30' } }));
  } catch (_) { /* The next request reads the database again. */ }
  return rows;
}

const cleanName = (value) => String(value ?? '')
  .toUpperCase()
  .replace(/[^A-Z0-9 _-]/g, '')
  .trim()
  .slice(0, 8);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
    },
  });
}

async function readBody(request) {
  try {
    return await request.json();
  } catch (_) {
    return null;
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
      'access-control-max-age': '86400',
    },
  });
}

// GET /api/scores?limit=5 — highest scores across every mode.
export async function onRequestGet({ env, request }) {
  if (!env.DB) return json({ error: 'D1 binding missing' }, 500);
  const limit = Math.min(Math.max(parseInt(new URL(request.url).searchParams.get('limit') || '5', 10) || 5, 1), 25);
  let results;
  try {
    results = await topScores(request, env.DB);
  } catch (_) {
    return json({ error: 'Storage failed' }, 503);
  }
  return json({ scores: results.slice(0, limit).map((row) => ({
    id: String(row.id),
    name: String(row.name || 'PILOT'),
    score: Math.floor(row.score),
    wave: Math.max(1, Math.floor(row.wave) || 1),
    mode: MODES.has(row.mode) ? row.mode : 'classic',
    date: Number(row.date) || 0,
  })) });
}

// POST /api/scores — submit one run. Body: { id, name, score, wave, mode }.
export async function onRequestPost({ env, request }) {
  if (!env.DB) return json({ error: 'D1 binding missing' }, 500);

  const body = await readBody(request);
  if (!body || typeof body !== 'object') return json({ error: 'Invalid body' }, 400);

  const name = cleanName(body.name) || 'PILOT';
  const score = Math.floor(Number(body.score));
  const wave = Math.floor(Number(body.wave));
  const mode = MODES.has(body.mode) ? body.mode : 'classic';
  const id = typeof body.id === 'string' && /^[\w-]{1,64}$/.test(body.id)
    ? body.id
    : crypto.randomUUID();

  if (!Number.isFinite(score) || score < 0 || score > 99_999_999) return json({ error: 'Invalid score' }, 400);
  if (!Number.isFinite(wave) || wave < 1 || wave > 999) return json({ error: 'Invalid wave' }, 400);

  if (tooMany(request)) return json({ error: 'Too many submissions' }, 429);

  try {
    // Light throttle: reject an identical run resubmitted within a few seconds.
    const recent = await env.DB
      .prepare('SELECT id FROM space_scores WHERE name = ? AND score = ? AND date > ? LIMIT 1')
      .bind(name, score, Date.now() - THROTTLE_MS)
      .first();
    if (recent) return json({ error: 'Duplicate submission' }, 429);

    const rank = await env.DB
      .prepare('SELECT COUNT(*) AS better FROM space_scores WHERE score > ? OR (score = ? AND wave > ?)')
      .bind(score, score, wave)
      .first();
    // A score outside the kept runs is answered without writing it.
    if ((rank?.better || 0) >= MAX_ROWS) return json({ ok: true, id, rank: rank.better + 1 }, 200);

    await env.DB
      .prepare('INSERT OR IGNORE INTO space_scores (id, name, score, wave, mode, date) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, name, score, wave, mode, Date.now())
      .run();

    // Keep the table lean: only the top runs survive.
    await env.DB
      .prepare('DELETE FROM space_scores WHERE id NOT IN (SELECT id FROM space_scores ORDER BY score DESC, wave DESC, date ASC LIMIT ?)')
      .bind(MAX_ROWS)
      .run();

    // Players see their own new score at once.
    try { await globalThis.caches?.default.delete(boardKey(request)); } catch (_) { /* It expires by itself. */ }
    return json({ ok: true, id, rank: (rank?.better || 0) + 1 }, 201);
  } catch (error) {
    return json({ error: 'Storage failed' }, 500);
  }
}
