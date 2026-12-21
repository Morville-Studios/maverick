import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.resolve(repo, process.argv[2] ?? '');
if (!project.startsWith(path.join(repo, '.artifacts') + path.sep)) throw new Error('Pass a generated project under .artifacts.');
const indexPath = path.join(project, 'maverick.project.json');
const audioPath = path.join(project, 'src/content/audio/jump.sound.json');
const scenePath = path.join(project, 'src/content/scenes/starter.scene.json');
const generatedPath = path.join(project, 'src/generated/registerProject.ts');
const originals = new Map([audioPath, scenePath, generatedPath, indexPath].map(file => [file, fs.readFileSync(file)]));
const projectId = JSON.parse(originals.get(indexPath)).projectId;
const require = createRequire(import.meta.url);
const { validate, renderGenerated } = require('../../packages/create-maverick/lib/project.cjs');
const backups = new Map();
for (const name of ['audio-studio.html', 'audio-studio.js', 'audio-project.mjs', 'index.html', 'editor.js',
  'scene-hierarchy.mjs', 'ide-service.mjs', 'managed-project.mjs', 'ide-service.cjs', 'ide-definition.cjs', 'play-debug.cjs', 'play-breakpoints.mjs',
  'ide-code-wiring.cjs', 'ide-export.cjs']) {
  const target = path.join(project, 'tools/editor', name);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  const source = fs.readFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name));
  fs.writeFileSync(target, name === 'index.html' ? source.toString('utf8').replace('__MAVERICK_PROJECT_ID__', JSON.stringify(projectId)) : source);
}
const checkerPath = path.join(project, 'tools/project.cjs');
backups.set(checkerPath, fs.readFileSync(checkerPath));
fs.copyFileSync(path.join(repo, 'packages/create-maverick/lib/project.cjs'), checkerPath);
fs.writeFileSync(generatedPath, renderGenerated(JSON.parse(originals.get(indexPath))));
const files = [];
function collect(dir, prefix = '') {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.isDirectory()) collect(path.join(dir, item.name), relative);
    else if (item.isFile()) files.push({ path: `src/content/${relative}`, base64: fs.readFileSync(path.join(dir, item.name)).toString('base64') });
  }
}
collect(path.join(project, 'src/content'));
files.push({ path: 'maverick.project.json', base64: originals.get(indexPath).toString('base64') });
const vite = await import(pathToFileURL(path.join(project, 'node_modules/vite/dist/node/index.js')).href);
const { maverickIdeService } = require(path.join(project, 'tools/editor/ide-service.cjs'));
const server = await vite.createServer({ root: project, configFile: false, plugins: [maverickIdeService()],
  cacheDir: path.join(repo, '.artifacts', `visual-studios-vite-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(binary, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9247',
  `--user-data-dir=${path.join(repo, '.artifacts', `visual-studios-chromium-${process.pid}`)}`, 'about:blank'],
{ windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; browser.stderr.on('data', chunk => { stderr += chunk.toString(); });
let targets;
for (let i = 0; i < 100; i++) {
  try { targets = await (await fetch('http://127.0.0.1:9247/json')).json(); break; }
  catch { if (browser.exitCode !== null) break; await new Promise(resolve => setTimeout(resolve, 100)); }
}
if (!targets) throw new Error(`Browser did not start: ${stderr.slice(-800)}`);
const socket = new WebSocket(targets.find(item => item.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0; const pending = new Map(), exceptions = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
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
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
    window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('visual-studios-qa', { create: true });
    window.confirm = () => true;
  })();` });
  await send('Page.navigate', { url: `${origin}/tools/editor/audio-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 650));
  const setup = await evaluate(`(async () => {
    const folder = await window.showDirectoryPicker();
    for (const item of ${JSON.stringify(files)}) {
      const parts = item.path.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const handle = await current.getFileHandle(parts.at(-1), { create: true });
      const writer = await handle.createWritable();
      await writer.write(Uint8Array.from(atob(item.base64), char => char.charCodeAt(0))); await writer.close();
    }
    document.getElementById('open').click();
    for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes('Opened ${projectId}'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    if (!document.getElementById('status').textContent.includes('Opened ${projectId}')) return { openStatus: document.getElementById('status').textContent };
    document.getElementById('sounds').value = 'jump'; document.getElementById('sounds').dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes('Opened jump'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const volume = document.getElementById('volume'); volume.value = '0.7'; volume.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('save').click();
    for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes('Saved jump'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const saved = document.getElementById('status').textContent;
    document.getElementById('sounds').value = 'jump'; document.getElementById('sounds').dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes('Opened jump'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    return { saved, volume: document.getElementById('volume').value };
  })()`);
  assert.match(setup.saved, /Saved jump/); assert.equal(setup.volume, '0.7');
  assert.equal(JSON.parse(fs.readFileSync(audioPath, 'utf8')).volume, 0.7);
  await send('Page.navigate', { url: `${origin}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const scene = await evaluate(`(async () => {
    const status = document.getElementById('editor-status');
    document.getElementById('btn-open-project').click();
    for (let i = 0; i < 100 && !status.textContent.includes('Opened title'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const scenes = document.getElementById('project-scenes'); scenes.value = 'starter'; scenes.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 100 && !status.textContent.includes('Opened starter'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const target = [...document.querySelectorAll('#hierarchy li')].find(item => item.textContent.includes('target ('));
    target?.click();
    const x = document.getElementById('ins-x'); x.value = '110'; x.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('btn-save-local').click();
    for (let i = 0; i < 100 && !status.textContent.includes('Saved starter'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    return { saved: status.textContent, x: x.value, target: Boolean(target) };
  })()`);
  assert.equal(scene.target, true); assert.match(scene.saved, /Saved starter/);
  assert.equal(JSON.parse(fs.readFileSync(scenePath, 'utf8')).elements.find(item => item.name === 'target').pos.x, 110);
  validate(project); assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, audio: setup, scene, exceptions }));
} finally {
  fs.writeFileSync(generatedPath, originals.get(generatedPath)); fs.writeFileSync(indexPath, originals.get(indexPath));
  for (const [target, bytes] of backups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
process.exit(0);
