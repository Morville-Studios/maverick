import { sceneEditorFiles } from './editor-files.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.resolve(repo, process.argv[2] ?? '.artifacts/mixed-v6-qa-36072');
if (!root.startsWith(path.join(repo, '.artifacts') + path.sep) || !fs.existsSync(path.join(root, 'maverick.project.json'))) throw new Error('Pass a generated v6 project in .artifacts.');
const behaviorPath = path.join(root, 'src/content/behaviors/mixed-rules.behavior.json');
const originalBehavior = fs.readFileSync(behaviorPath);
const sceneScriptPath = path.join(root, 'src/content/scenes/StarterScene.ts');
const originalSceneScript = fs.readFileSync(sceneScriptPath);
const editorBackups = new Map();
for (const name of ['behavior-studio.js', 'behavior-timeline.mjs', 'behavior-studio.html', ...sceneEditorFiles, 'index.html', 'scene-hierarchy.mjs']) {
  const target = path.join(root, 'tools/editor', name);
  editorBackups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
  let source = fs.readFileSync(path.join(repo, 'packages/create-maverick/template/tools/editor', name), 'utf8');
  if (name === 'index.html') source = source.replace('__MAVERICK_PROJECT_ID__', JSON.stringify('mixed-v6-qa'));
  fs.writeFileSync(target, source);
}
const files = [];
function collect(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(path.join(directory, entry.name), relative);
    else if (entry.isFile()) files.push({ path: relative, base64: fs.readFileSync(path.join(directory, entry.name)).toString('base64') });
  }
}
collect(path.join(root, 'src'), 'src');
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(root, 'maverick.project.json')).toString('base64') });
const vite = await import(pathToFileURL(path.join(root, 'node_modules/vite/dist/node/index.js')).href);
const server = await vite.createServer({ root, configFile: path.join(root, 'vite.config.cjs'),
  cacheDir: path.join(repo, '.artifacts', `behavior-vite-cache-${process.pid}`), optimizeDeps: { force: true },
  server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const browserVersion = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const browserPath = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, browserVersion, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(browserPath, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `behavior-graph-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let browserErrors = '';
browser.stderr.on('data', chunk => { browserErrors += chunk.toString(); });
let targets;
for (let attempt = 0; attempt < 100; attempt++) {
  try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; }
  catch { if (browser.exitCode !== null) break; await new Promise(resolve => setTimeout(resolve, 100)); }
}
if (!targets) throw new Error(`Browser did not start: ${browserErrors.slice(-800)}`);
const target = targets.find(item => item.type === 'page');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), exceptions = [];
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
  const result = await evaluate(`(async () => {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle('behavior-graph-qa', { create: true });
    const bytes = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));
    async function write(relative, data) {
      const parts = relative.split('/'); let current = folder;
      for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
      const file = await current.getFileHandle(parts.at(-1), { create: true });
      const writable = await file.createWritable(); await writable.write(bytes(data)); await writable.close();
    }
    for (const file of ${JSON.stringify(files)}) await write(file.path, file.base64);
    window.showDirectoryPicker = async () => folder;
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => {
      const response = await originalFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) {
        const bundle = JSON.parse(options.body);
        for (const item of bundle.writes) await write(item.path, item.contentBase64);
      }
      return response;
    };
    const wait = async predicate => { for (let i = 0; i < 200 && !predicate(); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    document.getElementById('open').click();
    await wait(() => document.getElementById('status').textContent.includes('Opened mixed-v6-qa.'));
    document.getElementById('behaviors').value = 'mixed-rules';
    document.getElementById('behaviors').dispatchEvent(new Event('change', { bubbles: true }));
    await wait(() => document.querySelectorAll('.graph-node').length > 0);
    const before = [...document.querySelectorAll('.graph-node')].map(node => node.textContent);
    const addAction = document.querySelector('.graph-palette button:nth-child(2)');
    if (!addAction) return { opened: document.getElementById('status').textContent, behaviors: document.getElementById('behaviors').innerHTML, graph: document.getElementById('graph').textContent, source: document.getElementById('source').textContent, rules: document.getElementById('rules').textContent, before };
    addAction.click();
    const after = [...document.querySelectorAll('.graph-node')].map(node => node.textContent);
    document.getElementById('undo').click();
    const undone = [...document.querySelectorAll('.graph-node')].map(node => node.textContent);
    document.getElementById('redo').click();
    const redone = [...document.querySelectorAll('.graph-node')].map(node => node.textContent);
    document.getElementById('undo').click();
    document.getElementById('simulate').click();
    document.getElementById('signal').value = 'code-award';
    document.getElementById('emit').click();
    const matched = document.querySelector('.graph-rule.matched')?.dataset.ruleId;
    const trace = document.getElementById('trace').textContent;
    document.getElementById('save-local').click();
    await wait(() => document.getElementById('status').textContent.includes('checked and reopened'));
    return { before, after, undone, redone, matched, trace, status: document.getElementById('status').textContent };
  })()`);
  assert.equal(result.before.length, 2, JSON.stringify(result));
  assert.equal(result.after.length, 3);
  assert.equal(result.undone.length, 2);
  assert.equal(result.redone.length, 3);
  assert.equal(result.matched, 'code-award', JSON.stringify({ result, exceptions }));
  assert.match(result.trace, /Emitted code-award/);
  assert.match(result.status, /checked and reopened/);
  const saved = JSON.parse(fs.readFileSync(path.join(root, 'src/content/behaviors/mixed-rules.behavior.json'), 'utf8'));
  assert.equal(saved.rules[0].actions.length, 1);
  await send('Page.navigate', { url: `${origin}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const play = await evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('behavior-graph-qa');
    window.showDirectoryPicker = async () => folder;
    document.getElementById('btn-open-project').click();
    const wait = async text => { for (let i = 0; i < 200 && !document.getElementById('editor-status').textContent.includes(text); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    await wait('Opened starter');
    const cycles = [];
    for (let i = 0; i < 3; i++) {
      document.getElementById('btn-play').click(); await wait('Playing saved scene');
      cycles.push({ playing: document.getElementById('editor-status').textContent, canvas: document.querySelectorAll('#play-root canvas').length, inspector: document.getElementById('play-inspector').textContent.slice(0, 120) });
      document.getElementById('btn-play').click(); await wait('Returned to Edit mode');
      cycles[i].stopped = document.querySelectorAll('#play-root canvas').length;
    }
    return cycles;
  })()`);
  assert.equal(play.length, 3);
  for (const cycle of play) { assert.match(cycle.playing, /Playing saved scene/); assert.equal(cycle.canvas, 1); assert.equal(cycle.stopped, 0); }
  await send('Page.navigate', { url: `${origin}/tools/editor/code-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const code = await evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('behavior-graph-qa');
    window.showDirectoryPicker = async () => folder;
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, options) => {
      const response = await originalFetch(input, options);
      if (String(input).endsWith('/__maverick/ide/apply') && response.ok) {
        const bundle = JSON.parse(options.body);
        for (const item of bundle.writes) {
          const parts = item.path.split('/'); let current = folder;
          for (const part of parts.slice(0, -1)) current = await current.getDirectoryHandle(part, { create: true });
          const handle = await current.getFileHandle(parts.at(-1), { create: true });
          const writable = await handle.createWritable();
          await writable.write(Uint8Array.from(atob(item.contentBase64), char => char.charCodeAt(0)));
          await writable.close();
        }
      }
      return response;
    };
    document.getElementById('open').click();
    for (let i = 0; i < 200 && !document.getElementById('status').textContent.includes('authored TypeScript files'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    document.getElementById('files').value = 'src/main.ts';
    document.getElementById('files').dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 100 && document.getElementById('path').textContent !== 'src/main.ts'; i++) await new Promise(resolve => setTimeout(resolve, 100));
    const source = document.getElementById('source');
    const position = source.value.lastIndexOf('MyGame') + 2;
    source.setSelectionRange(position, position);
    document.getElementById('definition').click();
    for (let i = 0; i < 200 && !document.getElementById('status').textContent.startsWith('Definition:'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const definition = { status: document.getElementById('status').textContent, path: document.getElementById('path').textContent, backEnabled: !document.getElementById('back').disabled };
    document.getElementById('back').click();
    for (let i = 0; i < 100 && document.getElementById('path').textContent !== 'src/main.ts'; i++) await new Promise(resolve => setTimeout(resolve, 100));
    const backPath = document.getElementById('path').textContent;
    document.getElementById('files').value = 'src/content/scenes/StarterScene.ts';
    document.getElementById('files').dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 100 && document.getElementById('path').textContent !== 'src/content/scenes/StarterScene.ts'; i++) await new Promise(resolve => setTimeout(resolve, 100));
    document.getElementById('wire-action').value = 'right';
    document.getElementById('wire-insert').click();
    for (let i = 0; i < 100 && !document.getElementById('status').textContent.includes('Staged right'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const staged = document.getElementById('status').textContent;
    const sourceWithHook = document.getElementById('source').value;
    return { definition, backPath, staged, hook: sourceWithHook.includes('isActionJustPressed("right")') };
  })()`);
  assert.match(code.definition.status, /Definition: src\/game\/MyGame\.ts/);
  assert.equal(code.definition.path, 'src/game/MyGame.ts');
  assert.equal(code.definition.backEnabled, true);
  assert.equal(code.backPath, 'src/main.ts');
  assert.match(code.staged, /Staged right/);
  assert.equal(code.hook, true);
  await evaluate(`document.getElementById('export').click()`);
  for (let i = 0; i < 200 && !fs.readFileSync(sceneScriptPath, 'utf8').includes('isActionJustPressed("right")'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.match(fs.readFileSync(sceneScriptPath, 'utf8'), /isActionJustPressed\("right"\)/);
  await new Promise(resolve => setTimeout(resolve, 500));
  await send('Page.navigate', { url: `${origin}/tools/editor/code-studio.html?path=src%2Fcontent%2Fscenes%2FStarterScene.ts` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const reopenedCode = await evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('behavior-graph-qa');
    window.showDirectoryPicker = async () => folder;
    document.getElementById('open').click();
    for (let i = 0; i < 100 && document.getElementById('path').textContent !== 'src/content/scenes/StarterScene.ts'; i++) await new Promise(resolve => setTimeout(resolve, 100));
    const build = [...document.querySelectorAll('#ide-gates button')].find(button => button.textContent === 'Build');
    build?.click();
    for (let i = 0; i < 300 && !document.getElementById('ide-gate-output').textContent.includes('built in'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    return { path: document.getElementById('path').textContent, hasHook: document.getElementById('source').value.includes('isActionJustPressed("right")'), build: document.getElementById('ide-gate-output').textContent.slice(-500) };
  })()`);
  assert.equal(reopenedCode.path, 'src/content/scenes/StarterScene.ts');
  assert.equal(reopenedCode.hasHook, true);
  assert.match(reopenedCode.build, /built in/);
  await send('Page.navigate', { url: `${origin}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const liveTrace = await evaluate(`(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('behavior-graph-qa');
    window.showDirectoryPicker = async () => folder;
    const frame = document.createElement('iframe'); frame.src = './behavior-studio.html'; frame.style.display = 'none'; document.body.append(frame);
    await new Promise(resolve => { frame.onload = resolve; });
    const studio = frame.contentWindow, body = studio.document;
    studio.showDirectoryPicker = async () => folder;
    body.getElementById('open').click();
    for (let i = 0; i < 100 && !body.getElementById('status').textContent.includes('Opened mixed-v6-qa'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    body.getElementById('behaviors').value = 'mixed-rules'; body.getElementById('behaviors').dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 100 && !body.querySelector('.graph-rule'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    document.getElementById('btn-open-project').click();
    for (let i = 0; i < 100 && !document.getElementById('editor-status').textContent.includes('Opened starter'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    document.getElementById('btn-play').click();
    for (let i = 0; i < 100 && !document.getElementById('editor-status').textContent.includes('Playing saved scene'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const canvas = document.querySelector('#play-root canvas'); canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    for (let i = 0; i < 100 && !body.querySelector('.graph-rule.matched'); i++) await new Promise(resolve => setTimeout(resolve, 100));
    const matched = body.querySelector('.graph-rule.matched')?.dataset.ruleId;
    const trace = body.getElementById('trace').textContent;
    const inspector = document.getElementById('play-inspector').textContent;
    canvas.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true }));
    document.getElementById('btn-play').click();
    frame.remove();
    return { matched, trace, inspector };
  })()`);
  assert.equal(liveTrace.matched, 'code-award', JSON.stringify({ liveTrace, exceptions }));
  assert.match(liveTrace.trace, /Hosted Play matched code-award/);
  assert.match(liveTrace.inspector, /code-award/);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, result, play, code, reopenedCode, liveTrace, exceptions }));
} finally {
  fs.writeFileSync(behaviorPath, originalBehavior);
  fs.writeFileSync(sceneScriptPath, originalSceneScript);
  for (const [target, bytes] of editorBackups) if (bytes) fs.writeFileSync(target, bytes); else fs.unlinkSync(target);
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
