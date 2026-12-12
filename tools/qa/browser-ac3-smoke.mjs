import assert from 'node:assert/strict';

const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'));
if (!target) throw new Error('Maverick Sprite Studio browser tab not found.');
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
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'http://127.0.0.1:4198/editor/sprite-studio.html' });
await new Promise(resolve => setTimeout(resolve, 900));
const preview = await evaluate(`(async () => {
  const { renderWizardProject, writeWizardProject } = await import('./project-wizard-files.mjs');
  const manifest = await (await fetch('./new-project-template.json')).json();
  const root = await navigator.storage.getDirectory();
  const name = 'browser-ac3-' + Date.now();
  const folder = await root.getDirectoryHandle(name, { create: true });
  await writeWizardProject(folder, renderWizardProject(manifest, { projectName: name, projectId: name, width: 640, height: 360 }));
  const content = await (await folder.getDirectoryHandle('src')).getDirectoryHandle('content');
  const sprites = await content.getDirectoryHandle('spritesheets');
  const animations = await content.getDirectoryHandle('animations');
  const png = document.createElement('canvas'); png.width = 96; png.height = 64;
  const painter = png.getContext('2d'); painter.fillStyle = '#22c55e'; painter.fillRect(0, 0, 32, 64);
  painter.fillStyle = '#ef4444'; painter.fillRect(32, 0, 48, 64);
  const blob = await new Promise(resolve => png.toBlob(resolve, 'image/png'));
  const asset = await sprites.getFileHandle('marker.png'); let writer = await asset.createWritable(); await writer.write(blob); await writer.close();
  const sheet = { schemaVersion: 1, id: 'marker', image: { width: 96, height: 64 }, renderScale: 2,
    frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 64 }, pivot: { x: 12, y: 50 }, regions: [
        { id: 'hurt', role: 'hurt', x: 4, y: 6, width: 20, height: 44 }] },
      { id: 'attack', rect: { x: 32, y: 0, width: 48, height: 64 }, pivot: { x: 12, y: 50 }, regions: [
        { id: 'body', role: 'body', x: 8, y: 10, width: 12, height: 40 },
        { id: 'hit', role: 'hit', x: 28, y: 12, width: 20, height: 12 }] },
    ] };
  await sprites.removeEntry('marker.json');
  writer = await (await sprites.getFileHandle('marker.frames.json', { create: true })).createWritable(); await writer.write(JSON.stringify(sheet)); await writer.close();
  const clip = { schemaVersion: 1, id: 'marker-combo', sheet: 'marker', frames: ['idle', 'attack'], fps: 20, loop: false };
  writer = await (await animations.getFileHandle('marker-combo.json', { create: true })).createWritable(); await writer.write(JSON.stringify(clip)); await writer.close();
  const indexHandle = await folder.getFileHandle('maverick.project.json');
  const index = JSON.parse(await (await indexHandle.getFile()).text());
  const item = index.resources.find(item => item.kind === 'spritesheet' && item.id === 'marker');
  item.data = 'src/content/spritesheets/marker.frames.json'; item.format = 'maverick-frames-v1';
  index.resources.push({ kind: 'animation', id: 'marker-combo', data: 'src/content/animations/marker-combo.json', format: 'maverick-clip-v1' });
  writer = await indexHandle.createWritable(); await writer.write(JSON.stringify(index)); await writer.close();
  window.showDirectoryPicker = async () => folder;
  document.getElementById('open').click();
  for (let i = 0; i < 40 && ![...document.getElementById('sheets').options].some(option => option.value === 'marker'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  document.getElementById('sheets').value = 'marker'; document.getElementById('sheets').dispatchEvent(new Event('change'));
  for (let i = 0; i < 40 && !document.getElementById('frame-title').textContent.includes('idle'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  const previewCanvas = document.getElementById('runtime-preview');
  const context = previewCanvas.getContext('2d'), boxes = [];
  const original = context.strokeRect.bind(context);
  context.strokeRect = (...args) => { boxes.push(args); original(...args); };
  document.getElementById('preview-flip-x').checked = true;
  document.getElementById('preview-flip-x').dispatchEvent(new Event('input'));
  document.getElementById('preview-scale').value = '1.5';
  document.getElementById('preview-scale').dispatchEvent(new Event('input'));
  boxes.length = 0;
  document.getElementById('step').click();
  const stepFrame = document.getElementById('frame-title').textContent;
  const hit = sheet.frames[1].regions[1];
  const expected = window.__maverickFrameRuntime.frameRegionToWorld(
    { Config: { name: 'preview', flipX: true, flipY: false, spriteScale: 1.5 }, getWorldPosition: () => ({ x: 256, y: 160 }) },
    sheet, sheet.frames[1], hit);
  document.getElementById('step').click();
  document.getElementById('play').click();
  await new Promise(resolve => setTimeout(resolve, 125));
  const clipFrame = document.getElementById('frame-title').textContent;
  document.getElementById('play').click();
  const pixels = context.getImageData(0, 0, previewCanvas.width, previewCanvas.height).data;
  let alphaPixels = 0; for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) alphaPixels++;
  document.getElementById('preview-scale').value = '0';
  document.getElementById('preview-scale').dispatchEvent(new Event('input'));
  const invalidScale = document.getElementById('runtime-preview-info').textContent;
  document.getElementById('preview-scale').value = '1.5';
  const runtime = window.__maverickFrameRuntime; window.__maverickFrameRuntime = null;
  document.getElementById('preview-scale').dispatchEvent(new Event('input'));
  const missingRuntime = document.getElementById('runtime-preview-info').textContent;
  window.__maverickFrameRuntime = runtime;
  document.getElementById('preview-scale').dispatchEvent(new Event('input'));
  return { name, stepFrame, clipFrame, boxes, expected: [expected.x, expected.y, expected.width, expected.height],
    info: document.getElementById('runtime-preview-info').textContent, invalidScale, missingRuntime,
    alphaPixels,
    status: document.getElementById('status').textContent };
})()`);
socket.close();
assert.match(preview.stepFrame, /attack/);
assert.match(preview.clipFrame, /attack/);
assert.ok(preview.boxes.some(box => JSON.stringify(box) === JSON.stringify(preview.expected)), 'Preview overlay differs from runtime frame transform');
assert.match(preview.info, /total scale 3/);
assert.match(preview.invalidScale, /greater than zero/);
assert.match(preview.missingRuntime, /unavailable/);
assert.ok(preview.alphaPixels > 0);
assert.deepEqual(errors, []);
console.log(JSON.stringify({ preview, errors }, null, 2));
