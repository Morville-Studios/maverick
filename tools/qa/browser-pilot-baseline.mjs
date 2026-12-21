import assert from 'node:assert/strict';
import fs from 'node:fs';

const pilot = process.argv[2];
const variant = process.argv[3] ? `-${process.argv[3]}` : '';
const stageNumber = pilot === 'circus' ? Number(process.argv[4] ?? 1) : 1;
if (!['circus', 'kungfu'].includes(pilot)) throw new Error('Pass circus or kungfu.');
if (!/^(?:|-[a-z0-9-]+)$/.test(variant)) throw new Error('Variant must be a safe filename suffix.');
if (!Number.isInteger(stageNumber) || stageNumber < 1 || stageNumber > 5) throw new Error('Circus stage must be 1 through 5.');
const target = await (await fetch('http://127.0.0.1:9233/json/new?http://127.0.0.1:4198/nested/game/', { method: 'PUT' })).json();
if (!target.webSocketDebuggerUrl) throw new Error('Could not create an Edge tab.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise((resolve, reject) => { const id = ++serial; const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 20000); pending.set(id, value => { clearTimeout(timeout); resolve(value); }); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  return response.result?.result?.value;
}
async function snapshot(name) {
  const state = await evaluate(`(() => {
    const canvas = document.querySelector('#game-root canvas'), status = document.getElementById('status')?.textContent;
    if (!canvas) return { status, canvas: false };
    const bytes = (()=>{const gl=canvas.getContext('webgl2'),data=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);return data})();
    let hash = 2166136261, nonblack = 0;
    for (let i = 0; i < bytes.length; i += 4) {
      hash = Math.imul(hash ^ bytes[i], 16777619);
      hash = Math.imul(hash ^ bytes[i + 1], 16777619);
      hash = Math.imul(hash ^ bytes[i + 2], 16777619);
      if (bytes[i] > 25 || bytes[i + 1] > 25 || bytes[i + 2] > 25) nonblack++;
    }
    return { status, canvas: true, width: canvas.width, height: canvas.height, hash: hash >>> 0, nonblack,
      module: document.querySelector('script[type="module"]')?.getAttribute('src') };
  })()`);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot.result?.data) fs.writeFileSync(`.artifacts/ac6-${pilot}${variant}-${name}.png`, Buffer.from(shot.result.data, 'base64'));
  return state;
}
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url: 'http://127.0.0.1:4198/nested/game/' });
let title;
for (let i = 0; i < 60; i++) {
  await new Promise(resolve => setTimeout(resolve, 150));
  title = await evaluate(`({ canvas: !!document.querySelector('#game-root canvas'), status: document.getElementById('status')?.textContent })`);
  if (title.canvas && /ready/i.test(title.status)) break;
}
const before = await snapshot('title');
console.log(JSON.stringify({ phase: 'title', pilot, variant, before, errors }));
assert.equal(before.canvas, true);
assert.ok(before.nonblack > 1000);
assert.ok(before.module?.startsWith('./assets/'));
const key = pilot === 'circus' ? ' ' : 'Enter';
const code = pilot === 'circus' ? 'Space' : 'Enter';
await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: pilot === 'circus' ? 32 : 13 });
await new Promise(resolve => setTimeout(resolve, 80));
await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: pilot === 'circus' ? 32 : 13 });
await new Promise(resolve => setTimeout(resolve, 950));
const after = await snapshot('play');
for (let i = 1; i < stageNumber; i++) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  await new Promise(resolve => setTimeout(resolve, 40));
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  await new Promise(resolve => setTimeout(resolve, 80));
}
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
await new Promise(resolve => setTimeout(resolve, 80));
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
await new Promise(resolve => setTimeout(resolve, 750));
const interaction = await snapshot(pilot === 'circus' ? `stage-${stageNumber}` : 'paused');
socket.close();
assert.equal(after.canvas, true);
assert.ok(after.nonblack > 1000);
assert.notEqual(after.hash, before.hash, 'Title did not transition after start input.');
assert.equal(interaction.canvas, true);
assert.ok(interaction.nonblack > 1000);
if (pilot === 'kungfu') assert.match(interaction.status, /PAUSED/);
else {
  assert.match(interaction.status, new RegExp(`^Stage ${stageNumber}:`));
  assert.notEqual(interaction.hash, after.hash, `Selecting Stage ${stageNumber} did not change the rendered scene.`);
}
assert.deepEqual(errors, []);
console.log(JSON.stringify({ pilot, variant: variant || 'baseline', stageNumber, before, after, interaction, errors }, null, 2));
