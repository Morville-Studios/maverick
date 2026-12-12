import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'));
if (!target) throw new Error('Wizard browser tab not found.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.text);
  return result.result?.result?.value;
}
async function screenshot(file) {
  const result = await send('Page.captureScreenshot', { format: 'png' });
  if (result.result?.data) fs.writeFileSync(path.join(repo, '.artifacts', file), Buffer.from(result.result.data, 'base64'));
}
await send('Runtime.enable');
await send('Page.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:4198/editor/new-project.html' });
await new Promise(resolve => setTimeout(resolve, 800));
await evaluate(`(() => { window.__nativePickerAvailable = typeof window.showDirectoryPicker === 'function'; window.showDirectoryPicker = undefined; document.getElementById('create').click(); return true; })()`);
await new Promise(resolve => setTimeout(resolve, 350));
const fallback = await evaluate(`document.getElementById('status').textContent`);
if (!fallback.includes('create-maverick')) throw new Error(`Missing CLI fallback when browser folder access is unavailable: ${fallback}`);
await evaluate(`(() => { window.showDirectoryPicker = async () => { throw new DOMException('Permission denied', 'NotAllowedError'); }; document.getElementById('create').click(); return true; })()`);
await new Promise(resolve => setTimeout(resolve, 350));
const denied = await evaluate(`document.getElementById('status').textContent`);
if (!denied.includes('create-maverick')) throw new Error(`Missing CLI fallback after folder permission denial: ${denied}`);
const picker = await evaluate(`(async () => {
  const nativePickerAvailable = window.__nativePickerAvailable;
  const name = 'browser-game-' + Date.now();
  const root = await navigator.storage.getDirectory();
  window.__wizardTestFolder = await root.getDirectoryHandle(name, { create: true });
  window.showDirectoryPicker = async () => window.__wizardTestFolder;
  document.getElementById('project-name').value = name;
  document.getElementById('project-id').value = name;
  document.getElementById('create').click();
  return { title: document.title, folder: name, nativePickerAvailable, hasCreate: Boolean(document.getElementById('create')) };
})()`);
await new Promise(resolve => setTimeout(resolve, 1800));
const wizard = await evaluate(`(async () => {
  const folder = window.__wizardTestFolder;
  let fileCount = 0; for await (const _ of folder.entries()) fileCount++;
  return { status: document.getElementById('status').textContent, nextVisible: !document.getElementById('next').hidden,
    fileCount, project: JSON.parse(await (await folder.getFileHandle('maverick.project.json')).getFile().then(file => file.text())),
    manifest: Boolean(await (await (await folder.getDirectoryHandle('tools')).getDirectoryHandle('editor')).getFileHandle('new-project-template.json')) };
})()`);
await screenshot('ac1-wizard.png');
if (!picker.nativePickerAvailable || !wizard.nextVisible || !wizard.project.projectId.startsWith('browser-game-') || wizard.fileCount < 4 || !wizard.manifest) throw new Error(`Wizard browser create failed: ${JSON.stringify({ picker, wizard })}`);
await send('Page.navigate', { url: 'http://127.0.0.1:4198/nested/game/' });
await new Promise(resolve => setTimeout(resolve, 1800));
const game = await evaluate(`(() => ({ title: document.title, canvas: Boolean(document.querySelector('canvas')),
  width: document.querySelector('canvas')?.width, height: document.querySelector('canvas')?.height,
  script: document.querySelector('script[type="module"]')?.getAttribute('src'),
  resources: performance.getEntriesByType('resource').map(item => item.name).filter(name => name.includes('/assets/')) }))()`);
await screenshot('ac1-game.png');
socket.close();
if (!game.canvas || game.width !== 800 || game.height !== 450 || !game.script?.startsWith('./assets/') || !game.resources.some(name => name.includes('/nested/game/assets/')) || errors.length) throw new Error(`Built browser game failed: ${JSON.stringify({ game, errors })}`);
console.log(JSON.stringify({ fallback, denied, picker, wizard, game, errors }, null, 2));
