#!/usr/bin/env node
/**
 * Zero-dependency static server for local development.
 *   node server.js            -> http://localhost:3000
 *   PORT=8080 node server.js
 *
 * It mirrors what a static host (Netlify, Vercel, GitHub Pages, nginx) does:
 *  - serves /public as the web root
 *  - resolves /events and /events/ to /events.html  (clean URLs)
 *  - falls back to 404.html
 * Deploying means publishing /public; this file is not needed in production.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 3000;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json'
};

function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const safe = path.normalize(path.join(ROOT, clean));
  if (!safe.startsWith(ROOT)) return null;                  // directory traversal guard

  const candidates = clean.endsWith('/')
    ? [path.join(safe, 'index.html')]
    : [safe, safe + '.html', path.join(safe, 'index.html')];

  for (const c of candidates) {
    try { if (fs.statSync(c).isFile()) return c; } catch {}
  }
  return null;
}

http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end('Method Not Allowed');
    return;
  }
  const file = resolve(req.url === '/' ? '/index.html' : req.url);
  const target = file || path.join(ROOT, '404.html');
  const body = fs.readFileSync(target);

  res.writeHead(file ? 200 : 404, {
    'Content-Type': TYPES[path.extname(target).toLowerCase()] || 'application/octet-stream',
    'Content-Length': body.length,
    'Cache-Control': 'no-cache'
  });
  res.end(req.method === 'HEAD' ? undefined : body);
  console.log(`${file ? 200 : 404}  ${req.method} ${req.url}`);
}).listen(PORT, () => {
  console.log(`Muenchen Macht Hub running at http://localhost:${PORT}`);
});
