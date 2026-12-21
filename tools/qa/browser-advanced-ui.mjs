import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.resolve(repo, process.argv[2] ?? '.artifacts/ide-map-CZrw1D/game');
if (!project.startsWith(path.join(repo, '.artifacts') + path.sep)) throw new Error('Pass a generated project under .artifacts.');
const editTitle = process.argv.includes('--edit-title'), keepUi = process.argv.includes('--keep');
if (!fs.existsSync(path.join(project, 'maverick.project.json'))) throw new Error('Advanced UI fixture is missing.');
const require = createRequire(import.meta.url);
const { validate, renderGenerated } = require('../../packages/create-maverick/lib/project.cjs');
const indexPath = path.join(project, 'maverick.project.json'), generatedPath = path.join(project, 'src/generated/registerProject.ts');
const uiPath = path.join(project, `src/content/ui/${editTitle ? 'title-ui' : 'advanced-ui'}.ui.json`);
const originalUi = fs.existsSync(uiPath) ? fs.readFileSync(uiPath) : null;
const originalIndex = fs.readFileSync(indexPath), originalGenerated = fs.readFileSync(generatedPath);
const projectId = JSON.parse(originalIndex).projectId;
const backups = new Map();
function copyCurrent(name) {
  const target = path.join(project, 'tools/editor', name);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  fs.copyFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), target);
}
for (const name of ['ui-studio.html','ui-studio.js','ui-project.mjs','sprite-project.mjs','ui-templates.mjs',
  'ide-service.mjs','managed-project.mjs','ide-service.cjs','ide-definition.cjs', 'play-debug.cjs', 'play-breakpoints.mjs','ide-code-wiring.cjs','ide-export.cjs']) copyCurrent(name);
