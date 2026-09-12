import { access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';

const requiredFiles = [
  'index.html',
  '404.html',
  'favicon.svg',
  'manifest.webmanifest',
  'robots.txt',
  '_headers',
  '_redirects',
  'src/main.js',
  'assets/ryku-player.png',
  'functions/api/scores.js',
  'schema.sql'
];

for (const file of requiredFiles) {
  await access(file, constants.R_OK);
  console.log(`✓ ${file}`);
}

const html = await readFile('index.html', 'utf8');
for (const banned of ['cdn.jsdelivr.net', 'googleapis.com', 'gstatic.com']) {
  if (html.includes(banned)) throw new Error(`External dependency detected: ${banned}`);
}
console.log('✓ No external runtime dependencies');

for (const tag of ['div', 'section', 'aside', 'header', 'footer', 'dialog', 'form', 'table', 'button', 'main', 'canvas']) {
  const open = (html.match(new RegExp(`<${tag}\\b`, 'gi')) || []).length;
  const close = (html.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
  if (open !== close) throw new Error(`Unbalanced <${tag}> tags: ${open}/${close}`);
}
console.log('✓ HTML structure');

new Function(await readFile('src/main.js', 'utf8'));
console.log('✓ JavaScript syntax');

const manifest = JSON.parse(await readFile('manifest.webmanifest', 'utf8'));
if (manifest.name !== 'Ryku Space') throw new Error('Invalid manifest name');
console.log('✓ Web manifest');

const headers = await readFile('_headers', 'utf8');
for (const header of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Content-Security-Policy']) {
  if (!headers.includes(header)) throw new Error(`Missing security header: ${header}`);
}
console.log('✓ Security headers');
