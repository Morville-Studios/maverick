import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const game = path.resolve(process.argv[2] ?? '');
const exampleDist = ['circus', 'kungfu'].some(name => game === path.join(repo, 'examples', name, 'dist'));
if (!(game.startsWith(path.join(repo, '.artifacts') + path.sep) || exampleDist) || !fs.existsSync(path.join(game, 'index.html'))) throw new Error('Pass a built IDE journey dist directory inside .artifacts or one of the two game examples.');
const editor = path.join(repo, 'docs/tutorial/editor');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const scope = pathname === '/maverick.esm.js' ? { root: path.join(repo, 'docs/tutorial'), relative: 'maverick.esm.js' } :
    pathname.startsWith('/tutorial/') ? { root: path.join(repo, 'docs/tutorial'), relative: pathname.slice('/tutorial/'.length) } :
    pathname.startsWith('/editor/') ? { root: editor, relative: pathname.slice('/editor/'.length) } :
    pathname.startsWith('/nested/game/') ? { root: game, relative: pathname.slice('/nested/game/'.length) } : null;
  if (!scope) { response.writeHead(404).end(); return; }
  const target = path.resolve(scope.root, scope.relative || 'index.html');
  if (target !== scope.root && !target.startsWith(scope.root + path.sep)) { response.writeHead(403).end(); return; }
  try {
    response.setHeader('Content-Type', types[path.extname(target)] ?? 'application/octet-stream');
    response.setHeader('Cache-Control', 'no-store');
    response.end(fs.readFileSync(target));
  } catch { response.writeHead(404).end(); }
}).listen(4198, '127.0.0.1', () => console.log('Maverick IDE smoke server on 127.0.0.1:4198'));
