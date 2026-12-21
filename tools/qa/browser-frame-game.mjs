import assert from 'node:assert/strict';

const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'));
if (!target) throw new Error('Maverick frame pilot browser tab not found.');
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
for (let i = 0; i < 50; i++) {
  const found = await evaluate(`Boolean(window.__maverickFramePilot?.states?.some(state => state.frame === 'fighter/attack'))`);
  if (found) break;
  await new Promise(resolve => setTimeout(resolve, 100));
}
const result = await evaluate(`(() => {
  const canvas = document.querySelector('canvas');
  const pixels = (()=>{const gl=canvas.getContext('webgl2'),data=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data})();
  let colored = 0, redPixels = 0, cyanPixels = 0;
  if (pixels) for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] !== 15 || pixels[i + 1] !== 23 || pixels[i + 2] !== 42) colored++;
    if (pixels[i] > 200 && pixels[i + 1] < 50 && pixels[i + 2] < 50) redPixels++;
    if (pixels[i] < 50 && pixels[i + 1] > 150 && pixels[i + 2] > 200) cyanPixels++;
  }
  return { width: canvas?.width, height: canvas?.height, colored, redPixels, cyanPixels,
    states: window.__maverickFramePilot?.states ?? [],
    assetRequests: performance.getEntriesByType('resource').map(item => item.name).filter(name => name.includes('/nested/game/assets/')) };
})()`);
socket.close();
assert.equal(result.width, 640);
assert.equal(result.height, 360);
assert.ok(result.colored > 0, 'Built game drew no non-background pixels');
assert.ok(result.redPixels > 0 && result.cyanPixels > 0, 'Both authored PNG frames were not visible');
assert.ok(result.assetRequests.some(name => name.endsWith('.js')), 'Built game JavaScript was not requested');
const idle = result.states.find(state => state.frame === 'fighter/idle' && state.contact === false);
const attack = result.states.find(state => state.frame === 'fighter/attack' && state.contact === true);
assert.ok(idle, 'Idle frame did not produce no-contact state');
assert.ok(attack, 'Attack frame did not produce hit/hurt contact');
assert.deepEqual(attack.hit, [92, 66, 60, 36]);
assert.deepEqual(attack.hurt, [104, 92, 40, 88]);
assert.deepEqual(errors, []);
console.log(JSON.stringify({ result, errors }, null, 2));
