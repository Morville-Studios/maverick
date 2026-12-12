import assert from 'node:assert/strict';

const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'));
if (!target) throw new Error('Maverick Code Studio browser tab not found.');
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
await send('Page.navigate', { url: 'http://127.0.0.1:4198/editor/code-studio.html' });
await new Promise(resolve => setTimeout(resolve, 700));
const result = await evaluate(`(async () => {
  const { renderWizardProject, writeWizardProject } = await import('./project-wizard-files.mjs');
  const manifest = await (await fetch('./new-project-template.json')).json();
  const storage = await navigator.storage.getDirectory();
  const id = 'code-smoke-' + Date.now();
  const folder = await storage.getDirectoryHandle(id, { create: true });
  await writeWizardProject(folder, renderWizardProject(manifest, { projectName: id, projectId: id, width: 640, height: 360 }));
  window.showDirectoryPicker = async () => folder;
  document.getElementById('open').click();
  for (let i = 0; i < 50 && !document.querySelector('#files option'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  const files = Array.from(document.querySelectorAll('#files option'), option => option.value);
  const select = document.getElementById('files'); select.value = 'src/game/MyGame.ts'; select.dispatchEvent(new Event('change'));
  for (let i = 0; i < 30 && !document.getElementById('source').value; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const editor = document.getElementById('source');
  editor.value += '\\n// Code Studio browser check\\n'; editor.dispatchEvent(new Event('input'));
  const captured = [];
  URL.createObjectURL = blob => { captured.push(blob); return 'blob:captured'; };
  HTMLAnchorElement.prototype.click = function() {};
  document.getElementById('export').click();
  for (let i = 0; i < 20 && !captured.length; i++) await new Promise(resolve => setTimeout(resolve, 50));
  const bundle = captured.length ? JSON.parse(await captured[0].text()) : null;
  window.prompt = () => 'scoring';
  document.getElementById('new-system').click();
  for (let i = 0; i < 20 && captured.length < 2; i++) await new Promise(resolve => setTimeout(resolve, 50));
  const system = captured[1] ? JSON.parse(await captured[1].text()) : null;
  const artifacts = await folder.getDirectoryHandle('.artifacts', { create: true });
  const diagnostics = await artifacts.getFileHandle('diagnostics.json', { create: true });
  const writable = await diagnostics.createWritable();
  await writable.write(JSON.stringify({ schemaVersion: 1, projectId: id, checkedAt: new Date().toISOString(),
    entries: [{ stage: 'typecheck', resourceId: 'object:marker', path: 'src/content/objects/Marker.ts', line: 3, column: 4, message: 'Example diagnostic' }] }));
  await writable.close();
  document.getElementById('diagnostics').click();
  for (let i = 0; i < 20 && !document.querySelector('#diagnostic-list li'); i++) await new Promise(resolve => setTimeout(resolve, 50));
  return { files, path: document.getElementById('path').textContent, status: document.getElementById('status').textContent,
    operation: bundle && { schemaVersion: bundle.schemaVersion, codePaths: bundle.codePaths, writes: bundle.writes.map(item => item.path),
      expected: bundle.expectedFiles['src/game/MyGame.ts'], source: atob(bundle.writes[0].contentBase64).includes('Code Studio browser check') },
    system: system && { path: system.writes[0].path, expected: system.expectedFiles['src/content/systems/scoring.ts'], source: atob(system.writes[0].contentBase64).includes('updateScoring') },
    diagnostic: document.querySelector('#diagnostic-list li')?.textContent };
})()`);
socket.close();
assert.ok(result.files.includes('src/game/MyGame.ts'));
assert.ok(result.files.includes('src/main.ts'));
assert.ok(result.files.includes('src/content/objects/Marker.ts'));
assert.equal(result.files.some(value => value.startsWith('src/generated/')), false);
assert.equal(result.path, 'src/game/MyGame.ts');
assert.equal(result.operation?.schemaVersion, 2);
assert.equal(result.operation?.codePaths, true);
assert.deepEqual(result.operation?.writes, ['src/game/MyGame.ts']);
assert.match(result.operation?.expected ?? '', /^[a-f0-9]{64}$/);
assert.equal(result.operation?.source, true);
assert.deepEqual(result.system, { path: 'src/content/systems/scoring.ts', expected: null, source: true });
assert.match(result.diagnostic ?? '', /object:marker.*src\/content\/objects\/Marker\.ts:3:4.*Example diagnostic/);
assert.deepEqual(errors, []);
console.log(JSON.stringify({ result, errors }, null, 2));
