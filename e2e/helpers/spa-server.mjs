import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { STARGAZER_SPA_DIR, assertFileExists } from './paths.mjs';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.ico': 'image/x-icon',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function sendFile(res, filePath, method) {
  const stat = fs.statSync(filePath);
  res.writeHead(200, {
    'Content-Type': getMimeType(filePath),
    'Content-Length': stat.size,
    'Cache-Control': 'no-store',
  });
  if (method === 'HEAD') {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    res.end('Internal Server Error');
  });
  stream.pipe(res);
}

/**
 * Starts an ephemeral static HTTP server bound to 127.0.0.1:0 for serving a built SPA directory.
 * - Serves static files with proper MIME types.
 * - Falls back to index.html ONLY for root (`/`) or extensionless non-file SPA routes.
 * - Returns 404 for missing static assets (requests with a file extension) or missing index.html.
 *
 * @param {string} [rootDir]
 * @returns {Promise<{ server: import('node:http').Server, url: string, port: number, close: () => Promise<void> }>}
 */
export async function startSpaServer(rootDir = STARGAZER_SPA_DIR) {
  const resolvedRoot = path.resolve(rootDir);
  assertFileExists(resolvedRoot, 'Build the SPA first (e.g., npx quasar build in stargazer/)');

  const indexPath = path.join(resolvedRoot, 'index.html');
  const sockets = new Set();

  const server = http.createServer((req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    let pathname = '/';
    try {
      const parsed = new URL(req.url || '/', 'http://127.0.0.1');
      pathname = decodeURIComponent(parsed.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    const relativePath = pathname.replace(/^\/+/, '');
    const candidatePath = path.resolve(resolvedRoot, relativePath);

    if (
      candidatePath !== resolvedRoot &&
      !candidatePath.startsWith(resolvedRoot + path.sep)
    ) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    if (fs.existsSync(candidatePath)) {
      const stat = fs.statSync(candidatePath);
      if (stat.isFile()) {
        sendFile(res, candidatePath, method);
        return;
      }
      if (stat.isDirectory()) {
        const dirIndex = path.join(candidatePath, 'index.html');
        if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) {
          sendFile(res, dirIndex, method);
          return;
        }
      }
    }

    const hasExtension = path.extname(pathname) !== '';
    if (!hasExtension && fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
      sendFile(res, indexPath, method);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  });

  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.removeListener('error', reject);
      resolve();
    });
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to obtain ephemeral server address');
  }

  const port = address.port;
  const url = `http://127.0.0.1:${port}`;

  const close = () =>
    new Promise((resolve, reject) => {
      for (const socket of sockets) {
        socket.destroy();
      }
      sockets.clear();
      if (typeof server.closeAllConnections === 'function') {
        server.closeAllConnections();
      }
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

  return { server, url, port, close };
}
