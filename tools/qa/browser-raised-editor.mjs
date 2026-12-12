import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(process.argv[2] ?? '');
if (!root.includes(`${path.sep}.artifacts${path.sep}`) || !fs.existsSync(path.join(root, 'maverick.project.json'))) {
  throw new Error('Pass a disposable raised-map game directory inside .artifacts.');
}
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');

const target = await (await fetch('http://127.0.0.1:9233/json/new?http://localhost:5173/tools/editor/map-studio.html', { method: 'PUT' })).json();
if (!target.webSocketDebuggerUrl) throw new Error('Could not create Maverick browser tab.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise((resolve, reject) => { const id = ++serial; const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 15000); pending.set(id, value => { clearTimeout(timeout); resolve(value); }); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description ?? result.result.exceptionDetails.text);
  return result.result?.result?.value;
}
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'http://localhost:5173/tools/editor/map-studio.html' });
await new Promise(resolve => setTimeout(resolve, 1300));
const mapResult = await evaluate(`(async () => {
  const index = await (await fetch('/maverick.project.json')).json();
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle('raised-editor-' + Date.now(), { create: true });
  async function write(relative, bytes) {
    const parts = relative.split('/'); let dir = folder;
    for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part, { create: true });
    const file = await dir.getFileHandle(parts.at(-1), { create: true });
    const writable = await file.createWritable(); await writable.write(bytes); await writable.close();
  }
  await write('maverick.project.json', JSON.stringify(index, null, 2) + '\\n');
  for (const item of index.resources) for (const relative of [item.data, item.script, item.asset].filter(Boolean)) {
    const response = await fetch('/' + relative);
    if (!response.ok) throw new Error(relative + ': HTTP ' + response.status);
    await write(relative, await response.arrayBuffer());
  }
  sessionStorage.setItem('raised-editor-folder', folder.name);
  window.showDirectoryPicker = async () => folder;
  document.getElementById('open').click();
  for (let i = 0; i < 60 && !document.getElementById('maps').options.length; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const select = document.getElementById('maps'); select.value = 'iso-world'; select.dispatchEvent(new Event('change'));
  for (let i = 0; i < 60 && document.getElementById('map-id').value !== 'iso-world'; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const step = document.getElementById('elevation-step'); step.value = '24'; step.dispatchEvent(new Event('change'));
  return { schema: index.schemaVersion, map: document.getElementById('map-id').value,
    step: step.value, dirty: document.title.startsWith('*'),
    faces: [document.getElementById('west-face').value, document.getElementById('east-face').value],
    status: document.getElementById('status').textContent, folder: folder.name };
})()`);
assert.equal(mapResult.schema, 5);
assert.equal(mapResult.map, 'iso-world');
assert.equal(mapResult.step, '24');
assert.equal(mapResult.dirty, true);
assert.deepEqual(mapResult.faces, ['iso-tiles/solid', 'iso-tiles/solid']);
const cellPoint = await evaluate(`(() => {
  document.getElementById('height-brush').click(); document.getElementById('elevation-height').value = '2';
  const canvas = document.getElementById('canvas'), rect = canvas.getBoundingClientRect();
  return { x: rect.left + 352 * rect.width / canvas.width, y: rect.top + 48 * rect.height / canvas.height };
})()`);
console.log('Brush target:', await evaluate(`(() => { const p=${JSON.stringify(cellPoint)}; const c=document.getElementById('canvas'); const r=c.getBoundingClientRect(); return {target:document.elementFromPoint(p.x,p.y)?.id,rect:{left:r.left,top:r.top,width:r.width,height:r.height},zoom:document.getElementById('zoom').value,brush:document.getElementById('elevation-height').value};})()`));
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cellPoint.x, y: cellPoint.y, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cellPoint.x, y: cellPoint.y, button: 'left', clickCount: 1 });
const coordinates = await evaluate(`(() => { const p=${JSON.stringify(cellPoint)}; document.getElementById('canvas').dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: p.x, clientY: p.y })); return document.getElementById('coordinates').textContent; })()`);
assert.match(coordinates, /Canvas \(352\.0, 48\.0\) · World \(352\.0, 48\.0\)/);
const mapBundle = await evaluate(`(async () => {
  let blob;
  const create = URL.createObjectURL, click = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = value => { blob = value; return 'blob:smoke'; };
  HTMLAnchorElement.prototype.click = function() {};
  try { document.getElementById('save').click(); } finally { URL.createObjectURL = create; HTMLAnchorElement.prototype.click = click; }
  return JSON.parse(await blob.text());
})()`);
const savedMap = JSON.parse(Buffer.from(mapBundle.writes[0].contentBase64, 'base64').toString('utf8'));
console.log('Brush save state:', JSON.stringify({ elevations: savedMap.elevationSteps, step: savedMap.elevationStepPixels, point: cellPoint, status: await evaluate('document.getElementById("status").textContent') }));
assert.equal(savedMap.elevationStepPixels, 24);
assert.equal(savedMap.elevationSteps[1], 2);
console.log('Raised map brush and bundle verified; applying checked operation.');
applyOperation(root, mapBundle);
validate(root);
console.log('Raised map bundle applied; reopening editor.');
const reopenedMap = await evaluate(`(async () => {
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle(sessionStorage.getItem('raised-editor-folder'));
  let dir = folder;
  for (const part of ['src', 'content', 'maps']) dir = await dir.getDirectoryHandle(part);
  const file = await dir.getFileHandle('iso-world.map.json');
  const bytes = await (await fetch('/src/content/maps/iso-world.map.json')).arrayBuffer();
  const writable = await file.createWritable(); await writable.write(bytes); await writable.close();
  window.showDirectoryPicker = async () => folder;
  window.confirm = () => true;
  document.getElementById('open').click();
  for (let i = 0; i < 60 && document.getElementById('maps').options.length < 2; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const maps = document.getElementById('maps'); maps.value = 'iso-world'; maps.dispatchEvent(new Event('change'));
  for (let i = 0; i < 60 && document.getElementById('map-id').value !== 'iso-world'; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const saved = JSON.parse(await (await file.getFile()).text());
  return { step: document.getElementById('elevation-step').value, height: saved.elevationSteps[1], status: document.getElementById('status').textContent };
})()`);
assert.equal(reopenedMap.step, '24');
assert.equal(reopenedMap.height, 2);
console.log('Raised map reopened with saved elevation step.');
const mapShot = await send('Page.captureScreenshot', { format: 'png' });
if (mapShot.result?.data) fs.writeFileSync('.artifacts/ac4-raised-map-studio.png', Buffer.from(mapShot.result.data, 'base64'));

