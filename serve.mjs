// Static dev server: serves the project root at http://localhost:3000
// Usage: node serve.mjs
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const server = createServer(async (req, res) => {
  const send = (status, type, body) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };

  let pathname;
  try {
    pathname = decodeURIComponent(req.url.split(/[?#]/)[0]);
  } catch {
    return send(400, 'text/plain; charset=utf-8', '400 Bad request');
  }

  try {
    let file = path.join(ROOT, pathname);
    const relative = path.relative(ROOT, file);
    // Stay inside the project, and don't serve dotfiles such as .env or .claude
    if (relative.startsWith('..') || path.isAbsolute(relative) || /(^|[\\/])\./.test(relative)) {
      return send(403, 'text/plain; charset=utf-8', '403 Forbidden');
    }
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const body = await readFile(file);
    send(200, TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', body);
  } catch {
    send(404, 'text/plain; charset=utf-8', `404 Not found: ${pathname}`);
  }
});

server.on('error', (err) => {
  console.error(
    err.code === 'EADDRINUSE'
      ? `Port ${PORT} is already in use. The server may already be running.`
      : err.message,
  );
  process.exit(1);
});

// Loopback only, so the project is not exposed to the local network
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Serving ${ROOT} at http://localhost:${PORT}`);
});
