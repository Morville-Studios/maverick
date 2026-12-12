import assert from 'node:assert/strict';

const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://localhost:5173/'));
if (!target) throw new Error('Hosted Maverick menu editor browser tab not found.');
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
await send('Page.navigate', { url: 'http://localhost:5173/tools/editor/index.html' });
await new Promise(resolve => setTimeout(resolve, 1200));
const result = await evaluate(`(async () => {
  const index = await (await fetch('/maverick.project.json')).json();
  const storage = await navigator.storage.getDirectory();
  const folder = await storage.getDirectoryHandle('hosted-menu-' + Date.now(), { create: true });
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
  window.showDirectoryPicker = async () => folder;
  const { MyGame } = await import('/src/game/MyGame.ts');
  const played = [];
  const ready = MyGame.prototype.onReady;
  MyGame.prototype.onReady = function() { played.push(this); return ready.call(this); };
  const listeners = new Set();
  const add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function(type, listener, options) { listeners.add({ target: this, type, listener }); return add.call(this, type, listener, options); };
  EventTarget.prototype.removeEventListener = function(type, listener, options) { for (const entry of listeners) if (entry.target === this && entry.type === type && entry.listener === listener) listeners.delete(entry); return remove.call(this, type, listener, options); };
  document.getElementById('btn-open-project').click();
  for (let i = 0; i < 50 && !document.getElementById('project-scenes').value; i++) await new Promise(resolve => setTimeout(resolve, 100));
  const selected = document.getElementById('project-scenes').value;
  const cycles = [];
  for (let n = 0; n < 5; n++) {
    document.getElementById('btn-play').click();
    for (let i = 0; i < 50 && !document.querySelector('#play-root canvas'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    await new Promise(resolve => setTimeout(resolve, 80));
    const game = played.at(-1);
    const timer = game?.Timers.every(30, () => {});
    const audio = game?.Sounds.audioCtx;
    const sourceCount = Object.keys(game?.Sprites.sources ?? {}).length;
    const mounted = Boolean(game?.UI.has('title/play'));
    const canvasCount = document.querySelectorAll('#play-root canvas').length;
    document.getElementById('btn-play').click();
    await new Promise(resolve => setTimeout(resolve, 80));
    cycles.push({ mounted, canvasCount, afterCanvas: document.querySelectorAll('#play-root canvas').length,
      afterUi: game?.UI.has('title/play'), listenerCount: [...listeners].filter(entry => entry.target === window || entry.target === document || entry.target?.nodeName === 'CANVAS').length,
      timerCleared: timer === undefined ? false : !game.Timers.cancel(timer), audioReleased: game?.Sounds.audioCtx === null,
      audioClosed: audio ? audio.state === 'closed' : true, sourceCount, afterSources: Object.keys(game?.Sprites.sources ?? {}).length,
      remaining: [...listeners].map(entry => ({ target: entry.target === window ? 'window' : entry.target === document ? 'document' : entry.target?.nodeName ?? 'other', type: entry.type })),
      button: document.getElementById('btn-play').textContent });
  }
  const reused = played.at(-1);
  reused.mount(document.getElementById('play-root'));
  const remount = { canvas: document.querySelectorAll('#play-root canvas').length,
    audioOpen: reused.Sounds.audioCtx?.state !== 'closed', sourceCount: Object.keys(reused.Sprites.sources).length };
  reused.unmount();
  remount.afterCanvas = document.querySelectorAll('#play-root canvas').length;
  remount.audioClosed = reused.Sounds.audioCtx === null;
  EventTarget.prototype.addEventListener = add; EventTarget.prototype.removeEventListener = remove;
  return { selected, cycles, remount, status: document.getElementById('editor-status').textContent };
})()`);
socket.close();
console.log(JSON.stringify({ result, errors }, null, 2));
assert.equal(result.selected, 'starter');
assert.equal(result.cycles.length, 5);
for (const cycle of result.cycles) {
  assert.equal(cycle.mounted, true);
  assert.equal(cycle.canvasCount, 1);
  assert.equal(cycle.afterCanvas, 0);
  assert.equal(cycle.afterUi, false);
  assert.equal(cycle.listenerCount, 0);
  assert.equal(cycle.timerCleared, true);
  assert.equal(cycle.audioReleased, true);
  assert.equal(cycle.audioClosed, true);
  assert.equal(cycle.afterSources, cycle.sourceCount);
  assert.ok(cycle.sourceCount <= 1);
  assert.match(cycle.button, /Play Scene/);
}
assert.equal(result.remount.canvas, 1);
assert.equal(result.remount.audioOpen, true);
assert.equal(result.remount.sourceCount, 1);
assert.equal(result.remount.afterCanvas, 0);
assert.equal(result.remount.audioClosed, true);
assert.deepEqual(errors, []);