await send('Page.navigate', { url: 'http://localhost:5173/tools/editor/index.html' });
await new Promise(resolve => setTimeout(resolve, 1300));
const sceneResult = await evaluate(`(async () => {
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle(sessionStorage.getItem('raised-editor-folder'));
  window.showDirectoryPicker = async () => folder;
  document.getElementById('btn-open-project').click();
  for (let i = 0; i < 60 && !document.getElementById('project-scenes').value; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const scenes = document.getElementById('project-scenes'); scenes.value = 'iso-scene'; scenes.dispatchEvent(new Event('change'));
  for (let i = 0; i < 60 && document.getElementById('project-scenes').value !== 'iso-scene'; i++) await new Promise(resolve => setTimeout(resolve, 100));
  await new Promise(resolve => setTimeout(resolve, 150));
  const placement = [document.getElementById('ins-col').value, document.getElementById('ins-row').value, document.getElementById('ins-turn').value];
  const projection = document.getElementById('ins-coordinates').textContent;
  document.getElementById('btn-play').click();
  for (let i = 0; i < 60 && !document.querySelector('#play-root canvas'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  const playing = document.querySelectorAll('#play-root canvas').length;
  document.getElementById('btn-play').click();
  await new Promise(resolve => setTimeout(resolve, 80));
  return { scene: scenes.value, placement, projection, map: document.getElementById('project-map').value,
    playing, stopped: document.querySelectorAll('#play-root canvas').length,
    status: document.getElementById('editor-status').textContent };
})()`);
await send('Page.navigate', { url: 'http://localhost:5173/tools/editor/object-studio.html' });
await new Promise(resolve => setTimeout(resolve, 1100));
const objectResult = await evaluate(`(async () => {
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle(sessionStorage.getItem('raised-editor-folder'));
  window.showDirectoryPicker = async () => folder;
  document.getElementById('open').click();
  for (let i = 0; i < 60 && !document.getElementById('objects').value; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const dataBefore = JSON.parse(document.getElementById('data-preview').textContent);
  document.getElementById('interaction').click();
  const canvas = document.getElementById('footprint'), rect = canvas.getBoundingClientRect();
  const x = rect.left + rect.width * (3.5 / 7), y = rect.top + rect.height * (4.5 / 7);
  canvas.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
  const dataAfter = JSON.parse(document.getElementById('data-preview').textContent);
  let blob;
  const create = URL.createObjectURL, click = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = value => { blob = value; return 'blob:smoke'; };
  HTMLAnchorElement.prototype.click = function() {};
  try { document.getElementById('save').click(); } finally { URL.createObjectURL = create; HTMLAnchorElement.prototype.click = click; }
  const bundle = JSON.parse(await blob.text());
  return { object: document.getElementById('objects').value, before: dataBefore.footprint.length,
    after: dataAfter.footprint.length, added: dataAfter.footprint.find(cell => cell.dx === 0 && cell.dy === 1),
    format: bundle.index.resources.find(item => item.kind === 'object' && item.id === 'marker').format,
    expected: Object.values(bundle.expectedFiles)[0], status: document.getElementById('status').textContent, bundle };
})()`);
applyOperation(root, objectResult.bundle);
validate(root);
const reopenedObject = await evaluate(`(async () => {
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle(sessionStorage.getItem('raised-editor-folder'));
  let dir = folder;
  for (const part of ['src', 'content', 'objects']) dir = await dir.getDirectoryHandle(part);
  const file = await dir.getFileHandle('marker.object.json');
  const bytes = await (await fetch('/src/content/objects/marker.object.json')).arrayBuffer();
  const writable = await file.createWritable(); await writable.write(bytes); await writable.close();
  window.showDirectoryPicker = async () => folder;
  window.confirm = () => true;
  document.getElementById('open').click();
  for (let i = 0; i < 60 && !document.getElementById('objects').value; i++) await new Promise(resolve => setTimeout(resolve, 100));
  return JSON.parse(document.getElementById('data-preview').textContent).footprint;
})()`);
socket.close();
assert.equal(sceneResult.scene, 'iso-scene');
assert.deepEqual(sceneResult.placement, ['1', '0', '1']);
assert.match(sceneResult.projection, /World anchor \(352\.0, 24\.0\) · Canvas screen/);
assert.equal(sceneResult.map, 'iso-world');
assert.equal(sceneResult.playing, 1);
assert.equal(sceneResult.stopped, 0);
assert.equal(objectResult.object, 'marker');
assert.equal(objectResult.after, objectResult.before + 1);
assert.deepEqual(objectResult.added, { dx: 0, dy: 1, solid: false, interaction: true });
assert.equal(objectResult.format, 'maverick-object-v1');
assert.match(objectResult.expected, /^[a-f0-9]{64}$/);
assert.deepEqual(reopenedObject.find(cell => cell.dx === 0 && cell.dy === 1), { dx: 0, dy: 1, solid: false, interaction: true });
delete objectResult.bundle;
assert.deepEqual(errors, []);
console.log(JSON.stringify({ mapResult, coordinates, savedMap: { step: savedMap.elevationStepPixels, height: savedMap.elevationSteps[1] }, reopenedMap, sceneResult, objectResult, reopenedObject, errors }, null, 2));
