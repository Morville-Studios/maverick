import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.resolve(repo, process.argv[2] ?? '.artifacts/visual-v6-qa-34752');
if (!project.startsWith(path.join(repo, '.artifacts') + path.sep)) throw new Error('Pass a generated visual fixture under .artifacts.');
const index = JSON.parse(fs.readFileSync(path.join(project, 'maverick.project.json'), 'utf8'));
const starter = index.resources.some(item => item.kind === 'behavior' && item.id === 'stage-rules');
const behaviorId = starter ? 'stage-rules' : 'movement', sceneId = starter ? 'starter' : 'play';
const behaviorPath = path.join(project, `src/content/behaviors/${behaviorId}.behavior.json`);
if (!fs.existsSync(behaviorPath)) throw new Error('Pass a generated visual game project.');
const keepBehavior = process.argv.includes('--keep');
const require = createRequire(import.meta.url);
const { validate } = require('../../packages/create-maverick/lib/project.cjs');
const backups = new Map();
function replace(relative, source) {
  const target = path.join(project, relative);
  backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  fs.copyFileSync(path.join(repo, source), target);
}
for (const name of ['behavior-studio.js', 'behavior-studio.html', 'behavior-project.mjs', 'behavior-graph.mjs',
  'ide-service.mjs', 'managed-project.mjs', 'ide-service.cjs', 'ide-definition.cjs', 'play-debug.cjs', 'play-breakpoints.mjs', 'ide-code-wiring.cjs', 'ide-export.cjs'])
  replace(`tools/editor/${name}`, `packages/create-maverick/template/tools/editor/${name}`);
replace('tools/project.cjs', 'packages/create-maverick/lib/project.cjs');
const original = fs.readFileSync(behaviorPath);
const files = [];
function collect(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(path.join(directory, entry.name), relative);
    else if (entry.isFile()) files.push({ path: relative, base64: fs.readFileSync(path.join(directory, entry.name)).toString('base64') });
  }
}
collect(path.join(project, 'src/content'), 'src/content');
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(project, 'maverick.project.json')).toString('base64') });
const vite = await import(pathToFileURL(path.join(project, 'node_modules/vite/dist/node/index.js')).href);
const { maverickIdeService } = require(path.join(project, 'tools/editor/ide-service.cjs'));
const server = await vite.createServer({ root: project, configFile: false, plugins: [maverickIdeService()],
  cacheDir: path.join(repo, '.artifacts', `timeline-vite-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(binary, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `timeline-chromium-${process.pid}`)}`, 'about:blank'],
{ windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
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
  await send('Page.navigate', { url: `${origin}/tools/editor/behavior-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const result = await Promise.race([evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('timeline-qa', { create: true });
    async function write(relative, base64) {
      const parts = relative.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const handle = await current.getFileHandle(parts.at(-1), { create: true });
      const writable = await handle.createWritable();
      await writable.write(Uint8Array.from(atob(base64), char => char.charCodeAt(0))); await writable.close();
    }
    for (const file of ${JSON.stringify(files)}) await write(file.path, file.base64);
    window.showDirectoryPicker = async () => folder;
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => { const response = await nativeFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) {
        const bundle = JSON.parse(options.body);
        for (const item of bundle.writes) await write(item.path, item.contentBase64);
        await write('maverick.project.json', btoa(JSON.stringify(bundle.index, null, 2) + '\\n'));
      }
      return response; };
    const wait = async fragment => { for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes(fragment); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    const change = (control, value) => { control.value = value; control.dispatchEvent(new Event('change', { bubbles: true })); };
    document.getElementById('open').click(); await wait(${JSON.stringify(`Opened ${index.projectId}`)});
    change(document.getElementById('behaviors'), ${JSON.stringify(behaviorId)});
    await wait(${JSON.stringify(`Opened behavior ${behaviorId}`)});
    change(document.getElementById('scenes'), ${JSON.stringify(sceneId)});
    const initialTimelines = document.querySelectorAll('#timelines .card').length;
    document.getElementById('add-timeline').click();
    const timeline = document.querySelector('#timelines .card:last-child');
    if (!timeline) return { status: document.getElementById('status').textContent };
    const created = timeline.querySelector('input').value;
    document.getElementById('undo').click();
    const undone = document.querySelectorAll('#timelines .card').length;
    document.getElementById('redo').click();
    const redone = document.querySelectorAll('#timelines .card').length;
    const jump = [...document.querySelectorAll('#rules .card button')].find(node => node.textContent.startsWith('jump ·'));
    jump.click();
    document.querySelector('#inspector > button:last-child').click();
    const actions = [...document.querySelectorAll('#inspector [data-node-kind="action"]')];
    change(actions.at(-1).querySelector('select'), 'play-timeline');
    document.getElementById('simulate').click();
    change(document.getElementById('trace-phase'), 'just-pressed');
    document.getElementById('trace-input').value = 'jump'; document.getElementById('trigger-input').click();
    document.getElementById('step').click();
    const trace = document.getElementById('trace').textContent;
    document.getElementById('save-local').click(); await wait('checked and reopened');
    let gridActions = null;
    if ([...document.getElementById('behaviors').options].some(option => option.value === 'market-rules')) {
      change(document.getElementById('behaviors'), 'market-rules');
      await wait('Opened behavior market-rules');
      gridActions = [...document.querySelectorAll('.graph-node.action')].map(node => node.textContent);
      document.getElementById('save-local').click(); await wait('checked and reopened');
    }
    return { created, initialTimelines, undone, redone, trace, gridActions, saved: document.getElementById('status').textContent,
      reopened: document.querySelector('#timelines .card input')?.value ?? '' };
  })()`), new Promise(resolve => setTimeout(() => resolve({ timedOut: true }), 25000))]);
  if (result?.timedOut) throw new Error(`Timeline browser journey timed out: ${JSON.stringify({ exceptions, status: await evaluate('document.getElementById("status").textContent') })}`);
  assert.match(result.created, /timeline-1/); assert.equal(result.undone, result.initialTimelines); assert.equal(result.redone, result.initialTimelines + 1);
  assert.match(result.trace, /Timeline hero.x =/); assert.match(result.saved, /checked and reopened/);
  if (!result.gridActions) assert.match(result.reopened, /timeline-1/);
  else { assert.ok(result.gridActions.some(value => value.includes('grid step: hero'))); assert.ok(result.gridActions.some(value => value.includes('interact: hero'))); }
  const saved = JSON.parse(fs.readFileSync(behaviorPath, 'utf8'));
  assert.ok(saved.timelines.some(timeline => timeline.id === 'timeline-1' && timeline.tracks[0].object === 'hero'));
  if (!starter) assert.ok(saved.rules.find(rule => rule.id === 'jump').actions.some(action => action.kind === 'play-animation'));
  assert.equal(saved.rules.find(rule => rule.id === 'jump').actions.at(-1).kind, 'play-timeline');
  validate(project); assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, result, exceptions }));
} finally {
  if (!keepBehavior) fs.writeFileSync(behaviorPath, original);
  for (const [target, bytes] of backups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
