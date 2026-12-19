import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const repo = process.cwd(), require = createRequire(import.meta.url);
const root = fs.mkdtempSync(path.join(repo, '.artifacts', 'asset-workflow-'));
const game = path.join(root, 'game');
execFileSync(process.execPath, ['packages/create-maverick/bin/create-maverick.js', game, '--template', 'visual-game'], { cwd: repo });
// Point MAVERICK_VITE_MODULE at an installed Vite entry when it is not installed in the repository.
const vitePath = process.env.MAVERICK_VITE_MODULE ?? path.join(repo, 'node_modules/vite/dist/node/index.js');
const vite = await import(pathToFileURL(vitePath).href);
const { maverickIdeService } = require(path.join(game, 'tools/editor/ide-service.cjs'));
const server = await vite.createServer({ root: game, configFile: false, plugins: [maverickIdeService()], server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const files = [];
function collect(dir, prefix) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = `${prefix}/${entry.name}`, full = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(full, relative);
    else files.push({ path: relative, base64: fs.readFileSync(full).toString('base64') });
  }
}
collect(path.join(game, 'src/content'), 'src/content');
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(game, 'maverick.project.json')).toString('base64') });
const fixtures = [
  ['spritesheet', 'asset-qa-sheet', 'sheet.png', 'image/png', require('../../packages/create-maverick/test/png-fixture.cjs').makePng()],
  ['sound', 'asset-qa-sound', 'sound.wav', 'audio/wav', require('../../packages/create-maverick/test/wav-fixture.cjs').makeWav()],
  ['font', 'asset-qa-font', 'font.ttf', 'font/ttf', require('../../packages/create-maverick/test/ttf-fixture.cjs').makeTtf()],
].map(([kind,id,name,type,bytes]) => ({kind,id,name,type,base64: bytes.toString('base64')}));
const browserRoot = path.join(process.env.USERPROFILE, 'AppData/Local/ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64/chrome-headless-shell.exe');
const browser = spawn(binary, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233', `--user-data-dir=${path.join(root, 'browser')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let targets;
for (let i = 0; i < 100; i++) { try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; } catch { await new Promise(resolve => setTimeout(resolve, 100)); } }
if (!targets) throw new Error('Chromium did not start');
const socket = new WebSocket(targets.find(item => item.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0; const pending = new Map(), errors = [];
socket.onmessage = event => { const message = JSON.parse(event.data); if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text); if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.httpServer.address().port}/tools/editor/project-browser.html` });
  await new Promise(resolve => setTimeout(resolve, 700));
  const result = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('asset-qa', {create:true});
    async function write(path, base64) { const parts = path.split('/'); let dir = folder; for (const part of parts.slice(0,-1)) dir = await dir.getDirectoryHandle(part,{create:true}); const out = await (await dir.getFileHandle(parts.at(-1),{create:true})).createWritable(); await out.write(Uint8Array.from(atob(base64), c => c.charCodeAt(0))); await out.close(); }
    async function remove(path) { const parts = path.split('/'); let dir = folder; for (const part of parts.slice(0,-1)) dir = await dir.getDirectoryHandle(part); await dir.removeEntry(parts.at(-1)); }
    for (const file of ${JSON.stringify(files)}) await write(file.path,file.base64);
    window.showDirectoryPicker = async () => folder;
    const native = window.fetch.bind(window); window.fetch = async (input, options) => { const response = await native(input,options); if (String(input).endsWith('/apply') && response.ok) { const bundle = JSON.parse(options.body); for (const item of bundle.writes) await write(item.path,item.contentBase64); for (const item of bundle.deletes) await remove(item); await write('maverick.project.json',btoa(unescape(encodeURIComponent(JSON.stringify(bundle.index,null,2)+'\\n')))); } return response; };
    const status = document.getElementById('status');
    async function wait(text) { for (let i=0;i<200;i++) { if (status.textContent.includes(text)) return; if (status.classList.contains('error')) throw Error(status.textContent); await new Promise(r=>setTimeout(r,50)); } throw Error('Timeout: '+status.textContent); }
    document.getElementById('open-folder').click(); await wait('schema v6');
    for (const asset of ${JSON.stringify(fixtures)}) {
      const kind = document.getElementById('asset-kind'); kind.value=asset.kind; kind.dispatchEvent(new Event('change'));
      document.getElementById('asset-id').value=asset.id; document.getElementById('asset-license').value='In house';
      const transfer = new DataTransfer(); transfer.items.add(new File([Uint8Array.from(atob(asset.base64),c=>c.charCodeAt(0))],asset.name,{type:asset.type})); document.getElementById('asset-file').files=transfer.files;
      document.getElementById('import-asset').requestSubmit(); await wait('Saved '+asset.kind+'-'+asset.id+' to project.');
      const card = [...document.querySelectorAll('.resource')].find(x=>x.querySelector('h2').textContent===asset.kind+':'+asset.id);
      if (!card || !card.textContent.includes('In house')) throw Error('Missing asset metadata');
      window.prompt = () => 'archive/'+asset.name; card.querySelector('button').click(); await wait('Saved '+asset.kind+'-'+asset.id+'-move to project.');
    }
    document.getElementById('open-folder').click(); await wait('schema v6'); return document.getElementById('resources').textContent;
  })()` });
  if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description ?? result.result.exceptionDetails.text);
  for (const asset of fixtures) assert.match(result.result.result.value, new RegExp(`archive/${asset.name}`));
  require('../../packages/create-maverick/lib/project.cjs').validate(game);
  assert.deepEqual(errors, []);
  console.log(`Asset browser workflow passed: ${game}`);
} finally { socket.close(); browser.kill(); server.httpServer.closeAllConnections(); await server.close(); }
