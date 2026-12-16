import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.resolve(repo, process.argv[2] ?? '.artifacts/ide-workspace-qa');
const exportOnly = process.argv.includes('--export-only');
if (!root.startsWith(path.join(repo, '.artifacts') + path.sep) || !fs.existsSync(path.join(root, 'maverick.project.json'))) throw new Error('Pass a generated project in .artifacts.');
const files = [];
function collect(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(path.join(directory, entry.name), relative);
    else if (entry.isFile()) files.push({ path: `src/content/${relative}`, base64: fs.readFileSync(path.join(directory, entry.name)).toString('base64') });
  }
}
collect(path.join(root, 'src/content'));
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(root, 'maverick.project.json')).toString('base64') });
const vite = await import(pathToFileURL(path.join(root, 'node_modules/vite/dist/node/index.js')).href);
const server = await vite.createServer({ root, configFile: path.join(root, 'vite.config.cjs'), server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const browserVersion = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const browserPath = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, browserVersion, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(browserPath, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `ide-workspace-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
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
const downloads = path.join(repo, '.artifacts', `ide-workspace-downloads-${process.pid}`);
fs.mkdirSync(downloads, { recursive: true });
try {
  await send('Runtime.enable'); await send('Page.enable');
  const download = await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
  if (download.error) throw new Error(`Browser downloads unavailable: ${download.error.message}`);
  await send('Page.navigate', { url: `${origin}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const opened = await evaluate(`(async () => {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle('ide-workspace-qa', { create: true });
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
    document.getElementById('btn-open-project').click();
    for (let i = 0; i < 200 && document.getElementById('btn-save-local').disabled; i++) await new Promise(resolve => setTimeout(resolve, 100));
    return { project: document.getElementById('project-name').textContent,
      scene: document.getElementById('project-scenes').value,
      x: document.getElementById('ins-x').value,
      save: !document.getElementById('btn-save-local').disabled,
      export: !document.getElementById('btn-export-web').disabled,
      status: document.getElementById('editor-status').textContent };
  })()`);
  assert.equal(opened.project, exportOnly ? JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8')).projectId : 'ide-workspace-qa', JSON.stringify(opened));
  if (exportOnly) {
    assert.equal(opened.export, true, JSON.stringify(opened));
    const exported = await evaluate(`(async () => {
      document.getElementById('btn-export-web').click();
      for (let i = 0; i < 300; i++) {
        const output = document.getElementById('ide-check-output').textContent;
        if (output.includes('exported as a ZIP') || output.includes('error')) break;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return document.getElementById('ide-check-output').textContent;
    })()`);
    assert.match(exported, /exported as a ZIP/);
    const zip = path.join(downloads, `${opened.project}-web.zip`);
    for (let i = 0; i < 100 && !fs.existsSync(zip); i++) await new Promise(resolve => setTimeout(resolve, 100));
    assert.ok(fs.existsSync(zip), 'Browser did not download the exported ZIP');
    assert.equal(fs.readFileSync(zip).readUInt32LE(0), 0x04034b50);
    assert.deepEqual(exceptions, []);
    console.log(JSON.stringify({ opened, exported, zip, exceptions }));
  } else {
  assert.equal(opened.x, '320');
  assert.equal(opened.save, true); assert.equal(opened.export, true);
  const saved = await evaluate(`(async () => {
    const x = document.getElementById('ins-x'); x.value = '350'; x.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('btn-save-local').click();
    for (let i = 0; i < 200; i++) {
      if (document.getElementById('editor-status').textContent.includes('Saved starter')) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return { status: document.getElementById('editor-status').textContent, x: document.getElementById('ins-x').value };
  })()`);
  assert.match(saved.status, /Saved starter/); assert.equal(saved.x, '350');
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'src/content/scenes/starter.scene.json'))).elements[0].pos.x, 350);
  const hierarchy = await evaluate(`(async () => {
    const wait = async needle => { for (let i = 0; i < 200 && !document.getElementById('editor-status').textContent.includes(needle); i++) await new Promise(resolve => setTimeout(resolve, 100)); };
    document.getElementById('managed-object').value = 'marker';
    document.getElementById('add-managed-object').click();
    const names = [...document.querySelectorAll('#hierarchy li')].map(item => item.textContent);
    const parent = document.getElementById('ins-parent'); parent.value = 'marker'; parent.dispatchEvent(new Event('change', { bubbles: true }));
    const nested = [...document.querySelectorAll('#hierarchy li')].map(item => ({ text: item.textContent, padding: item.style.paddingLeft }));
    document.querySelector('#hierarchy li').click();
    document.querySelectorAll('#hierarchy li')[1].dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));
    const selected = document.getElementById('selection-count').textContent;
    document.querySelector('[data-align="x-start"]').click();
    document.getElementById('btn-hide').click();
    const hidden = [...document.querySelectorAll('#hierarchy li')].map(item => item.classList.contains('hidden-object'));
    document.getElementById('btn-lock').click();
    const locked = document.getElementById('btn-lock').textContent;
    document.getElementById('btn-lock').click();
    document.getElementById('btn-hide').click();
    document.getElementById('btn-save-local').click(); await wait('Saved starter');
    return { names, nested, selected, hidden, locked, status: document.getElementById('editor-status').textContent };
  })()`);
  assert.equal(hierarchy.names.length, 2, JSON.stringify(hierarchy));
  assert.deepEqual(hierarchy.nested.map(item => item.padding), ['10px', '24px']);
  assert.match(hierarchy.selected, /2 selected/);
  assert.deepEqual(hierarchy.hidden, [true, true]);
  assert.equal(hierarchy.locked, 'Unlock Selected');
  assert.match(hierarchy.status, /Saved starter/);
  const hierarchySaved = JSON.parse(fs.readFileSync(path.join(root, 'src/content/scenes/starter.scene.json'), 'utf8'));
  assert.equal(hierarchySaved.elements.length, 2);
  assert.equal(hierarchySaved.elements[1].parent, 'marker');
  assert.equal(hierarchySaved.elements[1].pos.x, 0);
  const reopenedHierarchy = await evaluate(`(async () => {
    document.getElementById('project-scenes').dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...document.querySelectorAll('#hierarchy li')].map(item => ({ text: item.textContent, padding: item.style.paddingLeft }));
  })()`);
  assert.deepEqual(reopenedHierarchy.map(item => item.padding), ['10px', '24px']);
  const exported = await evaluate(`(async () => {
    document.getElementById('btn-export-web').click();
    for (let i = 0; i < 300; i++) {
      const output = document.getElementById('ide-check-output').textContent;
      if (output.includes('exported as a ZIP') || output.includes('error')) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return { output: document.getElementById('ide-check-output').textContent, status: document.getElementById('editor-status').textContent };
  })()`);
  assert.match(exported.output, /exported as a ZIP/, JSON.stringify(exported));
  const zip = path.join(downloads, 'ide-workspace-qa-web.zip');
  for (let i = 0; i < 100 && !fs.existsSync(zip); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.ok(fs.existsSync(zip), 'Browser did not download the exported ZIP');
  assert.equal(fs.readFileSync(zip).readUInt32LE(0), 0x04034b50);
  const errorFile = path.join(root, 'src/content/systems/qa-invalid.ts');
  fs.writeFileSync(errorFile, "const invalidNumber: number = 'bad';\n");
  let diagnostic;
  try {
    diagnostic = await evaluate(`(async () => {
      document.querySelector('[data-ide-check="typecheck"]').click();
      for (let i = 0; i < 200; i++) {
        if (document.querySelector('#ide-check-output a')) break;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return { text: document.getElementById('ide-check-output').textContent.slice(0, 500),
        link: document.querySelector('#ide-check-output a')?.getAttribute('href') };
    })()`);
    assert.match(diagnostic.text, /TS2322/);
    assert.match(diagnostic.link ?? '', /code-studio\.html\?path=src%2Fcontent%2Fsystems%2Fqa-invalid\.ts/);
  } finally { fs.unlinkSync(errorFile); }
  const recovered = await evaluate(`(async () => {
    document.getElementById('btn-recover').click();
    for (let i = 0; i < 100; i++) {
      if (document.getElementById('editor-status').textContent.includes('Recovered')) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return { status: document.getElementById('editor-status').textContent, output: document.getElementById('ide-check-output').textContent };
  })()`);
  assert.match(recovered.status, /Recovered ide-workspace-qa/);
  assert.match(recovered.output, /recovery complete/i);
  assert.deepEqual(exceptions, []);
  console.log(JSON.stringify({ origin, opened, saved, hierarchy, reopenedHierarchy, exported, zip, diagnostic, recovered, exceptions }));
  }
} finally {
  socket.close(); browser.kill(); server.httpServer.closeAllConnections();
  await Promise.race([server.close(), new Promise(resolve => setTimeout(resolve, 2000))]);
}
