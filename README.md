# Ryku Space

A Raiku-style space arcade shooter built with HTML5 Canvas and vanilla JavaScript. This is an unofficial community project and is not affiliated with, endorsed by, or sponsored by Raiku.

## Stack

- HTML5 Canvas for game rendering
- Vanilla JavaScript with no runtime dependencies
- Inline CSS for layout and the neon-jungle theme
- Cloudflare Pages (static hosting + Pages Functions) with D1 for the live leaderboard

## Struktur

```text
index.html                Main page and stylesheet
src/main.js               All game logic
functions/api/scores.js   Pages Function: GET/POST /api/scores (D1 leaderboard)
scripts/validate.mjs      Structure, syntax, and deploy configuration validation
scripts/smoke-test.mjs    Browser smoke test with Playwright
schema.sql                D1 schema for the `scores` table
```

## Deployment GitHub → Cloudflare Pages

1. Create a GitHub repository, then push all files in this folder.
2. Open the Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages**.
3. Choose **Connect to Git** and select this game repository.
4. Use the following configuration:

| Field | Value |
| --- | --- |
| Project name | `ryku-space` |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | `node scripts/validate.mjs` |
| Build output directory | `/` |

5. Click **Save and Deploy**.
6. Once live, open **Custom domains** and add a subdomain such as `space.namraiku.my.id`.

### Setup Leaderboard Global (Cloudflare D1)

The global leaderboard uses a Pages Function (`/api/scores`) and the table `space_scores` in the D1 database `raiku-arcade-leaderboard`, which it shares with the other Raiku games. `wrangler.jsonc` binds it as `DB`, so no dashboard step is needed. For a new database, put its id in `wrangler.jsonc` and apply the schema once:

```bash
npx wrangler d1 execute raiku-arcade-leaderboard --remote --file=./schema.sql
```

Until this is done, the GLOBAL tab in the game disables itself and the network badge shows `OFFLINE`, while the LOCAL tab keeps working.

> Note: scores are client-trusted. Server-side validation only performs basic sanitization (name, score range, mode whitelist), so treat the leaderboard as casual/fun rather than competitive.

## Validasi Lokal

```bash
node scripts/validate.mjs
node scripts/smoke-test.mjs
```

`smoke-test.mjs` requires Playwright. For local installation:

```bash
npm install --no-save playwright
npx playwright install chromium
```

## Checklist Live

- [x] No external runtime dependencies
- [x] Basic security headers enabled
- [x] PWA manifest and favicon available
- [x] Responsive down to 320px
- [x] Keyboard, pointer, and touch input supported
- [x] GitHub Actions CI runs validation and smoke tests
- [x] Live global leaderboard via Pages Functions + D1
- [x] Custom domain configured in Cloudflare

Leaderboard results are cached at Cloudflare's edge for 30 seconds. A newly stored score clears them, so players see their own score at once; a row removed by hand can stay visible for up to 30 seconds.
