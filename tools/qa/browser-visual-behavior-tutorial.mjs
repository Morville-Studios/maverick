import assert from 'node:assert/strict';
import fs from 'node:fs';

const url = 'http://127.0.0.1:4198/tutorial/18-visual-behavior.html';
const tab = await (await fetch(`http://127.0.0.1:9233/json/new?${url}`, { method: 'PUT' })).json();
if (!tab.webSocketDebuggerUrl) throw new Error('Edge debugger tab unavailable.');
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let nextId = 0;
const pending = new Map(), errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise((resolve, reject) => {
  const id = ++nextId, timeout = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 20000);
  pending.set(id, response => { clearTimeout(timeout); resolve(response); });
  socket.send(JSON.stringify({ id, method, params }));
}); }
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  return response.result?.result?.value;
}
await send('Runtime.enable');
await send('Page.enable');
await send('Page.navigate', { url });
let ready = false;
for (let i = 0; i < 60; i++) {
  await new Promise(resolve => setTimeout(resolve, 150));
  ready = await evaluate(`document.querySelectorAll('#visual-score-canvas canvas, #visual-tint-canvas canvas, #visual-move-canvas canvas, #visual-menu-canvas canvas').length === 4`);
  if (ready) break;
}
assert.equal(ready, true, 'All four tutorial games must mount.');
await evaluate(`document.getElementById('visual-score-add').click(); document.getElementById('visual-tint-change').click()`);
for (let i = 0; i < 30; i++) {
  await new Promise(resolve => setTimeout(resolve, 100));
  const done = await evaluate(`document.getElementById('visual-score-status').textContent === 'Score: 10' && document.getElementById('visual-tint-status').textContent === 'Color: orange'`);
  if (done) break;
}
const initialX = Number((await evaluate(`document.getElementById('visual-move-status').textContent`)).match(/Actor x: (\d+)/)?.[1]);
await evaluate(`document.getElementById('visual-move-focus').click(); document.querySelector('#visual-move-canvas canvas').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`);
await new Promise(resolve => setTimeout(resolve, 300));
await evaluate(`document.querySelector('#visual-move-canvas canvas').dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true }))`);
const movedX = Number((await evaluate(`document.getElementById('visual-move-status').textContent`)).match(/Actor x: (\d+)/)?.[1]);
await evaluate(`(() => { const canvas = document.querySelector('#visual-menu-canvas canvas'); const rect = canvas.getBoundingClientRect(); const point = { clientX: rect.left + rect.width * 0.2, clientY: rect.top + rect.height * 0.45, bubbles: true }; canvas.dispatchEvent(new MouseEvent('mousedown', point)); canvas.dispatchEvent(new MouseEvent('mouseup', point)); })()`);
await new Promise(resolve => setTimeout(resolve, 150));
const state = await evaluate(`({ score: document.getElementById('visual-score-status').textContent, tint: document.getElementById('visual-tint-status').textContent, menu: document.getElementById('visual-menu-status').textContent, canvases: document.querySelectorAll('#visual-score-canvas canvas, #visual-tint-canvas canvas, #visual-move-canvas canvas, #visual-menu-canvas canvas').length })`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) fs.writeFileSync('.artifacts/ac9-visual-behavior-tutorial.png', Buffer.from(shot.result.data, 'base64'));
socket.close();
assert.deepEqual(errors, []);
assert.deepEqual(state, { score: 'Score: 10', tint: 'Color: orange', menu: 'Level active. Return to title to try again.', canvases: 4 });
assert.ok(movedX > initialX, `The visual actor must move right (${initialX} → ${movedX}).`);
console.log(JSON.stringify({ state, initialX, movedX, errors }, null, 2));
