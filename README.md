# Ryku Space

A Raiku-style space arcade shooter built with HTML5 Canvas and vanilla JavaScript. This is an unofficial community project and is not affiliated with, endorsed by, or sponsored by Raiku.

## Stack

- HTML5 Canvas for game rendering
- Vanilla JavaScript with no runtime dependencies
- Inline CSS for layout and the neon-jungle theme
- Cloudflare Pages for static hosting

## Struktur

```text
index.html              Main page and stylesheet
src/main.js             All game logic
scripts/validate.mjs    Structure, syntax, and deploy configuration validation
scripts/smoke-test.mjs  Browser smoke test with Playwright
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
- [ ] Custom domain configured in Cloudflare
