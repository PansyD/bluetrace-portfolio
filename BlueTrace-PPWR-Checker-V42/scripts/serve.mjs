import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf'
};

export async function listFiles(root, prefix = '') {
  const files = [];
  const entries = await readdir(join(root, prefix), { withFileTypes: true });
  for (const entry of entries) {
    const relative = prefix + entry.name;
    if (entry.isDirectory()) files.push(...await listFiles(root, relative + '/'));
    if (entry.isFile()) files.push(relative);
  }
  return files.sort();
}

export async function serve(root, port) {
  const files = new Set(await listFiles(root));
  const server = createServer(async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    try {
      const url = new URL(req.url, 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);
      const key = pathname.slice(1);
      if (!pathname.endsWith('/') && files.has(key + '/index.html')) {
        res.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
        return;
      }
      const file = pathname.endsWith('/') ? key + 'index.html' : key;
      if (!files.has(file)) {
        res.writeHead(404).end();
        return;
      }
      const bytes = await readFile(join(root, file));
      res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Content-Length': bytes.length });
      res.end(req.method === 'HEAD' ? undefined : bytes);
    } catch {
      res.writeHead(400).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const target = process.argv[2] || 'dist';
  if (!['site', 'dist'].includes(target)) throw new Error('Choose site or dist.');
  const flag = process.argv.indexOf('--port');
  const port = flag < 0 ? 4173 : Number(process.argv[flag + 1]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Use a port from 1 to 65535.');
  const root = fileURLToPath(new URL('../' + target + '/', import.meta.url));
  await serve(root, port);
  console.log('BlueTrace: http://127.0.0.1:' + port + '/');
}
