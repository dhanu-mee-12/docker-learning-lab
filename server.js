import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 3000);
const appName = process.env.APP_NAME || 'Docker Learning Lab';
const message = process.env.MESSAGE || 'Hello from a container';

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function sendJson(res, status, payload) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload, null, 2));
}

async function serveStatic(res, pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  const file = join(root, 'public', requested);
  if (!file.startsWith(join(root, 'public'))) return false;

  try {
    const content = await readFile(file);
    res.writeHead(200, { 'content-type': contentTypes[extname(file)] || 'application/octet-stream' });
    res.end(content);
    return true;
  } catch {
    return false;
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/health') {
    return sendJson(res, 200, { status: 'ok', service: appName });
  }

  if (url.pathname === '/api/info') {
    return sendJson(res, 200, {
      app: appName,
      message,
      node: process.version,
      runtime: process.env.NODE_ENV || 'development',
      redisUrl: process.env.REDIS_URL || 'not configured',
      hostname: process.env.HOSTNAME || 'unknown',
    });
  }

  if (await serveStatic(res, url.pathname)) return;
  sendJson(res, 404, { error: 'Not found' });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`${appName} listening on http://0.0.0.0:${port}`);
});
