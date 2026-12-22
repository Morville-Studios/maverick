import { editorBrowser, editorBrowserFlags } from './editor-browser.mjs';
import { sceneEditorFiles } from './editor-files.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.resolve(repo, process.argv[2] ?? '');
if (!project.startsWith(path.join(repo, '.artifacts') + path.sep) || !fs.existsSync(path.join(project, 'maverick.project.json'))) throw new Error('Pass a generated project in .artifacts.');
const sourceScene = path.join(project, 'src/content/scenes/starter.scene.json');
const originalScene = fs.readFileSync(sourceScene);
const markerPath = path.join(project, 'src/content/objects/Marker.ts');
const originalMarker = fs.readFileSync(markerPath);
fs.writeFileSync(markerPath, originalMarker.toString('utf8')
  .replace("GameElement, type ElementFactory", "GameElement, CollisionBox, type ElementFactory")
  .replace('class Marker extends GameElement {', `class Marker extends GameElement {
  constructor(...args: ConstructorParameters<typeof GameElement>) {
    super(...args);
    this.Config.collisions!.addBox(new CollisionBox(this, { xOffset: 0, yOffset: 0, width: 30, height: 30, color: '#ef4444' }));
    this.Config.collisions!.Active = true;
  }`));
const stagedScene = JSON.parse(originalScene.toString('utf8'));
stagedScene.elements = [structuredClone(stagedScene.elements[0])];
stagedScene.elements[0].pos.x = 320;
stagedScene.elements[0].size.width = 36;
stagedScene.elements[0].size.height = 36;
delete stagedScene.elements[0].parent;
fs.writeFileSync(sourceScene, JSON.stringify(stagedScene, null, 2) + '\n');
const editorBackups = new Map();
for (const name of [...sceneEditorFiles, 'index.html', 'scene-hierarchy.mjs', 'ide-service.mjs']) {
  const target = path.join(project, 'tools/editor', name);
  editorBackups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  if (name === 'index.html') {
    const projectId = JSON.parse(fs.readFileSync(path.join(project, 'maverick.project.json'), 'utf8')).projectId;
    fs.writeFileSync(target, fs.readFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), 'utf8').replace('__MAVERICK_PROJECT_ID__', JSON.stringify(projectId)));
  } else fs.copyFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), target);
}
const files = [];
function collect(dir, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(path.join(dir, entry.name), relative);
    else if (entry.isFile()) files.push({ path: `src/content/${relative}`, base64: fs.readFileSync(path.join(dir, entry.name)).toString('base64') });
  }
}
collect(path.join(project, 'src/content'));
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(project, 'maverick.project.json')).toString('base64') });
const vite = await import(pathToFileURL(path.join(project, 'node_modules/vite/dist/node/index.js')).href);
const server = await vite.createServer({ root: project, configFile: path.join(project, 'vite.config.cjs'),
  cacheDir: path.join(repo, '.artifacts', `scene-vite-cache-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = spawn(editorBrowser, [...editorBrowserFlags, process.argv.includes('--compact') ? '--window-size=800,720' : '--window-size=1440,960', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `scene-gizmos-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let browserErrors = '';
browser.stderr.on('data', chunk => { browserErrors += chunk.toString(); });
let targets;
for (let attempt = 0; attempt < 100; attempt++) {
  try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; }
  catch { if (browser.exitCode !== null) break; await new Promise(resolve => setTimeout(resolve, 100)); }
}
if (!targets) throw new Error(`Browser did not start: ${browserErrors.slice(-800)}`);
const socket = new WebSocket(targets.find(item => item.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), exceptions = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  return response.result?.result?.value;
}
try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: `${origin}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const result = await evaluate(`(async () => {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle('scene-gizmos-qa', { create: true });
    const bytes = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));
    async function write(relative, data) {
      const parts = relative.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const file = await current.getFileHandle(parts.at(-1), { create: true });
      const writable = await file.createWritable(); await writable.write(bytes(data)); await writable.close();
    }
    for (const file of ${JSON.stringify(files)}) await write(file.path, file.base64);
    window.showDirectoryPicker = async () => folder;
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => {
      const response = await originalFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) {
        const bundle = JSON.parse(options.body);
        for (const item of bundle.writes) await write(item.path, item.contentBase64);
      }
      return response;
    };
    const wait = async text => { for (let i = 0; i < 200 && !document.getElementById('editor-status').textContent.includes(text); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    document.getElementById('btn-open-project').click(); await wait('Opened starter');
    const canvas = document.getElementById('stage'), rect = canvas.getBoundingClientRect();
    const x = Number(document.getElementById('ins-x').value), y = Number(document.getElementById('ins-y').value);
    const width = Number(document.getElementById('ins-w').value), height = Number(document.getElementById('ins-h').value);
    // MouseEvent rounds client coordinates. Use PointerEvent for fractional positions on scaled stages.
    const point = (px, py) => ({
      clientX: rect.left + canvas.clientLeft + px * (rect.width - 2 * canvas.clientLeft) / canvas.width,
      clientY: rect.top + canvas.clientTop + py * (rect.height - 2 * canvas.clientTop) / canvas.height,
      bubbles: true,
    });
    canvas.dispatchEvent(new PointerEvent('mousedown', point(x + width, y + height)));
    canvas.dispatchEvent(new PointerEvent('mousemove', point(x + width + 20, y + height + 10)));
    window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    const resized = { width: Number(document.getElementById('ins-w').value), height: Number(document.getElementById('ins-h').value) };
    document.getElementById('managed-object').value = 'marker';
    document.getElementById('add-managed-object').click();
    const originText = document.getElementById('prefab-origin').textContent;
    const state = document.getElementById('ins-state');
    state.value = JSON.stringify({ color: '#ff0000', health: 8 });
    state.dispatchEvent(new Event('change', { bubbles: true }));
    const authored = document.getElementById('ins-state').value;
    document.getElementById('btn-save-local').click(); await wait('Saved starter');
    document.getElementById('project-scenes').dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 300));
    const count = document.querySelectorAll('#hierarchy li').length;
    document.getElementById('btn-play').click(); await wait('Playing saved scene');
    await new Promise(resolve => setTimeout(resolve, 250));
    document.getElementById('play-collisions').click();
    await new Promise(resolve => setTimeout(resolve, 250));
    const playInspector = document.getElementById('play-inspector').textContent;
    const overlay = document.getElementById('play-collision-overlay');
    const overlayPixels = overlay?.getContext('2d')?.getImageData(0, 0, overlay.width, overlay.height).data;
    let redPixels = 0;
    if (overlayPixels) for (let i = 0; i < overlayPixels.length; i += 4) if (overlayPixels[i] > 180 && overlayPixels[i + 1] < 150 && overlayPixels[i + 2] < 150 && overlayPixels[i + 3] > 0) redPixels++;
    const overlayStatus = { present: Boolean(overlay), pointerEvents: overlay?.style.pointerEvents, width: overlay?.width, height: overlay?.height, redPixels };
    document.getElementById('btn-play').click(); await wait('Returned to Edit mode');
    return { resized, originText, authored, count, playInspector, overlayStatus, overlayAfterStop: Boolean(document.getElementById('play-collision-overlay')), status: document.getElementById('editor-status').textContent };
  })()`);
  assert.deepEqual(result.resized, { width: 56, height: 46 }, JSON.stringify(result));
  assert.match(result.originText, /Factory: marker/);
  assert.match(result.authored, /"health": 8/);
  assert.equal(result.count, 2);
  assert.match(result.playInspector, /state .*"health":8/);
  assert.match(result.playInspector, /Last draw: [\d.]+ ms/);
  assert.match(result.playInspector, /Input actions:/);
  assert.equal(result.overlayStatus.present, true);
  assert.equal(result.overlayStatus.pointerEvents, 'none');
  assert.ok(result.overlayStatus.redPixels > 0, JSON.stringify(result));
  assert.equal(result.overlayAfterStop, false);
  const saved = JSON.parse(fs.readFileSync(path.join(project, 'src/content/scenes/starter.scene.json'), 'utf8'));
  assert.equal(saved.elements[0].size.width, 56);
  assert.equal(saved.elements[0].size.height, 46);
  assert.equal(saved.elements[1].state.health, 8);
  assert.notEqual(saved.elements[0].state.health, 8);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, result, exceptions }));
} finally {
  fs.writeFileSync(sourceScene, originalScene);
  fs.writeFileSync(markerPath, originalMarker);
  for (const [target, bytes] of editorBackups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
