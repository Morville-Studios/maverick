import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const repo = process.cwd(), source = path.join(repo, 'examples/management');
const root = fs.mkdtempSync(path.join(repo, '.artifacts/lighting-authoring-'));
fs.cpSync(source, root, { recursive: true, filter: value => !['node_modules', 'dist'].includes(path.basename(value)) });
const files = [];
function collect(dir, prefix) { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name), relative = `${prefix}/${entry.name}`; if (entry.isDirectory()) collect(full, relative); else files.push({ path: relative, base64: fs.readFileSync(full).toString('base64') }); } }
collect(path.join(root, 'src/content'), 'src/content');
files.push({ path: 'maverick.project.json', base64: fs.readFileSync(path.join(root, 'maverick.project.json')).toString('base64') });
const vite = await import(pathToFileURL(path.join(source, 'node_modules/vite/dist/node/index.js')).href);
const require = createRequire(import.meta.url), { maverickIdeService } = require(path.join(root, 'tools/editor/ide-service.cjs'));
const server = await vite.createServer({ root, configFile: false, plugins: [maverickIdeService()], resolve: { alias: { '@morvillestudios/maverick': path.join(repo, 'dist/browser/index.js') } }, server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const browserRoot = path.join(process.env.USERPROFILE, 'AppData/Local/ms-playwright');
const version = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, version, 'chrome-headless-shell-win64/chrome-headless-shell.exe');
const browser = spawn(binary, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-proxy-server', '--remote-debugging-port=9233', `--user-data-dir=${path.join(root, 'browser')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let targets;
for (let i = 0; i < 100; i++) { try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; } catch { await new Promise(resolve => setTimeout(resolve, 100)); } }
if (!targets) throw new Error('Chromium did not start.');
const socket = new WebSocket(targets.find(item => item.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0; const pending = new Map(), errors = [];
socket.onmessage = event => { const message = JSON.parse(event.data); if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text); if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.httpServer.address().port}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 600));
  const response = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('lighting-qa',{create:true});
    async function write(path,base64){const parts=path.split('/');let dir=folder;for(const part of parts.slice(0,-1))dir=await dir.getDirectoryHandle(part,{create:true});const out=await(await dir.getFileHandle(parts.at(-1),{create:true})).createWritable();await out.write(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)));await out.close();}
    for(const file of ${JSON.stringify(files)})await write(file.path,file.base64);
    window.showDirectoryPicker=async()=>folder;
    const native=window.fetch.bind(window);window.fetch=async(input,options)=>{const response=await native(input,options);if(String(input).endsWith('/apply')&&response.ok){const bundle=JSON.parse(options.body);for(const item of bundle.writes)await write(item.path,item.contentBase64);await write('maverick.project.json',btoa(unescape(encodeURIComponent(JSON.stringify(bundle.index,null,2)+'\\n'))));}return response;};
    const status=document.getElementById('editor-status');async function wait(text){for(let i=0;i<200;i++){if(status.textContent.includes(text))return;await new Promise(r=>setTimeout(r,50));}throw Error('Timeout: '+status.textContent);}
    document.getElementById('btn-open-project').click();await wait('Opened starter');
    for(let i=0;i<200&&document.getElementById('btn-save-local').disabled;i++)await new Promise(r=>setTimeout(r,50));
    if(document.getElementById('btn-save-local').disabled)throw Error('Local save service unavailable: '+status.textContent);
    document.getElementById('light-id').value='streetlamp';document.getElementById('light-x').value='260';document.getElementById('light-y').value='150';document.getElementById('light-radius').value='75';document.getElementById('light-save').click();await wait('Updated light streetlamp');
    document.getElementById('btn-undo').click();document.getElementById('btn-redo').click();
    document.getElementById('btn-save-local').click();await wait('Saved starter');
    document.getElementById('btn-open-project').click();await wait('Opened starter');
    const select=document.getElementById('light-id');select.value='streetlamp';select.dispatchEvent(new Event('change'));
    const savedLight={id:select.value,x:document.getElementById('light-x').value,radius:document.getElementById('light-radius').value};
    document.getElementById('btn-play').click();await wait('Playing saved scene');await new Promise(r=>setTimeout(r,500));
    const profile=document.getElementById('play-profile').textContent;
    const sourceLink=document.querySelector('#play-profile a')?.getAttribute('href');
    const breakpoint=document.getElementById('play-break-scene'); breakpoint.value='starter'; await wait('Paused after scene starter update');
    const breakpointStatus=status.textContent; await new Promise(r=>setTimeout(r,250));
    const count=()=>Number(/scene:starter update:.*?\\((\\d+) samples\\)/.exec(document.getElementById('play-profile').textContent)?.[1] ?? -1);
    const beforeStep=count(); document.getElementById('btn-step').click();await wait('Stepped 1 fixed frame');const afterStep=count();
    breakpoint.value='';document.getElementById('btn-pause').click();await wait('Play mode resumed');
    document.getElementById('btn-play').click();await wait('Returned to Edit mode');
    return {...savedLight,profile,sourceLink,breakpointStatus,beforeStep,afterStep,cleared:document.getElementById('play-profile').textContent};
  })()` });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  assert.equal(response.result.result.value.id, 'streetlamp'); assert.equal(response.result.result.value.x, '260'); assert.equal(response.result.result.value.radius, '75');
  assert.match(response.result.result.value.profile, /frame: avg/); assert.match(response.result.result.value.profile, /scene:starter update/);
  assert.match(response.result.result.value.breakpointStatus, /Paused after scene starter update/);
  assert.ok(response.result.result.value.beforeStep > 0); assert.equal(response.result.result.value.afterStep, response.result.result.value.beforeStep + 1);
  assert.match(response.result.result.value.sourceLink, /code-studio\.html\?path=/); assert.equal(response.result.result.value.cleared, '');
  const saved = JSON.parse(fs.readFileSync(path.join(root, 'src/content/scenes/starter.scene.json'), 'utf8'));
  assert.equal(saved.metadata.maverickLighting.lights.find(light => light.id === 'streetlamp').radius, 75);
  require(path.join(root, 'tools/project.cjs')).validate(root); assert.deepEqual(errors, []);
  await send('Page.navigate', { url: `http://127.0.0.1:${server.httpServer.address().port}/tools/editor/ui-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 600));
  const ui = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('lighting-qa'); window.showDirectoryPicker=async()=>folder;
    async function write(path,base64){const parts=path.split('/');let dir=folder;for(const part of parts.slice(0,-1))dir=await dir.getDirectoryHandle(part,{create:true});const out=await(await dir.getFileHandle(parts.at(-1),{create:true})).createWritable();await out.write(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)));await out.close();}
    const native=window.fetch.bind(window);window.fetch=async(input,options)=>{const response=await native(input,options);if(String(input).endsWith('/apply')&&response.ok){const bundle=JSON.parse(options.body);for(const item of bundle.writes)await write(item.path,item.contentBase64);await write('maverick.project.json',btoa(unescape(encodeURIComponent(JSON.stringify(bundle.index,null,2)+'\\n'))));}return response;};
    const status=document.getElementById('status');async function wait(text){for(let i=0;i<200;i++){if(status.textContent.includes(text))return;await new Promise(r=>setTimeout(r,50));}throw Error('Timeout: '+status.textContent);}
    document.getElementById('open').click();await wait('Opened management');
    const layouts=document.getElementById('layouts');layouts.value='inventory';layouts.dispatchEvent(new Event('change'));await wait('Opened UI layout inventory');
    const modal=document.getElementById('layout-modal');if(!modal.checked)throw Error('Modal setting missing');modal.checked=false;modal.dispatchEvent(new Event('change'));modal.checked=true;modal.dispatchEvent(new Event('change'));
    document.getElementById('save').click();await wait('Saved ui:inventory');
    document.getElementById('preview').click();await wait('Previewing ui:inventory');
    const accessible=!!document.querySelector('#preview-root [role=dialog] button');
    const width=document.getElementById('preview-width');width.value='800';width.dispatchEvent(new Event('change'));await wait('Preview resized');
    return {accessible,canvasWidth:document.querySelector('#preview-root canvas').width,status:status.textContent};
  })()` });
  if (ui.result?.exceptionDetails) throw new Error(ui.result.exceptionDetails.exception?.description ?? ui.result.exceptionDetails.text);
  assert.deepEqual(ui.result.result.value, { accessible: true, canvasWidth: 800, status: 'Preview resized to 800 × 360.' });
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'src/content/ui/inventory.ui.json'), 'utf8')).modal, true);
  await send('Page.navigate', { url: `http://127.0.0.1:${server.httpServer.address().port}/tools/editor/code-studio.html` });
  await new Promise(resolve => setTimeout(resolve, 500));
  const code = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('lighting-qa');window.showDirectoryPicker=async()=>folder;
    const status=document.getElementById('status'); async function wait(text){for(let i=0;i<200;i++){if(status.textContent.includes(text))return;await new Promise(r=>setTimeout(r,50));}throw Error('Timeout: '+status.textContent);}
    document.getElementById('open').click();await wait('Opened management');const files=document.getElementById('files');files.value='src/content/scenes/StarterScene.ts';files.dispatchEvent(new Event('change'));await wait('Opened src/content/scenes/StarterScene.ts');
    const button=document.getElementById('scene-breakpoint');if(button.disabled)throw Error('Scene breakpoint unavailable');button.click();return {status:status.textContent,text:button.textContent};
  })()` });
  if (code.result?.exceptionDetails) throw new Error(code.result.exceptionDetails.exception?.description ?? code.result.exceptionDetails.text);
  assert.match(code.result.result.value.status, /pause at the frame boundary/); assert.equal(code.result.result.value.text, 'Clear scene update breakpoint');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.httpServer.address().port}/tools/editor/index.html` });
  await new Promise(resolve => setTimeout(resolve, 500));
  const debug = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('lighting-qa');window.showDirectoryPicker=async()=>folder;
    const status=document.getElementById('editor-status'); async function wait(text){for(let i=0;i<200;i++){if(status.textContent.includes(text))return;await new Promise(r=>setTimeout(r,50));}throw Error('Timeout: '+status.textContent);}
    document.getElementById('btn-open-project').click();await wait('Opened starter');
    for(let i=0;i<200&&document.getElementById('play-break-scene').value!=='starter';i++)await new Promise(r=>setTimeout(r,50));
    document.getElementById('btn-play').click();await wait('Paused after scene starter update');
    const result={breakpoint:document.getElementById('play-break-scene').value,status:status.textContent};document.getElementById('btn-play').click();return result;
  })()` });
  if (debug.result?.exceptionDetails) throw new Error(debug.result.exceptionDetails.exception?.description ?? debug.result.exceptionDetails.text);
  assert.deepEqual(debug.result.result.value, { breakpoint: 'starter', status: 'Paused after scene starter update.' });
  const lifecycle = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const {MyGame}=await import('/src/game/MyGame.ts'); const host=document.getElementById('maverick-accessibility'); document.getElementById('play-root').style.display='block';
    const target=document.createElement('div');document.body.append(target);const game=new MyGame(); game.mount(target);
    const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(100);host.querySelector('button').click();await wait(100);
    game.Viewport.resize(320,360);await wait(150);
    const compact=game.UI.has('hud-compact/save'), bounds=game.UI.get('hud-compact/save').bounds;
    game.unmount();const removed=host.children.length;game.mount(target);await wait(100);const remounted=host.querySelector('button')?.textContent;
    game.unmount();target.remove();return {compact,inside:bounds.x+bounds.width<=320,removed,remounted,final:host.children.length};
  })()` });
  if (lifecycle.result?.exceptionDetails) throw new Error(lifecycle.result.exceptionDetails.exception?.description ?? lifecycle.result.exceptionDetails.text);
  assert.deepEqual(lifecycle.result.result.value, { compact: true, inside: true, removed: 0, remounted: 'Start', final: 0 });
  assert.deepEqual(errors, []);
  console.log('Scene lighting, responsive modal UI and Code Studio scene breakpoint journeys passed.');
} finally { socket.close(); browser.kill(); server.httpServer.closeAllConnections(); await server.close(); }
