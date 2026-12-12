import assert from 'node:assert/strict';

const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'));
if (!target) throw new Error('Edge smoke tab not found.');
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
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'http://localhost:5173/tools/editor/sprite-studio.html' });
await new Promise(resolve => setTimeout(resolve, 1000));
const result = await send('Runtime.evaluate', { expression: `(() => ({ title: document.title, runtime: typeof window.__maverickFrameRuntime?.frameRegionToWorld,
  preview: Boolean(document.getElementById('runtime-preview')),
  status: document.getElementById('status')?.textContent,
  resources: performance.getEntriesByType('resource').map(item => item.name).filter(name => name.includes('/tools/editor/')) }))()`, returnByValue: true });
socket.close();
if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description ?? result.result.exceptionDetails.text);
const page = result.result?.result?.value;
assert.equal(page.runtime, 'function');
assert.equal(page.preview, true);
assert.match(page.status, /Hosted editor/);
assert.deepEqual(errors, []);
console.log(JSON.stringify({ page, errors }, null, 2));
