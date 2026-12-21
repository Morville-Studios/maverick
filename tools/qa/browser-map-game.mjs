import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const target = await (await fetch('http://127.0.0.1:9233/json/new?http://127.0.0.1:4198/nested/game/', { method: 'PUT' })).json();
if (!target.webSocketDebuggerUrl) throw new Error('Maverick map pilot browser tab not found.');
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
await send('Page.navigate', { url: 'http://127.0.0.1:4198/nested/game/' });
await new Promise(resolve => setTimeout(resolve, 1600));
const result = await evaluate(`(() => {
  const canvas = document.querySelector('canvas');
  const pixels = (()=>{const gl=canvas.getContext('webgl2'),data=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data})();
  let red = 0, cyan = 0, magenta = 0;
  if (pixels) for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] > 200 && pixels[i + 1] < 50 && pixels[i + 2] < 50) red++;
    if (pixels[i] < 50 && pixels[i + 1] > 150 && pixels[i + 2] > 200) cyan++;
    if (pixels[i] > 200 && pixels[i + 1] < 50 && pixels[i + 2] > 200) magenta++;
  }
  return { width: canvas?.width, height: canvas?.height, red, cyan, magenta,
    center: (()=>{const gl=canvas.getContext('webgl2'),data=new Uint8Array(4);gl.readPixels(320,canvas.height-73,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data);return data})(),
    script: document.querySelector('script[type="module"]')?.getAttribute('src'),
    assets: performance.getEntriesByType('resource').map(item => item.name).filter(name => name.includes('/nested/game/assets/')) };
})()`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) fs.writeFileSync(path.join(repo, '.artifacts/ac4-map-game.png'), Buffer.from(shot.result.data, 'base64'));
socket.close();
assert.equal(result.width, 640);
assert.equal(result.height, 360);
assert.ok(result.red > 0, 'Ground tiles did not render');
assert.ok(result.cyan > 0, 'Solid upper layer did not render');
assert.ok(result.magenta > 0, 'Indexed scene object did not render');
assert.ok(result.script?.startsWith('./assets/'));
assert.ok(result.assets.some(name => name.endsWith('.js')));
assert.deepEqual(errors, []);
console.log(JSON.stringify({ result, errors, screenshot: '.artifacts/ac4-map-game.png' }, null, 2));
