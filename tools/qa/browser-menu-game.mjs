import assert from 'node:assert/strict';

const targets = await (await fetch('http://127.0.0.1:9233/json')).json();
const target = targets.find(item => item.type === 'page' && item.url.startsWith('http://127.0.0.1:4198/'));
if (!target) throw new Error('Maverick menu pilot browser tab not found.');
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
async function state() { return evaluate('window.__menuPilot?.PilotState'); }
async function key(key) { await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key === 'Escape' ? 'Escape' : key === 'Tab' ? 'Tab' : `Key${key.toUpperCase()}`, windowsVirtualKeyCode: key === 'Escape' ? 27 : key === 'Tab' ? 9 : key.toUpperCase().charCodeAt(0) }); await new Promise(resolve => setTimeout(resolve, 55)); await send('Input.dispatchKeyEvent', { type: 'keyUp', key }); }
async function click(x, y) {
  const point = await evaluate(`(() => { const c = document.querySelector('canvas'); const r = c.getBoundingClientRect(); return { x: r.left + ${x} * r.width / c.width, y: r.top + ${y} * r.height / c.height }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
}
async function touch(x, y) {
  const point = await evaluate(`(() => { const c = document.querySelector('canvas'); const r = c.getBoundingClientRect(); return { x: r.left + ${x} * r.width / c.width, y: r.top + ${y} * r.height / c.height }; })()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
async function button(index) {
  await evaluate(`window.__menuPilot.Input.setGamepadButtonState(${index}, true); window.__menuPilot.step(1/60); window.__menuPilot.Input.setGamepadButtonState(${index}, false); window.__menuPilot.step(1/60); true`);
}
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'http://127.0.0.1:4198/nested/game/' });
await new Promise(resolve => setTimeout(resolve, 1200));
assert.equal((await state()).screen, 'title');
await evaluate("document.querySelector('canvas').focus(); true");
await key('Tab');
assert.equal(await evaluate("window.__menuPilot.UI.get('title/play').isFocused"), true);
await click(320, 176);
assert.equal((await state()).screen, 'playing');
await key('s');
await new Promise(resolve => setTimeout(resolve, 60));
assert.equal((await state()).score, 10);
await key('Escape');
await new Promise(resolve => setTimeout(resolve, 60));
assert.equal((await state()).screen, 'pause');
await touch(320, 208);
assert.equal((await state()).screen, 'settings');
await click(430, 216);
assert.equal((await state()).locale, 'fil');
assert.equal(await evaluate("window.__menuPilot.UI.get('settings/back').label"), 'Bumalik');
await click(320, 258);
assert.equal((await state()).screen, 'pause');
await click(320, 302);
assert.equal((await state()).screen, 'save-load');
await click(225, 210);
assert.ok(await evaluate("localStorage.getItem('maverick-menu-pilot:save:slot-1')"));
await click(320, 267);
await click(320, 258);
assert.equal((await state()).screen, 'title');
await click(320, 176);
await key('s');
await new Promise(resolve => setTimeout(resolve, 60));
assert.equal((await state()).score, 20);
await key('Escape');
await new Promise(resolve => setTimeout(resolve, 60));
await click(320, 302);
await click(410, 210);
assert.deepEqual(await state(), { screen: 'playing', score: 10, health: 0.9, locale: 'fil', slot: 'slot-1', muted: false });
await evaluate("window.__menuPilot.unmount(); window.__menuPilot.mount(document.getElementById('game-root')); true");
assert.equal((await state()).screen, 'title');
await button(13);
assert.equal(await evaluate("window.__menuPilot.UI.get('title/play').isFocused"), true);
await button(0);
assert.equal((await state()).screen, 'playing');
await evaluate("window.__menuPilot.unmount(); true");
assert.equal(await evaluate("window.__menuPilot.UI.has('hud/score') || window.__menuPilot.UI.has('title/play')"), false);
assert.deepEqual(errors, []);
socket.close();
console.log('PASS: title → HUD → pause → settings/localization → save/load; keyboard, pointer, touch, simulated gamepad, repeat mount/unmount, no browser exceptions');
