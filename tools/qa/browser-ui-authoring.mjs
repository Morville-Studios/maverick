import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(process.argv[2] ?? '');
if (!root.includes(`${path.sep}.artifacts${path.sep}`) || !fs.existsSync(path.join(root, 'maverick.project.json'))) {
  throw new Error('Pass a disposable managed game directory inside .artifacts.');
}
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');
const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://localhost:5173/'))
  ?? targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'));
if (!target) throw new Error('No Maverick browser tab is available.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description ?? result.result.exceptionDetails.text);
  return result.result?.result?.value;
}
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'http://localhost:5173/tools/editor/ui-studio.html' });
await new Promise(resolve => setTimeout(resolve, 1400));
const edited = await evaluate(`(async () => {
  const index = await (await fetch('/maverick.project.json')).json();
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle('ui-authoring-' + Date.now(), { create: true });
  async function write(relative, bytes) {
    const parts = relative.split('/'); let dir = folder;
    for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part, { create: true });
    const file = await dir.getFileHandle(parts.at(-1), { create: true });
    const writable = await file.createWritable(); await writable.write(bytes); await writable.close();
  }
  await write('maverick.project.json', JSON.stringify(index, null, 2) + '\\n');
  for (const item of index.resources) for (const relative of [item.data, item.script, item.asset].filter(Boolean)) {
    const response = await fetch('/' + relative); if (!response.ok) throw new Error(relative + ': HTTP ' + response.status);
    await write(relative, await response.arrayBuffer());
  }
  sessionStorage.setItem('ui-authoring-folder', folder.name);
  window.showDirectoryPicker = async () => folder;
  document.getElementById('open').click();
  for (let i = 0; i < 60 && document.getElementById('layouts').options.length < 2; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const layouts = document.getElementById('layouts'); layouts.value = 'title'; layouts.dispatchEvent(new Event('change'));
  for (let i = 0; i < 60 && document.getElementById('layout-id').value !== 'title'; i++) await new Promise(resolve => setTimeout(resolve, 100));
  document.getElementById('nodes').children[2].click();
  const x = document.getElementById('x'); x.value = '260'; x.dispatchEvent(new Event('change'));
  let blob;
  const create = URL.createObjectURL, click = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = value => { blob = value; return 'blob:smoke'; };
  HTMLAnchorElement.prototype.click = function() {};
  try { document.getElementById('save').click(); } finally { URL.createObjectURL = create; HTMLAnchorElement.prototype.click = click; }
  return { layout: document.getElementById('layout-id').value, dirty: document.title.startsWith('*'),
    x: document.getElementById('x').value, bundle: JSON.parse(await blob.text()), status: document.getElementById('status').textContent };
})()`);
assert.equal(edited.layout, 'title'); assert.equal(edited.x, '260'); assert.equal(edited.dirty, true);
assert.equal(edited.bundle.writes.length, 1);
applyOperation(root, edited.bundle);
assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'src/content/ui/title.ui.json'))).nodes.find(node => node.id === 'play').bounds.x, 260);
validate(root);

await send('Page.navigate', { url: 'http://localhost:5173/tools/editor/index.html' });
await new Promise(resolve => setTimeout(resolve, 1200));
const played = await evaluate(`(async () => {
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle(sessionStorage.getItem('ui-authoring-folder'));
  window.showDirectoryPicker = async () => folder;
  const { MyGame } = await import('/src/game/MyGame.ts');
  const games = [], ready = MyGame.prototype.onReady;
  MyGame.prototype.onReady = function() { games.push(this); return ready.call(this); };
  document.getElementById('btn-open-project').click();
  for (let i = 0; i < 60 && !document.getElementById('project-scenes').value; i++) await new Promise(resolve => setTimeout(resolve, 100));
  document.getElementById('btn-play').click();
  for (let i = 0; i < 60 && !games.at(-1)?.UI.has('title/play'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  const game = games.at(-1), x = game?.UI.get('title/play').bounds.x;
  const canvas = document.querySelectorAll('#play-root canvas').length;
  document.getElementById('btn-play').click(); await new Promise(resolve => setTimeout(resolve, 80));
  MyGame.prototype.onReady = ready;
  return { x, canvas, stopped: document.querySelectorAll('#play-root canvas').length,
    status: document.getElementById('editor-status').textContent };
})()`);
socket.close();
assert.equal(played.x, 260); assert.equal(played.canvas, 1); assert.equal(played.stopped, 0);
assert.deepEqual(errors, []);
console.log(JSON.stringify({ edited: { layout: edited.layout, x: edited.x, dirty: edited.dirty, status: edited.status }, played, errors }, null, 2));
