import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.join(repo, '.artifacts/ide-service-smoke');
const vite = await import(pathToFileURL(path.join(root, 'node_modules/vite/dist/node/index.js')).href);
const server = await vite.createServer({ root, configFile: path.join(root, 'vite.config.cjs'),
  server: { host: '127.0.0.1', port: 0, strictPort: false } });
let target;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const create = await fetch(`http://127.0.0.1:9233/json/new?${encodeURIComponent(`${origin}/tools/editor/sprite-studio.html`)}`, { method: 'PUT' });
  assert.equal(create.status, 200, 'Edge debugger must be running at 127.0.0.1:9233');
  target = await create.json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const pending = new Map(); let serial = 0; const exceptions = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
    if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
  };
  const send = (method, params = {}) => new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable');
  await send('Page.enable');
  await new Promise(resolve => setTimeout(resolve, 800));
  const result = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true,
    expression: `(async () => {
      const { showIdeGates } = await import('/tools/editor/ide-service.mjs');
      const projectStatus = await (await fetch('/__maverick/ide/status')).json();
      await showIdeGates({ index: { projectId: projectStatus.projectId }, revision: projectStatus.revision });
      const buttons = [...document.querySelectorAll('#ide-gates button')].map(item => item.textContent);
      document.querySelector('#ide-gates button').click();
      for (let i = 0; i < 50; i++) {
        await new Promise(resolve => setTimeout(resolve, 100));
        if (document.querySelector('#ide-gate-output')?.textContent?.includes('passed')) break;
      }
      return { buttons, output: document.querySelector('#ide-gate-output')?.textContent,
        title: document.title, scriptLoaded: typeof document.querySelector('#save')?.onclick === 'function' };
    })()` });
  socket.close();
  if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.text);
  const value = result.result?.result?.value;
  assert.deepEqual(value?.buttons, ['Check', 'Typecheck', 'Test', 'Build']);
  assert.match(value?.output ?? '', /Managed project check passed/);
  assert.equal(value?.scriptLoaded, true);
  assert.deepEqual(exceptions, []);
  console.log(`Edge IDE gate interaction passed: ${value.title}`);
} finally {
  if (target?.id) await fetch(`http://127.0.0.1:9233/json/close/${target.id}`).catch(() => {});
  server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