const checkerPath = path.join(project, 'tools/project.cjs');
backups.set(checkerPath, fs.readFileSync(checkerPath));
fs.copyFileSync(path.join(repo, 'packages/create-maverick/lib/project.cjs'), checkerPath);
fs.writeFileSync(generatedPath, renderGenerated(JSON.parse(originalIndex.toString('utf8'))));
const files = [];
function collect(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(path.join(directory, entry.name), relative);
    else if (entry.isFile()) files.push({ path: `src/content/${relative}`, base64: fs.readFileSync(path.join(directory, entry.name)).toString('base64') });
  }
}
collect(path.join(project, 'src/content'));
files.push({ path: 'maverick.project.json', base64: originalIndex.toString('base64') });
const vite = await import(pathToFileURL(path.join(project, 'node_modules/vite/dist/node/index.js')).href);
const { maverickIdeService } = require(path.join(project, 'tools/editor/ide-service.cjs'));
const server = await vite.createServer({ root: project, configFile: false, plugins: [maverickIdeService()],
  cacheDir: path.join(repo, '.artifacts', `advanced-ui-vite-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(binary, ['--no-sandbox','--disable-gpu','--no-proxy-server','--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `advanced-ui-chromium-${process.pid}`)}`, 'about:blank'],
  { windowsHide: true, stdio: ['ignore','ignore','pipe'] });
let stderr = ''; browser.stderr.on('data', chunk => { stderr += chunk.toString(); });
let targets;
for (let i = 0; i < 100; i++) {
  try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; }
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
  await send('Page.navigate', { url: `${origin}/tools/editor/ui-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const journey = evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('advanced-ui-qa', { create: true });
    async function write(relative, base64) {
      const parts = relative.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const handle = await current.getFileHandle(parts.at(-1), { create: true });
      const writable = await handle.createWritable();
      await writable.write(Uint8Array.from(atob(base64), char => char.charCodeAt(0))); await writable.close();
    }
    for (const file of ${JSON.stringify(files)}) await write(file.path, file.base64);
    window.showDirectoryPicker = async () => folder;
    window.prompt = () => 'advanced-ui'; window.confirm = () => true;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => { const response = await nativeFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) {
        const bundle = JSON.parse(options.body);
        for (const item of bundle.writes) await write(item.path, item.contentBase64);
        const bytes = new TextEncoder().encode(JSON.stringify(bundle.index, null, 2) + '\\n');
        await write('maverick.project.json', btoa(String.fromCharCode(...bytes)));
      }
      return response; };
    const wait = async value => { for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes(value); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    const set = (id, value) => { const node = document.getElementById(id); node.value = value; node.dispatchEvent(new Event('change', { bubbles: true })); };
    if (${editTitle}) {
      document.getElementById('open').click(); await wait(${JSON.stringify(`Opened ${projectId}`)});
      set('layouts', 'title-ui'); await wait('Opened UI layout title-ui');
      document.getElementById('nodes').children[0].click();
      set('text', 'Begin adventure'); set('x', 50);
      document.getElementById('save').click(); await wait('Saved ui:title-ui');
      const saved = document.getElementById('status').textContent;
      set('layouts', 'title-ui'); await wait('Opened UI layout title-ui');
      const reopenedText = document.getElementById('text').value, reopenedX = document.getElementById('x').value;
      document.getElementById('preview').click(); await wait('Previewing ui:title-ui');
      const previewCanvas = document.querySelectorAll('#preview-root canvas').length;
      document.getElementById('stop').click();
      return { saved, reopenedText, reopenedX, previewCanvas };
    }
    document.getElementById('open').click(); await wait('Opened map-pilot');
    document.getElementById('new').click(); await wait('New layout advanced-ui');
    document.getElementById('nodes').children[0].click();
    set('nineSliceFrame', 'orth-tiles/ground'); set('nineSliceBorder', 4);
    set('new-type', 'scroll'); document.getElementById('add').click();
    set('new-type', 'dialog'); document.getElementById('add').click();
    set('speaker', 'Guide'); set('text', 'Choose a path');
    const before = document.getElementById('nodes').textContent;
    document.getElementById('save').click(); await wait('Saved ui:advanced-ui');
    const saved = document.getElementById('status').textContent;
    document.getElementById('layouts').value = 'advanced-ui'; document.getElementById('layouts').dispatchEvent(new Event('change'));
    await wait('Opened UI layout advanced-ui');
    const reopened = document.getElementById('nodes').textContent;
    document.getElementById('preview').click(); await wait('Previewing ui:advanced-ui');
    const preview = { status: document.getElementById('status').textContent, canvas: document.querySelectorAll('#preview-root canvas').length };
    document.getElementById('stop').click();
    return { before, saved, reopened, preview };
  })()`);
  const result = await Promise.race([journey, new Promise(resolve => setTimeout(() => resolve({ timedOut: true }), 25000))]);
  if (result?.timedOut) throw new Error(`Advanced UI browser journey timed out: ${JSON.stringify({ exceptions, status: await evaluate('document.getElementById("status").textContent') })}`);
  if (editTitle) {
    assert.match(result.saved, /Saved ui:title-ui/);
    assert.equal(result.reopenedText, 'Begin adventure'); assert.equal(result.reopenedX, '50');
    assert.equal(result.previewCanvas, 1, JSON.stringify(result));
  } else {
    assert.match(result.before, /scroll/); assert.match(result.before, /dialog/);
    assert.equal(result.before, result.reopened);
    assert.equal(result.preview.canvas, 1, JSON.stringify(result));
  }
  const saved = JSON.parse(fs.readFileSync(uiPath, 'utf8'));
  if (editTitle) assert.equal(saved.nodes.find(node => node.id === 'start').text, 'Begin adventure');
  else {
    assert.equal(saved.nodes.find(node => node.id === 'background').nineSlice.frame, 'orth-tiles/ground');
    assert.equal(saved.nodes.find(node => node.type === 'scroll').children.length, 1);
    assert.equal(saved.nodes.find(node => node.type === 'dialog').speaker, 'Guide');
  }
  validate(project);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, result, exceptions }));
} finally {
  fs.writeFileSync(indexPath, originalIndex); fs.writeFileSync(generatedPath, originalGenerated);
  if (!keepUi) { if (originalUi) fs.writeFileSync(uiPath, originalUi); else if (fs.existsSync(uiPath)) fs.unlinkSync(uiPath); }
  for (const [target, bytes] of backups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
