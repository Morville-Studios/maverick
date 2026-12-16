import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.resolve(repo, process.argv[2] ?? '.artifacts/ide-service-smoke');
// The ignored fixture has installed dependencies; refresh its authoring files from the current scaffold.
fs.cpSync(path.join(repo, 'packages/create-maverick/template/tools/editor'), path.join(root, 'tools/editor'), { recursive: true, force: true });
const viteModule = await import(pathToFileURL(path.join(root, 'node_modules/vite/dist/node/index.js')).href);
const server = await viteModule.createServer({ root, configFile: path.join(root, 'vite.config.cjs'),
  server: { host: '127.0.0.1', port: 0, strictPort: false } });
try {
  await server.listen();
  const address = server.httpServer.address();
  const origin = `http://127.0.0.1:${address.port}`;
  const status = await fetch(origin + '/__maverick/ide/status');
  assert.equal(status.status, 200);
  const data = await status.json();
  assert.equal(data.projectId, JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8')).projectId);
  const editor = await fetch(origin + '/tools/editor/index.html');
  assert.equal(editor.status, 200);
  assert.match(await editor.text(), /Save to Project/);
  for (const studio of ['sprite', 'map', 'object', 'ui', 'audio', 'font', 'code', 'behavior']) {
    const html = await fetch(`${origin}/tools/editor/${studio}-studio.html`);
    assert.equal(html.status, 200, `${studio} HTML`);
    const script = await fetch(`${origin}/tools/editor/${studio}-studio.js`);
    assert.equal(script.status, 200, `${studio} module: ${await script.clone().text()}`);
    assert.match(await script.text(), /saveIdeOrExport|applyIdeBundle/, `${studio} IDE save`);
  }
  const check = await fetch(origin + '/__maverick/ide/check', { method: 'POST', headers: { Origin: origin,
    'X-Maverick-Ide': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'build' }) });
  assert.equal(check.status, 200, JSON.stringify(await check.clone().json()));
  assert.equal((await check.json()).kind, 'build');
  const exportHeaders = { Origin: origin, 'X-Maverick-Ide': '1', 'Content-Type': 'application/json' };
  const denied = await fetch(origin + '/__maverick/ide/export', { method: 'POST', headers: { ...exportHeaders, Origin: 'https://foreign.example' }, body: JSON.stringify({ kind: 'web' }) });
  assert.equal(denied.status, 403);
  const exported = await fetch(origin + '/__maverick/ide/export', { method: 'POST', headers: exportHeaders, body: JSON.stringify({ kind: 'web' }) });
  assert.equal(exported.status, 200, JSON.stringify(await exported.clone().json().catch(() => ({}))));
  assert.match(exported.headers.get('content-type'), /application\/zip/);
  const bytes = Buffer.from(await exported.arrayBuffer());
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  const archive = path.join(repo, '.artifacts', `${data.projectId}-web.zip`);
  fs.writeFileSync(archive, bytes);
  console.log(`Vite IDE service check/build/export passed at ${origin}; ${archive}`);
} finally {
  server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
