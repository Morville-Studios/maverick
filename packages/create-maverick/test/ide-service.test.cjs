'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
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
  t.after(() => { server.closeAllConnections(); server.close(); });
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
  const invalid = await request('/__maverick/ide/apply', invalidPath);
  assert.equal(invalid.status, 422);
  assert.equal((await invalid.json()).diagnostics[0].stage, 'validation');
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
  const stale = await request('/__maverick/ide/apply', bundle);
  assert.equal(stale.status, 409);
  assert.equal((await stale.json()).diagnostics[0].stage, 'validation');
  const check = await request('/__maverick/ide/check', { kind: 'check' });
  assert.equal(check.status, 200);
  assert.match((await check.json()).output, /check passed/);
  const source = fs.readFileSync(path.join(root, 'src/content/scenes/StarterScene.ts'), 'utf8');
  const definition = { projectId: 'game', path: 'src/content/scenes/StarterScene.ts', source, position: 0 };
  assert.equal((await request('/__maverick/ide/definition', definition, 'https://foreign.example')).status, 403);
  assert.equal((await request('/__maverick/ide/definition', { ...definition, projectId: 'foreign' })).status, 422);
  assert.equal((await request('/__maverick/ide/definition', { ...definition, path: 'src/generated/registerProject.ts' })).status, 422);
  const wiring = { projectId: 'game', path: 'src/content/scenes/StarterScene.ts', source, behaviorId: 'missing', signalId: 'start', inputAction: 'confirm' };
  assert.equal((await request('/__maverick/ide/wire-input', wiring, 'https://foreign.example')).status, 403);
  assert.equal((await request('/__maverick/ide/wire-input', { ...wiring, projectId: 'foreign' })).status, 422);
  assert.equal((await request('/__maverick/ide/wire-input', { ...wiring, path: 'src/generated/registerProject.ts' })).status, 422);
  assert.equal((await request('/__maverick/ide/check', { kind: 'arbitrary-command' })).status, 422);
  assert.equal((await request('/__maverick/ide/recover', { kind: 'project' }, 'https://foreign.example')).status, 403);
  assert.equal((await request('/__maverick/ide/recover', { kind: 'unknown' })).status, 422);
  const scenePath = path.join(root, 'src/content/scenes/starter.scene.json');
  const originalScene = fs.readFileSync(scenePath);
  const journal = path.join(root, '.maverick-transaction');
  fs.mkdirSync(journal);
  fs.writeFileSync(path.join(journal, 'backup-0'), originalScene);
  fs.writeFileSync(path.join(journal, 'backup-1'), fs.readFileSync(path.join(root, 'maverick.project.json')));
  fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({ paths: ['src/content/scenes/starter.scene.json', 'maverick.project.json'], existed: [true, true] }));
  fs.writeFileSync(scenePath, '{ interrupted write');
  assert.equal((await request('/__maverick/ide/check', { kind: 'check' })).status, 422);
  const recovered = await request('/__maverick/ide/recover', { kind: 'project' });
  assert.equal(recovered.status, 200);
  assert.match((await recovered.json()).output, /recovery complete/i);
  assert.deepEqual(fs.readFileSync(scenePath), originalScene);
  assert.equal(fs.existsSync(journal), false);
});

test('IDE export builds with the project base and ZIPs only checked web output', async t => {
  const root = fixture(t);
  const packagePath = path.join(root, 'package.json');
  const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  packageData.scripts.build = packageData.scripts.build.replace('--base=./', '--base=/games/demo/');
  fs.writeFileSync(packagePath, JSON.stringify(packageData));
  const tsc = path.join(root, 'node_modules/typescript/bin/tsc');
  const vite = path.join(root, 'node_modules/vite/bin/vite.js');
  fs.mkdirSync(path.dirname(tsc), { recursive: true });
  fs.mkdirSync(path.dirname(vite), { recursive: true });
  fs.writeFileSync(tsc, 'process.exit(0);');
  fs.writeFileSync(vite, `const fs=require('node:fs');
    if (!process.argv.includes('--base=/games/demo/')) process.exit(2);
    fs.mkdirSync('dist/assets',{recursive:true});
    fs.writeFileSync('dist/index.html','<script src="/games/demo/assets/app.js"></script>');
    fs.writeFileSync('dist/assets/app.js','console.log("game")');`);
  const { maverickIdeService } = require(path.join(root, 'tools/editor/ide-service.cjs'));
  let middleware;
  maverickIdeService().configureServer({ config: { root }, middlewares: { use(fn) { middleware = fn; } } });
  const server = http.createServer((request, response) => middleware(request, response, () => response.writeHead(404).end()));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = (source, kind = 'web') => fetch(origin + '/__maverick/ide/export', { method: 'POST', headers: {
    Origin: source, 'X-Maverick-Ide': '1', 'Content-Type': 'application/json',
  }, body: JSON.stringify({ kind }) });
  assert.equal((await request('https://foreign.example')).status, 403);
  assert.equal((await request(origin, 'source')).status, 422);
  const response = await request(origin);
  assert.equal(response.status, 200, await response.clone().text());
  assert.match(response.headers.get('content-type'), /application\/zip/);
  assert.match(response.headers.get('content-disposition'), /game-web\.zip/);
  const zip = Buffer.from(await response.arrayBuffer());
  const files = new Map(); let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18), nameLength = zip.readUInt16LE(offset + 26);
    const name = zip.subarray(offset + 30, offset + 30 + nameLength).toString('utf8');
    const data = zip.subarray(offset + 30 + nameLength, offset + 30 + nameLength + size);
    files.set(name, zlib.inflateRawSync(data).toString('utf8'));
    offset += 30 + nameLength + size;
  }
  assert.deepEqual([...files.keys()], ['assets/app.js', 'index.html']);
  assert.match(files.get('index.html'), /\/games\/demo\/assets\/app.js/);
  assert.equal(files.get('assets/app.js'), 'console.log("game")');
  assert.equal(zip.readUInt32LE(offset), 0x02014b50);
});
