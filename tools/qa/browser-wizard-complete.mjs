import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const visualGame = process.argv.includes('--visual-game');
const editor = path.join(repo, 'docs', 'tutorial', 'editor');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (!pathname.startsWith('/editor/')) { response.writeHead(404).end(); return; }
  const file = path.resolve(editor, pathname.slice('/editor/'.length));
  if (!file.startsWith(editor + path.sep)) { response.writeHead(403).end(); return; }
  try { response.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream'); response.end(fs.readFileSync(file)); }
  catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(4199, '127.0.0.1', resolve));
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const browserVersion = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const browserPath = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, browserVersion, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
if (!fs.existsSync(browserPath)) throw new Error(`Browser binary not found: ${browserPath}`);
const browser = spawn(browserPath, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `wizard-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let browserErrors = '';
browser.stderr.on('data', chunk => { browserErrors += chunk.toString(); });
let targets;
for (let attempt = 0; attempt < 100; attempt++) {
  try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; }
  catch { if (browser.exitCode !== null) break; await new Promise(resolve => setTimeout(resolve, 100)); }
}
if (!targets) { browser.kill(); throw new Error(`Headless browser did not start: ${browserErrors.slice(-800)}`); }
const target = targets.find(item => item.type === 'page');
if (!target) throw new Error('Headless browser page not found.');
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
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  return response.result?.result?.value;
}
try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:4199/editor/new-project.html' });
  await new Promise(resolve => setTimeout(resolve, 600));
  const ready = await evaluate(`(async () => { for (let i = 0; i < 100; i++) {
    if (document.readyState === 'complete' && document.getElementById('create')?.onclick !== undefined && document.getElementById('startup-scene')) return true;
    await new Promise(resolve => setTimeout(resolve, 100));
  } return false; })()`);
  if (!ready) {
    const page = await evaluate(`({ url: location.href, title: document.title, readyState: document.readyState, body: document.body?.textContent?.slice(0, 400) })`);
    throw new Error(`Wizard page did not load current controls: ${JSON.stringify(page)}; browser: ${browserErrors.slice(-500)}`);
  }
  const result = await evaluate(`(async () => {
    const name = 'browser-wizard-' + Date.now();
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle(name, { create: true });
    const set = (id, value) => { document.getElementById(id).value = value; };
    set('project-name', name); set('project-id', name); set('template', ${JSON.stringify(process.argv.includes('--visual-game') ? 'visual-game' : 'isometric')});
    set('startup-scene', 'title'); set('renderer', ${JSON.stringify(process.argv.includes('--visual-game') ? 'canvas2d' : 'webgl2')}); set('input-preset', ${JSON.stringify(process.argv.includes('--visual-game') ? 'keyboard' : 'keyboard-gamepad')});
    set('base-path', '/games/demo/'); set('width', ${JSON.stringify(process.argv.includes('--visual-game') ? '640' : '960')}); set('height', ${JSON.stringify(process.argv.includes('--visual-game') ? '360' : '540')});
    const clickAndWait = async () => {
      document.getElementById('create').click();
      for (let i = 0; i < 200 && document.getElementById('create').disabled; i++) await new Promise(resolve => setTimeout(resolve, 100));
      return document.getElementById('status').textContent;
    };
    window.showDirectoryPicker = undefined;
    const fallback = await clickAndWait();
    window.showDirectoryPicker = async () => { throw new DOMException('Permission denied', 'NotAllowedError'); };
    const denied = await clickAndWait();
    window.showDirectoryPicker = async () => folder;
    const status = await clickAndWait();
    const files = [];
    async function walk(directory, prefix = '') {
      for await (const [name, handle] of directory.entries()) {
        const relative = prefix ? prefix + '/' + name : name;
        if (handle.kind === 'directory') await walk(handle, relative);
        else {
          const bytes = new Uint8Array(await (await handle.getFile()).arrayBuffer());
          let binary = ''; for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
          files.push({ path: relative, base64: btoa(binary) });
        }
      }
    }
    await walk(folder);
    return { name, fallback, denied, status, nextVisible: !document.getElementById('next').hidden, files };
  })()`);
  assert.match(result.fallback, /create-maverick/);
  assert.match(result.denied, /create-maverick/);
  assert.equal(result.nextVisible, true, result.status);
  assert.match(result.status, /Created and reopened/);
  assert.ok(result.files.length >= 45, `Expected generated project files; got ${result.files.length}`);
  const root = path.join(repo, '.artifacts', result.name);
  assert.equal(fs.existsSync(root), false, `Fixture already exists: ${root}`);
  for (const file of result.files) {
    assert.match(file.path, /^(?:[a-zA-Z0-9._-]+\/)*[a-zA-Z0-9._-]+$/);
    const destination = path.join(root, file.path);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, Buffer.from(file.base64, 'base64'));
  }
  const index = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json')));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json')));
  assert.equal(index.projectId, result.name);
  assert.equal(index.startupSceneId, 'title');
  if (visualGame) {
    assert.equal(index.schemaVersion, 6);
    assert.ok(index.resources.some(item => item.kind === 'behavior' && item.id === 'stage-rules'));
    assert.ok(index.resources.filter(item => item.kind === 'scene').every(item => !item.script));
  } else assert.ok(index.resources.some(item => item.kind === 'map' && item.id === 'ground'));
  assert.match(pkg.scripts.build, /--base=\/games\/demo\/$/);
  if (!visualGame) {
    assert.match(fs.readFileSync(path.join(root, 'src/game/MyGame.ts'), 'utf8'), /renderer: 'webgl2'/);
    assert.match(fs.readFileSync(path.join(root, 'src/game/InputPreset.ts'), 'utf8'), /keyboard-gamepad/);
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ root, files: result.files.length, status: result.status, base: pkg.scripts.build }));
} finally { socket.close(); browser.kill(); server.close(); }
