import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.resolve(repo, process.argv[2] ?? '.artifacts/ide-frame-Wo9cjb/game');
if (!project.startsWith(path.join(repo, '.artifacts') + path.sep)) throw new Error('Pass a generated project under .artifacts.');
const visualStarter = process.argv.includes('--visual-starter'), keepSprite = process.argv.includes('--keep');
if (!fs.existsSync(path.join(project, 'maverick.project.json'))) throw new Error('Frame pilot fixture is missing.');
const owned = ['sprite-studio.html', 'sprite-studio.js', 'sprite-studio.css', 'sprite-project.mjs', 'sprite-grid.mjs', 'ide-service.mjs', 'managed-project.mjs'];
const backups = new Map();
for (const name of owned) {
  const target = path.join(project, 'tools/editor', name);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  let source = fs.readFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), 'utf8');
  fs.writeFileSync(target, source);
}
for (const name of ['ide-service.cjs', 'ide-definition.cjs', 'play-debug.cjs', 'play-breakpoints.mjs', 'ide-code-wiring.cjs', 'ide-export.cjs']) {
  const target = path.join(project, 'tools/editor', name);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  fs.copyFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), target);
}
const checkerPath = path.join(project, 'tools/project.cjs');
backups.set(checkerPath, fs.readFileSync(checkerPath));
fs.copyFileSync(path.join(repo, 'packages/create-maverick/lib/project.cjs'), checkerPath);
const sheetPath = path.join(project, visualStarter ? 'src/content/spritesheets/hero-sheet.frames.json' : 'src/content/spritesheets/fighter.frames.json');
const clipPath = path.join(project, visualStarter ? 'src/content/animations/hero-attack.clip.json' : 'src/content/animations/fighter-combo.json');
const sheetId = visualStarter ? 'hero-sheet' : 'fighter';
const projectId = JSON.parse(fs.readFileSync(path.join(project, 'maverick.project.json'))).projectId;
const originalSheet = fs.readFileSync(sheetPath);
const originalClip = fs.readFileSync(clipPath);
const generatedPath = path.join(project, 'src/generated/registerProject.ts');
const originalGenerated = fs.readFileSync(generatedPath);
const projectChecker = createRequire(import.meta.url)('../../packages/create-maverick/lib/project.cjs');
projectChecker.run(['generate'], project);
const files = [];
function collect(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(path.join(directory, entry.name), relative);
    else if (entry.isFile()) files.push({ path: `src/content/${relative}`, base64: fs.readFileSync(path.join(directory, entry.name)).toString('base64') });
  }
}
collect(path.join(project, 'src/content'));
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(project, 'maverick.project.json')).toString('base64') });
const vite = await import(pathToFileURL(path.join(project, 'node_modules/vite/dist/node/index.js')).href);
const { maverickIdeService } = createRequire(import.meta.url)(path.join(project, 'tools/editor/ide-service.cjs'));
const server = await vite.createServer({ root: project, configFile: false, plugins: [maverickIdeService()],
  cacheDir: path.join(repo, '.artifacts', `sprite-vite-cache-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(binary, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `sprite-direction-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; browser.stderr.on('data', chunk => { stderr += chunk.toString(); });
let targets;
for (let attempt = 0; attempt < 100; attempt++) {
  try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; }
  catch { if (browser.exitCode !== null) break; await new Promise(resolve => setTimeout(resolve, 100)); }
}
if (!targets) throw new Error(`Browser did not start: ${stderr.slice(-800)}`);
const socket = new WebSocket(targets.find(item => item.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0; const pending = new Map(), exceptions = [], browserConsole = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') browserConsole.push(message.params.args.map(item => item.value ?? item.description).join(' '));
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
  await send('Page.navigate', { url: `${origin}/tools/editor/sprite-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const result = await evaluate(`(async () => {
    const root = await navigator.storage.getDirectory(); const folder = await root.getDirectoryHandle('sprite-direction-qa', { create: true });
    async function write(relative, base64) {
      const parts = relative.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const handle = await current.getFileHandle(parts.at(-1), { create: true });
      const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
      const writable = await handle.createWritable(); await writable.write(bytes); await writable.close();
    }
    for (const file of ${JSON.stringify(files)}) await write(file.path, file.base64);
    window.showDirectoryPicker = async () => folder;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => { const response = await nativeFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) for (const item of JSON.parse(options.body).writes) await write(item.path, item.contentBase64);
      return response; };
    const wait = async needle => { for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes(needle); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    document.getElementById('open').click(); await wait(${JSON.stringify(`Opened ${projectId}`)});
    document.getElementById('sheets').value = ${JSON.stringify(sheetId)}; document.getElementById('sheets').dispatchEvent(new Event('change', { bubbles: true })); await wait(${JSON.stringify(`Opened ${sheetId}`)});
    document.getElementById('clips').value = '0'; document.getElementById('clips').dispatchEvent(new Event('change', { bubbles: true }));
    window.prompt = () => 'west'; document.getElementById('add-direction').click();
    document.getElementById('clip-frames').value = 'attack,idle'; document.getElementById('clip-frames').dispatchEvent(new Event('change', { bubbles: true }));
    window.prompt = () => 'strike'; document.getElementById('add-event').click();
    document.getElementById('event-start').value = '1'; document.getElementById('event-end').value = '1'; document.getElementById('event-fields').dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('frames').querySelector('[data-index="1"]').click();
    document.getElementById('regions').value = ${JSON.stringify(visualStarter ? '1' : '0')}; document.getElementById('regions').dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('region-layer').value = ${JSON.stringify(visualStarter ? '2' : '4')}; document.getElementById('region-mask').value = ${JSON.stringify(visualStarter ? '1' : '2')}; document.getElementById('region-fields').dispatchEvent(new Event('change', { bubbles: true }));
    const authored = { direction: document.getElementById('clip-direction').value, event: document.getElementById('clip-events').textContent, layer: document.getElementById('region-layer').value };
    document.getElementById('save').click(); await wait(${JSON.stringify(`Saved ${sheetId}`)});
    const saved = document.getElementById('status').textContent;
    document.getElementById('sheets').value = ${JSON.stringify(sheetId)}; document.getElementById('sheets').dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 350)); await wait(${JSON.stringify(`Opened ${sheetId}`)});
    document.getElementById('clips').value = '0'; document.getElementById('clips').dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('clip-direction').value = 'west'; document.getElementById('clip-direction').dispatchEvent(new Event('change', { bubbles: true }));
    const reopened = { direction: document.getElementById('clip-direction').value, frames: document.getElementById('clip-frames').value, event: document.getElementById('clip-events').textContent };
    document.getElementById('play').click(); const playStart = document.getElementById('play').textContent;
    await new Promise(resolve => setTimeout(resolve, 1400));
    const preview = { playStart, playEnd: document.getElementById('play').textContent, title: document.getElementById('frame-title').textContent, status: document.getElementById('status').textContent,
      clip: document.getElementById('clips').selectedOptions[0]?.textContent, fps: document.getElementById('fps').value,
      direct: (() => { const p = new window.__maverickFrameRuntime.AnimationPlayer(), cues = [];
        p.addClip({ id: 'probe', frames: ['a', 'b'], fps: 2, loop: false, directions: { west: ['b', 'a'] }, events: [{ id: 'strike', startFrame: 1, endFrame: 1 }] });
        p.onEvent = (_id, cue) => cues.push(cue.id); p.play('probe', true, 'west'); p.update(0.6); return { cues, frame: p.CurrentFrame }; })() };
    document.getElementById('play').click();
    return { authored, saved, reopened, preview };
  })()`);
  assert.match(result.saved, new RegExp(`Saved ${sheetId}`), JSON.stringify({ result, browserConsole, exceptions }));
  assert.equal(result.authored.direction, 'west');
  assert.equal(result.authored.layer, visualStarter ? '2' : '4');
  assert.equal(result.reopened.direction, 'west');
  assert.equal(result.reopened.frames, 'attack,idle');
  assert.match(result.reopened.event, /strike/);
  assert.match(result.preview.status, /Event strike/, JSON.stringify({ result, browserConsole, exceptions }));
  const require = createRequire(import.meta.url);
  const { validate } = require('../../packages/create-maverick/lib/project.cjs');
  validate(project);
  const savedSheet = JSON.parse(fs.readFileSync(sheetPath, 'utf8'));
  const savedClip = JSON.parse(fs.readFileSync(clipPath, 'utf8'));
  assert.equal(savedSheet.frames[1].regions[visualStarter ? 1 : 0].layer, visualStarter ? 2 : 4);
  assert.deepEqual(savedClip.directions.west, ['attack', 'idle']);
  assert.deepEqual(savedClip.events, [{ id: 'strike', startFrame: 1, endFrame: 1 }]);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, result, exceptions }));
} finally {
  if (!keepSprite) { fs.writeFileSync(sheetPath, originalSheet); fs.writeFileSync(clipPath, originalClip); }
  fs.writeFileSync(generatedPath, originalGenerated);
  for (const [target, bytes] of backups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
