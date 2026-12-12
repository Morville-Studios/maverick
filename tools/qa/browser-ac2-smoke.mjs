import assert from 'node:assert/strict';

const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'))
  ?? targets.find(item => item.type === 'page' && item.url.startsWith('http://localhost:'));
if (!target) throw new Error('Maverick editor browser tab not found.');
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
  if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.text);
  return result.result?.result?.value;
}
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'http://127.0.0.1:4198/editor/index.html' });
await new Promise(resolve => setTimeout(resolve, 1000));
const browser = await evaluate(`(async () => {
  const { renderWizardProject, writeWizardProject } = await import('./project-wizard-files.mjs');
  const manifest = await (await fetch('./new-project-template.json')).json();
  const root = await navigator.storage.getDirectory();
  const name = 'browser-ac2-' + Date.now();
  const folder = await root.getDirectoryHandle(name, { create: true });
  await writeWizardProject(folder, renderWizardProject(manifest, { projectName: name, projectId: name, width: 640, height: 360 }));
  window.showDirectoryPicker = async () => folder;
  document.getElementById('btn-open-project').click();
  for (let i = 0; i < 40 && !document.getElementById('project-scenes').value; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const selected = document.getElementById('project-scenes').value;
  const object = document.getElementById('managed-object').value;
  const seen = [];
  URL.createObjectURL = blob => { seen.push(blob); return 'blob:captured'; };
  HTMLAnchorElement.prototype.click = function() {};
  window.prompt = () => 'marker-copy';
  document.getElementById('btn-duplicate-object').click();
  for (let i = 0; i < 20 && seen.length < 1; i++) await new Promise(resolve => setTimeout(resolve, 100));
  if (!seen[0]) return { name, selected, object, status: document.getElementById('editor-status').textContent, error: 'Duplicate produced no bundle' };
  const duplicate = JSON.parse(await seen[0].text());
  window.prompt = () => 'src/content/objects/MarkerRenamed.ts';
  document.getElementById('btn-move-object').click();
  for (let i = 0; i < 20 && seen.length < 2; i++) await new Promise(resolve => setTimeout(resolve, 100));
  if (!seen[1]) return { name, selected, object, status: document.getElementById('editor-status').textContent, error: 'Rename produced no bundle' };
  const rename = JSON.parse(await seen[1].text());
  return { name, selected, object, status: document.getElementById('editor-status').textContent,
    duplicate: { id: duplicate.index.resources.find(item => item.kind === 'object' && item.id === 'marker-copy')?.id,
      sourcePrecondition: duplicate.expectedFiles['src/content/objects/Marker.ts'], target: duplicate.writes[0]?.path },
    rename: { id: rename.index.resources.find(item => item.kind === 'object' && item.id === 'marker')?.id,
      target: rename.writes[0]?.path, deletes: rename.deletes } };
})()`);
socket.close();
if (browser.error) throw new Error(JSON.stringify({ browser, errors }));
assert.equal(browser.selected, 'starter');
assert.equal(browser.object, 'marker');
assert.equal(browser.duplicate.id, 'marker-copy');
assert.match(browser.duplicate.sourcePrecondition, /^[a-f0-9]{64}$/);
assert.equal(browser.duplicate.target, 'src/content/objects/marker-copy.ts');
assert.equal(browser.rename.id, 'marker');
assert.equal(browser.rename.target, 'src/content/objects/MarkerRenamed.ts');
assert.deepEqual(browser.rename.deletes, ['src/content/objects/Marker.ts']);
assert.deepEqual(errors, []);
console.log(JSON.stringify({ browser, errors }, null, 2));
