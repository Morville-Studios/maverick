import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const circusRoot = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.argv[2] || 4186);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.wav': 'audio/wav',
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    const relPath = decodeURIComponent(url.pathname === '/' ? '/dist/index.html' : url.pathname).replace(/^\/+/, '');
    const filePath = resolve(circusRoot, normalize(relPath));
    if (!filePath.startsWith(circusRoot)) {
      res.writeHead(403).end('Forbidden');
      return;
    }

    let body = await readFile(filePath);
    const ext = extname(filePath);
    if (url.searchParams.get('harness') === '1' && /^dist[\\/]assets[\\/]index-.*\.js$/.test(relPath)) {
      const source = body.toString('utf8');
      const instrumented = source.replace(
        /await ([A-Za-z0-9_$]+)\.launchCircus\(/,
        'await (window.__circusDistGame=$1).launchCircus('
      );
      if (instrumented === source) {
        res.writeHead(500).end('Could not instrument built dist bundle');
        return;
      }
      body = Buffer.from(instrumented, 'utf8');
    }

    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  } catch (error) {
    res.writeHead(404).end(error?.message || 'Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Circus dist test server listening at http://127.0.0.1:${port}/`);
});
