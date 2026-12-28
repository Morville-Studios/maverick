import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const server = await createServer({ configFile: path.join(root, 'vite.config.mjs'), logLevel: 'error', server: { port: 0 } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const edge = process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
let browser, socket;
try {
  for (const route of ['/', '/examples', '/examples/', '/examples/circus/index.html', '/examples/kungfu/index.html', '/examples/basic/index.html', '/controller/', '/controller/play.js', '/office', '/office.mjs', '/office-simulation.mjs', '/engine.js', '/dist/index.js', '/three.module.js', '/addons/loaders/GLTFLoader.js', '/rowan.glb', '/amara.glb', '/celia.glb', '/models/celia.glb', '/signal-run/', '/signal-run/room.json', '/examples/signal-run-preview.webp', '/town/celia.glb', '/cinema/celia.glb']) {
    const response = await fetch(origin + route, { method: 'HEAD' }); assert.equal(response.status, 200, `${route}: ${response.status}`);
  }
  const examples = await (await fetch(origin + '/examples')).text();
  assert.match(examples, /Maverick Office/); assert.match(examples, /href="\.\/office\/"/);
  assert.match(examples, /id="vr-town"/);
  assert.match(examples, /id="signal-run"/);
  assert.equal((await fetch(origin + '/town/')).status, 200);
  assert.equal((await fetch(origin + '/cinema/')).status, 200);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-portal-test-'));
  browser = spawn(edge, ['--headless=new', '--no-first-run', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  let launchError;
  browser.on('error', error => { launchError = error; });
  for (let i = 0; i < 150 && !launchError && !fs.existsSync(portFile); i++) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (launchError) throw launchError;
  const port = parseInt(fs.readFileSync(portFile, 'utf8'), 10);
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json')).json();
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let serial = 0; const pending = new Map(), errors = [];
  socket.onmessage = event => { const message = JSON.parse(event.data); if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text); if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
  const send = (method, params = {}) => new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description ?? result.result.exceptionDetails.text); return result.result.result.value; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Page.navigate', { url: origin + '/examples' });
  for (let i = 0; i < 100 && !await evaluate('!!document.querySelector("#office-3d a")'); i++) await new Promise(resolve => setTimeout(resolve, 50));
  assert.equal(await evaluate('document.querySelector("#office-3d a")?.getAttribute("href")'), './office/');
  await evaluate('document.querySelector("#office-3d a").click()');
  for (let i = 0; i < 200 && !String(await evaluate('document.getElementById("status")?.textContent ?? ""')).includes('gold marker'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.match(await evaluate('document.getElementById("status")?.textContent ?? ""'), /gold marker/);
  await send('Page.navigate', { url: origin + '/office?test' });
  const ready = 'window.__officeTest?.world.time > 0 && !document.querySelector("[data-maverick-loading]")';
  for (let i = 0; i < 200 && !await evaluate(ready); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(await evaluate(ready), true, 'Office simulation did not start');
  const before = await evaluate('__officeTest.world.player.z');
  await evaluate('document.getElementById("hud").focus()');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
  for (let i = 0; i < 100 && await evaluate('__officeTest.world.player.z') >= before - 0.1; i++) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
  assert.ok(await evaluate('__officeTest.world.player.z') < before - 0.1);
  assert.deepEqual(errors, []);
  console.log('Portal, examples navigation, office loading and keyboard movement passed.');
} finally {
  // Edge can relaunch under a different PID. Close the actual test browser.
  if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({id:2147483647,method:'Browser.close'}));
  else browser?.kill();
  server.httpServer?.closeAllConnections(); await server.close();
}
