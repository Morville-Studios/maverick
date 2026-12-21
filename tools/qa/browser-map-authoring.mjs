import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.join(repo, '.artifacts/ide-map-CZrw1D/game');
if (!fs.existsSync(path.join(project, 'maverick.project.json'))) throw new Error('Map pilot fixture is missing.');
const owned = ['map-studio.html', 'map-studio.js', 'map-project.mjs', 'map-terrain.mjs', 'map-import.mjs', 'ide-service.mjs', 'managed-project.mjs', 'editor.js', 'index.html', 'scene-hierarchy.mjs'];
const backups = new Map();
for (const name of owned) {
  const target = path.join(project, 'tools/editor', name);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  let source = fs.readFileSync(path.join(repo, ['editor.js', 'index.html', 'scene-hierarchy.mjs'].includes(name) ? 'packages/create-maverick/template/tools/editor' : 'tools/editor', name), 'utf8');
  if (name === 'map-studio.js' || name === 'map-project.mjs') source = source.replace("from './maverick.esm.js'", "from '@morvillestudios/maverick'");
  if (name === 'index.html') source = source.replace('__MAVERICK_PROJECT_ID__', JSON.stringify('map-pilot'));
  fs.writeFileSync(target, source);
}
for (const name of ['ide-service.cjs', 'ide-definition.cjs', 'play-debug.cjs', 'play-breakpoints.mjs', 'ide-code-wiring.cjs', 'ide-export.cjs']) {
  const target = path.join(project, 'tools/editor', name);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  fs.copyFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), target);
}
const checkerPath = path.join(project, 'tools/project.cjs');
backups.set(checkerPath, fs.readFileSync(checkerPath));
fs.copyFileSync(path.join(repo, 'packages/create-maverick/lib/project.cjs'), checkerPath);
const originalMapPath = path.join(project, 'src/content/maps/orth-world.map.json');
const originalMap = fs.readFileSync(originalMapPath);
const stampedScenePath = path.join(project, 'src/content/scenes/orth-scene.scene.json');
const originalStampedScene = fs.readFileSync(stampedScenePath);
const generatedPath = path.join(project, 'src/generated/registerProject.ts');
const originalGenerated = fs.readFileSync(generatedPath);
const projectChecker = createRequire(import.meta.url)('../../packages/create-maverick/lib/project.cjs');
projectChecker.run(['generate'], project);
const files = [];
function collect(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(path.join(directory, entry.name), relative);
    else if (entry.isFile()) files.push({ path: `src/content/${relative}`, base64: fs.readFileSync(path.join(directory, entry.name)).toString('base64') });
  }
}
collect(path.join(project, 'src/content'));
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(project, 'maverick.project.json')).toString('base64') });
const vite = await import(pathToFileURL(path.join(project, 'node_modules/vite/dist/node/index.js')).href);
const { maverickIdeService } = createRequire(import.meta.url)(path.join(project, 'tools/editor/ide-service.cjs'));
const server = await vite.createServer({ root: project, configFile: false, plugins: [maverickIdeService()],
  cacheDir: path.join(repo, '.artifacts', `map-vite-cache-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(binary, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `map-authoring-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; browser.stderr.on('data', chunk => { stderr += chunk.toString(); });
let targets;
for (let attempt = 0; attempt < 100; attempt++) {
  try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; }
  catch { if (browser.exitCode !== null) break; await new Promise(resolve => setTimeout(resolve, 100)); }
}
if (!targets) throw new Error(`Browser did not start: ${stderr.slice(-800)}`);
const socket = new WebSocket(targets.find(item => item.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0; const pending = new Map(), exceptions = [], browserConsole = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') browserConsole.push(message.params.args.map(item => item.value ?? item.description).join(' '));
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  return response.result?.result?.value;
}
const downloads = path.join(repo, '.artifacts', `map-authoring-downloads-${process.pid}`);
fs.mkdirSync(downloads, { recursive: true });
try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
  await send('Page.navigate', { url: `${origin}/tools/editor/map-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const source = { type: 'map', orientation: 'orthogonal', width: 3, height: 2, tilewidth: 32, tileheight: 32,
    layers: [{ type: 'tilelayer', name: 'Imported Ground', data: [1, 1, 2, 1, 0, 2], visible: true, opacity: 1 },
      { type: 'objectgroup', name: 'Source Spawn', objects: [{ id: 7, x: 16, y: 16 }] }] };
  const original = JSON.stringify(source, null, 2);
  const result = await evaluate(`(async () => {
    const root = await navigator.storage.getDirectory(); const folder = await root.getDirectoryHandle('map-authoring-qa', { create: true });
    async function write(relative, base64) {
      const parts = relative.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const handle = await current.getFileHandle(parts.at(-1), { create: true });
      const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
      const writable = await handle.createWritable(); await writable.write(bytes); await writable.close();
    }
    for (const file of ${JSON.stringify(files)}) await write(file.path, file.base64);
    window.showDirectoryPicker = async () => folder;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => { const response = await nativeFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) for (const item of JSON.parse(options.body).writes) await write(item.path, item.contentBase64);
      return response; };
    const wait = async needle => { for (let i = 0; i < 20 && !document.getElementById('status').textContent.includes(needle); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    document.getElementById('open').click(); await wait('Opened map-pilot');
    if (!document.getElementById('maps').options.length) return { error: document.getElementById('status').textContent, module: document.querySelector('script[type="module"]')?.src };
    document.getElementById('maps').value = 'orth-world'; document.getElementById('maps').dispatchEvent(new Event('change', { bubbles: true })); await wait('Opened orth-world');
    const file = new File([${JSON.stringify(original)}], 'source.tmj', { type: 'application/json' });
    const transfer = new DataTransfer(); transfer.items.add(file);
    const input = document.getElementById('import-file'); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true }));
    await wait('Found 2 source tile IDs');
    if (!document.querySelector('[data-source-tile="1"]')) return { error: document.getElementById('status').textContent, openedMap: document.getElementById('maps').value, importUi: document.getElementById('import-ids').textContent };
    document.querySelector('[data-source-tile="1"]').value = 'ground';
    document.querySelector('[data-source-tile="2"]').value = 'solid';
    document.getElementById('import-map').click(); await wait('Staged TILED');
    const staged = document.getElementById('status').textContent;
    document.getElementById('terrain-base').value = 'solid';
    window.prompt = () => 'terrain-test';
    document.getElementById('add-terrain').click();
    const rules = [...document.querySelectorAll('#terrain-rules option')].map(item => item.value);
    document.getElementById('terrain-brush').click();
    const canvas = document.getElementById('canvas'), bounds = canvas.getBoundingClientRect();
    const clickX = bounds.left + 80 * bounds.width / canvas.width, clickY = bounds.top + 88 * bounds.height / canvas.height;
    const pixel = () => [...canvas.getContext('2d').getImageData(80, 88, 1, 1).data];
    const beforePaint = pixel();
    const capture = canvas.setPointerCapture; canvas.setPointerCapture = () => {};
    canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: clickX, clientY: clickY, pointerId: 1, bubbles: true }));
    canvas.dispatchEvent(new PointerEvent('pointerup', { clientX: clickX, clientY: clickY, pointerId: 1, bubbles: true }));
    canvas.setPointerCapture = capture;
    const afterPaint = pixel();
    document.getElementById('undo').click(); const afterUndo = pixel();
    document.getElementById('redo').click(); const afterRedo = pixel();
    document.getElementById('save').click(); await wait('Saved');
    const final = document.getElementById('status').textContent;
    document.getElementById('maps').value = 'orth-world'; document.getElementById('maps').dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 350));
    const reopened = [...document.querySelectorAll('#terrain-rules option')].map(item => item.value);
    document.getElementById('roundtrip-map').click(); await wait('Exported edited TILED source');
    return { staged, rules, terrainPixels: { beforePaint, afterPaint, afterUndo, afterRedo }, final, reopened, roundtrip: document.getElementById('status').textContent };
  })()`);
  assert.match(result.staged, /original source downloaded/, JSON.stringify({ result, browserConsole, exceptions }));
  assert.match(result.final, /Saved/);
  assert.deepEqual(result.rules, ['terrain-test']);
  assert.notDeepEqual(result.terrainPixels.afterPaint, result.terrainPixels.beforePaint);
  assert.deepEqual(result.terrainPixels.afterUndo, result.terrainPixels.beforePaint);
  assert.deepEqual(result.terrainPixels.afterRedo, result.terrainPixels.afterPaint);
  assert.deepEqual(result.reopened, ['terrain-test']);
  assert.match(result.roundtrip, /Exported edited TILED source/);
  for (let i = 0; i < 100 && !fs.existsSync(path.join(downloads, 'orth-world.original.tmj')); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(fs.readFileSync(path.join(downloads, 'orth-world.original.tmj'), 'utf8'), original);
  const editedTmjPath = path.join(downloads, 'orth-world.edited.tmj');
  for (let i = 0; i < 100 && !fs.existsSync(editedTmjPath); i++) await new Promise(resolve => setTimeout(resolve, 100));
  const editedTmj = JSON.parse(fs.readFileSync(editedTmjPath, 'utf8'));
  assert.deepEqual(editedTmj.layers[0].data, [1, 1, 2, 1, 2, 2]);
  assert.deepEqual(editedTmj.layers[1], source.layers[1]);
  const require = createRequire(import.meta.url);
  const { validate } = require('../../packages/create-maverick/lib/project.cjs');
  validate(project);
  const saved = JSON.parse(fs.readFileSync(originalMapPath, 'utf8'));
  assert.deepEqual(saved.layers[0].data, ['ground', 'ground', 'solid', 'ground', 'solid', 'solid']);
  assert.equal(saved.terrainRules[0].id, 'terrain-test');
  const stamp = await evaluate(`(async () => {
    const wait = async needle => { for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes(needle); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    const scenes = document.getElementById('scenes'); scenes.value = 'orth-scene'; scenes.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 200));
    document.getElementById('stamp-object').value = 'marker';
    document.getElementById('stamp').click();
    const canvas = document.getElementById('canvas'), bounds = canvas.getBoundingClientRect();
    const point = { clientX: bounds.left + 112 * bounds.width / canvas.width, clientY: bounds.top + 56 * bounds.height / canvas.height, pointerId: 1, bubbles: true };
    const capture = canvas.setPointerCapture; canvas.setPointerCapture = () => {};
    canvas.dispatchEvent(new PointerEvent('pointerdown', point)); canvas.dispatchEvent(new PointerEvent('pointerup', point)); canvas.setPointerCapture = capture;
    const staged = document.getElementById('status').textContent, stampedFrame = canvas.toDataURL();
    document.getElementById('undo-stamp').click(); const undoneFrame = canvas.toDataURL();
    document.getElementById('redo-stamp').click(); const redoneFrame = canvas.toDataURL();
    document.getElementById('save-stamps').click(); await wait('Saved object stamps');
    const saved = document.getElementById('status').textContent;
    scenes.value = 'orth-scene'; scenes.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 250));
    return { staged, undoChanged: stampedFrame !== undoneFrame, redoRestored: stampedFrame === redoneFrame, saved, reopened: document.getElementById('stamp-scene').textContent };
  })()`);
  assert.match(stamp.staged, /Staged .* in orth-scene/, JSON.stringify(stamp));
  assert.equal(stamp.undoChanged, true, JSON.stringify(stamp));
  assert.equal(stamp.redoRestored, true, JSON.stringify(stamp));
  assert.match(stamp.saved, /Saved object stamps in orth-scene/, JSON.stringify(stamp));
  assert.match(stamp.reopened, /2 objects/, JSON.stringify(stamp));
  assert.equal(JSON.parse(fs.readFileSync(stampedScenePath, 'utf8')).elements.length, 2);
  await send('Page.navigate', { url: `${origin}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const play = await evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('map-authoring-qa');
    window.showDirectoryPicker = async () => folder;
    const wait = async text => { for (let i = 0; i < 100 && !document.getElementById('editor-status').textContent.includes(text); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    document.getElementById('btn-open-project').click(); await wait('Opened');
    document.getElementById('project-scenes').value = 'orth-scene'; document.getElementById('project-scenes').dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 350));
    document.getElementById('btn-play').click(); await wait('Playing saved scene');
    await new Promise(resolve => setTimeout(resolve, 350));
    const canvas = document.querySelector('#play-root canvas');
    const pixels = (()=>{const gl=canvas.getContext('webgl2'),data=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data})();
    let painted = 0;
    if (pixels) for (let i = 0; i < pixels.length; i += 4) if (pixels[i] !== 10 || pixels[i + 1] !== 16 || pixels[i + 2] !== 29) painted++;
    const result = { status: document.getElementById('editor-status').textContent, inspector: document.getElementById('play-inspector').textContent, painted };
    document.getElementById('btn-play').click(); await wait('Returned to Edit mode');
    return result;
  })()`);
  assert.match(play.status, /orth-scene/);
  assert.match(play.inspector, /Scene: orth-scene/);
  assert.match(play.inspector, /Map: orth-world 3×2/);
  assert.ok(play.painted > 0, JSON.stringify(play));
  await send('Page.navigate', { url: `${origin}/tools/editor/map-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const ldtkSource = { layerInstances: [
    { __identifier: 'Entities', __gridSize: 32, __cWid: 2, __cHei: 2, entityInstances: [{ __identifier: 'Player' }] },
    { __identifier: 'Collision', __gridSize: 32, __cWid: 2, __cHei: 2, intGridCsv: [0, 2, 0, 0] },
    { __identifier: 'Ground', __gridSize: 32, __cWid: 2, __cHei: 2, gridTiles: [{ px: [0, 0], t: 0 }, { px: [32, 0], t: 1 }] },
  ] };
  const ldtkOriginal = JSON.stringify(ldtkSource, null, 2);
  const ldtk = await evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('map-authoring-qa');
    window.showDirectoryPicker = async () => folder;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => { const response = await nativeFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) for (const item of JSON.parse(options.body).writes) {
        const parts = item.path.split('/'); let current = folder;
        for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
        const handle = await current.getFileHandle(parts.at(-1), { create: true });
        const writable = await handle.createWritable();
        await writable.write(Uint8Array.from(atob(item.contentBase64), char => char.charCodeAt(0))); await writable.close();
      }
      return response; };
    const wait = async text => { for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes(text); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    document.getElementById('open').click(); await wait('Opened map-pilot');
    document.getElementById('maps').value = 'orth-world'; document.getElementById('maps').dispatchEvent(new Event('change', { bubbles: true })); await wait('Opened orth-world');
    document.getElementById('import-format').value = 'ldtk'; document.getElementById('import-format').dispatchEvent(new Event('change', { bubbles: true }));
    const file = new File([${JSON.stringify(ldtkOriginal)}], 'level.json', { type: 'application/json' });
    const transfer = new DataTransfer(); transfer.items.add(file);
    const input = document.getElementById('import-file'); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true }));
    await wait('Found 2 source tile IDs');
    document.querySelector('[data-source-tile="1"]').value = 'ground';
    document.querySelector('[data-source-tile="2"]').value = 'solid';
    document.getElementById('import-map').click(); await wait('Staged LDTK');
    const staged = document.getElementById('status').textContent;
    document.getElementById('save').click(); await wait('Saved orth-world');
    const saved = document.getElementById('status').textContent;
    document.getElementById('roundtrip-map').click(); await wait('Exported edited LDTK source');
    return { staged, saved, roundtrip: document.getElementById('status').textContent,
      geometry: [document.getElementById('columns').value, document.getElementById('rows').value, document.getElementById('orientation').value],
      layers: [...document.querySelectorAll('#layers option')].map(item => item.value) };
  })()`);
  assert.match(ldtk.staged, /Staged LDTK/);
  assert.match(ldtk.saved, /Saved orth-world/);
  assert.match(ldtk.roundtrip, /Exported edited LDTK source/, JSON.stringify(ldtk));
  for (let i = 0; i < 100 && !fs.existsSync(path.join(downloads, 'orth-world.original.ldtk.json')); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(fs.readFileSync(path.join(downloads, 'orth-world.original.ldtk.json'), 'utf8'), ldtkOriginal);
  const editedLdtkPath = path.join(downloads, 'orth-world.edited.ldtk.json');
  for (let i = 0; i < 100 && !fs.existsSync(editedLdtkPath); i++) await new Promise(resolve => setTimeout(resolve, 100));
  const editedLdtk = JSON.parse(fs.readFileSync(editedLdtkPath, 'utf8'));
  assert.deepEqual(editedLdtk.layerInstances[0], ldtkSource.layerInstances[0]);
  const savedLdtk = JSON.parse(fs.readFileSync(originalMapPath, 'utf8'));
  assert.deepEqual(savedLdtk.layers.map(layer => layer.id), ['ground', 'collision']);
  assert.equal(savedLdtk.columns, 2);
  validate(project);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, result, stamp, play, ldtk, sourceBackup: path.join(downloads, 'orth-world.original.tmj'), exceptions }));
} finally {
  fs.writeFileSync(originalMapPath, originalMap);
  fs.writeFileSync(stampedScenePath, originalStampedScene);
  fs.writeFileSync(generatedPath, originalGenerated);
  for (const [target, bytes] of backups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
