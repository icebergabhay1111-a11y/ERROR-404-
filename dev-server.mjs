// Zero-dependency local development server with real HTTP 404 responses.
// Run: node dev-server.mjs 4173
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, resolve, sep } from 'node:path';
const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.argv[2] || 4173);
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
http.createServer(async (req, res) => {
  let path;
  try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); res.end('Bad request'); return; }
  const file = resolve(join(root, '.' + path));
  if (!(file === root || file.startsWith(root + sep))) { res.writeHead(403); res.end('Forbidden'); return; }
  let target = file;
  try {
    const found = await stat(target);
    if (found.isDirectory()) target = join(target, 'index.html');
    await stat(target);
  } catch {
    target = join(root, '404.html');
    res.statusCode = 404;
  }
  const ext = extname(target);
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store');
  try {
    const bytes = await readFile(target);
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch { res.writeHead(500); res.end('Could not load site'); }
}).listen(port, '127.0.0.1', () => {
  process.stdout.write(`Station 40.4 FM: http://127.0.0.1:${port}/\n`);
});
