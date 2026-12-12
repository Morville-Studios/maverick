'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

function fixture(t) {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-ide-service-'));
  const root = path.join(parent, 'game');
  t.after(() => { if (!path.resolve(parent).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe test cleanup'); fs.rmSync(parent, { recursive: true, force: true }); });
  execFileSync(process.execPath, [path.join(__dirname, '../bin/create-maverick.js'), root], { cwd: path.join(__dirname, '../../..') });
  return root;
}
function operation(root, service) {
  const relative = 'src/content/scenes/starter.scene.json';
  const bytes = fs.readFileSync(path.join(root, relative));
  const data = JSON.parse(bytes);
  data.depthSort = !data.depthSort;
  const index = service.validate(root).index;
  return { schemaVersion: 2, expectedRevision: service.revision(root), expectedFiles: { [relative]: crypto.createHash('sha256').update(bytes).digest('hex') },
    index, writes: [{ path: relative, contentBase64: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64') }], deletes: [] };
}

test('development IDE service applies checked local edits and rejects cross-origin, foreign and stale requests', async t => {
  const root = fixture(t);
  const { maverickIdeService } = require(path.join(root, 'tools/editor/ide-service.cjs'));
  const checked = require(path.join(root, 'tools/project.cjs'));
  let middleware;
  const plugin = maverickIdeService();
  assert.equal(plugin.apply, 'serve');
  plugin.configureServer({ config: { root }, middlewares: { use(fn) { middleware = fn; } } });
  const server = http.createServer((request, response) => middleware(request, response, () => { response.writeHead(404); response.end(); }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = (route, input, source = origin) => fetch(origin + route, { method: 'POST', headers: { Origin: source, Host: new URL(origin).host,
    'X-Maverick-Ide': '1', 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const status = await (await fetch(origin + '/__maverick/ide/status')).json();
  assert.equal(status.projectId, 'game');
  const bundle = operation(root, checked);
  assert.equal((await request('/__maverick/ide/apply', bundle, 'https://foreign.example')).status, 403);
  assert.equal(checked.revision(root), bundle.expectedRevision);
  assert.equal((await request('/__maverick/ide/apply', { ...bundle, index: { ...bundle.index, projectId: 'other' } })).status, 422);
  assert.equal(checked.revision(root), bundle.expectedRevision);
  const invalidPath = { ...bundle, writes: [{ path: '../escape', contentBase64: bundle.writes[0].contentBase64 }] };
  assert.equal((await request('/__maverick/ide/apply', invalidPath)).status, 422);
  assert.equal(checked.revision(root), bundle.expectedRevision);
  const oversized = await new Promise((resolve, reject) => {
    const req = http.request(origin + '/__maverick/ide/apply', { method: 'POST', headers: {
      Origin: origin, 'X-Maverick-Ide': '1', 'Content-Type': 'application/json', 'Content-Length': 64 * 1024 * 1024 + 1,
    } }, response => { response.resume(); response.on('end', () => resolve(response.statusCode)); });
    req.on('error', reject); req.end();
  });
  assert.equal(oversized, 422);
  assert.equal(checked.revision(root), bundle.expectedRevision);
  const applied = await request('/__maverick/ide/apply', bundle);
  assert.equal(applied.status, 200);
  assert.equal((await applied.json()).revision, bundle.expectedRevision, 'file-only edits keep the index revision');
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'src/content/scenes/starter.scene.json'))).depthSort, true);
  assert.equal(checked.validate(root).index.projectId, 'game');
  assert.equal((await request('/__maverick/ide/apply', bundle)).status, 409);
  const check = await request('/__maverick/ide/check', { kind: 'check' });
  assert.equal(check.status, 200);
  assert.match((await check.json()).output, /check passed/);
  assert.equal((await request('/__maverick/ide/check', { kind: 'arbitrary-command' })).status, 422);
});
