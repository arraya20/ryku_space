import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8'
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/api/scores') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ scores: [] }));
      return;
    }
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = normalize(join(process.cwd(), `.${path}`));
    if (!file.startsWith(process.cwd())) throw new Error('Path traversal');
    await stat(file);
    response.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' });
    response.end('Not found');
  }
});

await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));

try {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.click('#start-button');
  await page.waitForTimeout(500);
  const playerSprite = await page.evaluate(async () => {
    const image = new Image();
    image.src = './assets/ryku-player.png';
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  });
  const result = await page.evaluate(() => ({
    title: document.title,
    state: document.querySelector('#game-console')?.dataset.state,
    canvas: !!document.querySelector('#game-canvas'),
    playerSprite: window.__rykuSpriteProbe,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
  result.playerSprite = playerSprite;
  await browser.close();

  if (errors.length) throw new Error(`Browser errors: ${errors.join(', ')}`);
  if (result.title !== 'Ryku Space — Neon Jungle Orbit') throw new Error('Invalid title');
  if (result.state !== 'PLAYING') throw new Error(`Invalid game state: ${result.state}`);
  if (!result.canvas) throw new Error('Canvas missing');
  if (result.playerSprite.width !== 39 || result.playerSprite.height !== 63) {
    throw new Error(`Invalid player sprite: ${JSON.stringify(result.playerSprite)}`);
  }
  if (result.overflow) throw new Error('Mobile horizontal overflow');
  console.log('✓ Smoke test passed', result);
} finally {
  server.close();
}
