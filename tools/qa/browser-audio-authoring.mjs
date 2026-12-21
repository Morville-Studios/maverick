import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.join(repo, '.artifacts/ide-map-CZrw1D/game');
if (!fs.existsSync(path.join(project, 'maverick.project.json'))) throw new Error('Audio pilot fixture is missing.');
const require = createRequire(import.meta.url);
const { makeWav } = require('../../packages/create-maverick/test/wav-fixture.cjs');
const { validate, renderGenerated } = require('../../packages/create-maverick/lib/project.cjs');
const indexPath = path.join(project, 'maverick.project.json'), generatedPath = path.join(project, 'src/generated/registerProject.ts');
const originalIndex = fs.readFileSync(indexPath), originalGenerated = fs.readFileSync(generatedPath);
fs.writeFileSync(generatedPath, renderGenerated(JSON.parse(originalIndex.toString('utf8'))));
const generatedFiles = ['market.sound.json', 'market.wav', 'theme.sound.json', 'theme.wav'].map(name => path.join(project, 'src/content/audio', name));
const backups = new Map();
for (const name of ['audio-studio.html', 'audio-studio.js', 'audio-project.mjs', 'ide-service.mjs', 'managed-project.mjs',
  'ide-service.cjs', 'ide-definition.cjs', 'play-debug.cjs', 'play-breakpoints.mjs', 'ide-code-wiring.cjs', 'ide-export.cjs']) {
  const target = path.join(project, 'tools/editor', name);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  fs.copyFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), target);
}
const checkerPath = path.join(project, 'tools/project.cjs');
backups.set(checkerPath, fs.readFileSync(checkerPath));
fs.copyFileSync(path.join(repo, 'packages/create-maverick/lib/project.cjs'), checkerPath);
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
  cacheDir: path.join(repo, '.artifacts', `audio-vite-cache-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(binary, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `audio-authoring-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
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
  if (message.method === 'Runtime.consoleAPICalled') process.stdout.write(`AUDIO QA ${message.params.args.map(item => item.value ?? item.description).join(' ')}\n`);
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
  await send('Page.navigate', { url: `${origin}/tools/editor/audio-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const journey = evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('audio-authoring-qa', { create: true });
    async function write(relative, base64) {
      const parts = relative.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const handle = await current.getFileHandle(parts.at(-1), { create: true });
      const writable = await handle.createWritable();
      await writable.write(Uint8Array.from(atob(base64), char => char.charCodeAt(0))); await writable.close();
    }
    for (const file of ${JSON.stringify(files)}) await write(file.path, file.base64);
    window.showDirectoryPicker = async () => folder;
    window.confirm = () => true;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => { const response = await nativeFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) {
        const bundle = JSON.parse(options.body);
        for (const item of bundle.writes) await write(item.path, item.contentBase64);
        const indexBytes = new TextEncoder().encode(JSON.stringify(bundle.index, null, 2) + '\\n');
        await write('maverick.project.json', btoa(String.fromCharCode(...indexBytes)));
      }
      return response; };
    const wait = async text => { for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes(text); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    const set = (id, value) => { const node = document.getElementById(id); if (node.type === 'checkbox') node.checked = value; else node.value = value;
      node.dispatchEvent(new Event('input', { bubbles: true })); node.dispatchEvent(new Event('change', { bubbles: true })); };
    const upload = async () => { const file = new File([Uint8Array.from(atob(${JSON.stringify(makeWav().toString('base64'))}), char => char.charCodeAt(0))], 'cue.wav', { type: 'audio/wav' });
      const transfer = new DataTransfer(); transfer.items.add(file); const input = document.getElementById('wav'); input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true })); await wait('Loaded cue.wav'); };
    console.log('open-start'); document.getElementById('open').click(); await wait('Opened map-pilot'); console.log('opened');
    document.getElementById('new').click(); set('cue-id', 'market'); console.log('new-market'); await upload(); console.log('uploaded-market');
    set('bus', 'ambience'); set('spatial', true); set('source-x', 240); set('source-y', 160);
    set('max-distance', 500); set('pan-range', 250); set('listener-y', 160);
    const spatialMix = document.getElementById('mix-preview').textContent;
    console.log('save-market'); document.getElementById('save').click(); await wait('Saved market'); console.log('saved-market');
    console.log('market-reopened');
    const market = { bus: document.getElementById('bus').value, spatial: document.getElementById('spatial').checked,
      x: document.getElementById('source-x').value, maxDistance: document.getElementById('max-distance').value };
    document.getElementById('new').click(); set('cue-id', 'theme'); console.log('new-theme'); await upload(); console.log('uploaded-theme');
    set('role', 'music'); set('crossfade', 2); set('loop', true);
    console.log('save-theme'); document.getElementById('save').click(); await wait('Saved theme'); console.log('saved-theme');
    console.log('theme-reopened');
    const theme = { role: document.getElementById('role').value, crossfade: document.getElementById('crossfade').value,
      loop: document.getElementById('loop').checked, busDisabled: document.getElementById('bus').disabled };
    return { spatialMix, market, theme, status: document.getElementById('status').textContent };
  })()`);
  const result = await Promise.race([journey, new Promise(resolve => setTimeout(() => resolve({ timedOut: true }), 20000))]);
  if (result?.timedOut) throw new Error(`Audio browser journey timed out: ${JSON.stringify({ exceptions, status: await evaluate('document.getElementById("status").textContent') })}`);
  assert.match(result.spatialMix, /volume 0\.52, pan 0\.96/);
  assert.deepEqual(result.market, { bus: 'ambience', spatial: true, x: '240', maxDistance: '500' });
  assert.deepEqual(result.theme, { role: 'music', crossfade: '2', loop: true, busDisabled: true });
  assert.equal(JSON.parse(fs.readFileSync(generatedFiles[0], 'utf8')).bus, 'ambience');
  assert.equal(JSON.parse(fs.readFileSync(generatedFiles[2], 'utf8')).crossfadeSeconds, 2);
  validate(project);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, result, exceptions }));
} finally {
  fs.writeFileSync(indexPath, originalIndex); fs.writeFileSync(generatedPath, originalGenerated);
  for (const target of generatedFiles) if (fs.existsSync(target)) fs.unlinkSync(target);
  for (const [target, bytes] of backups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
