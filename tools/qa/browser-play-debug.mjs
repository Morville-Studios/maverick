import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

const editor = path.resolve('tools/editor');
const project = path.resolve('examples/management');
const files = ['maverick.project.json', ...fs.readdirSync(path.join(project,'src'), { recursive:true })
  .filter(file => file.endsWith('.ts') || file.endsWith('.json'))
  .map(file => 'src/' + file.replaceAll('\\','/'))];
const sources = files.map(file => [file,fs.readFileSync(path.join(project,file),'utf8')]);
const server = http.createServer((request, response) => {
  const file = path.resolve(editor, new URL(request.url,'http://localhost').pathname.slice(1));
  if (!file.startsWith(editor + path.sep) || !/\.(?:html|css|m?js)$/.test(file) || !fs.existsSync(file)) {
    response.writeHead(404); response.end(); return;
  }
  response.writeHead(200, { 'content-type': file.endsWith('.html') ? 'text/html' : file.endsWith('.css') ? 'text/css' : 'text/javascript' });
  response.end(fs.readFileSync(file));
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
fs.mkdirSync('.artifacts',{recursive:true});
const profile = fs.mkdtempSync(path.resolve('.artifacts/play-debug-'));
const binary = process.env.MAVERICK_CHROMIUM_PATH ?? (process.platform === 'win32' ?
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome');
const child = spawn(binary,['--headless=new','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,
  'http://127.0.0.1:'+server.address().port+'/code-studio.html'],{ windowsHide:true,stdio:'ignore' });
let socket, failure;
child.on('error',error => { failure=error; });
try {
  const portFile = path.join(profile,'DevToolsActivePort');
  for(let i=0;i<100 && !failure && !fs.existsSync(portFile);i++)await wait(100);
  if(failure)throw failure;
  const port = parseInt(fs.readFileSync(portFile,'utf8'),10);
  let target;
  for (let i=0; i<100 && !target; i++) {
    const targets = await (await fetch('http://127.0.0.1:'+port+'/json')).json();
    target = targets.find(item=>item.type==='page' && item.url.endsWith('/code-studio.html'));
    if (!target) await wait(100);
  }
  if (!target) throw Error('No Code Studio target');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  for (let i=0;i<100;i++) {
    const ready=await new Promise(resolve=>{
      socket.onmessage=({data})=>resolve(JSON.parse(data).result?.result?.value);
      socket.send(JSON.stringify({id:2,method:'Runtime.evaluate',params:{expression:"typeof document.getElementById('open')?.onclick==='function'",returnByValue:true}}));
    });
    if(ready)break;
    await wait(100);
  }
  const result = await new Promise((resolve,reject)=>{
    const timeout = setTimeout(()=>reject(Error('Code Studio smoke timed out')),30000);
    socket.onmessage = ({data})=>{
      const message = JSON.parse(data);
      if(message.id!==1)return;
      clearTimeout(timeout);
      if(message.error || message.result.exceptionDetails)reject(Error(message.error?.message ?? message.result.exceptionDetails.exception.description));
      else resolve(message.result.result.value);
    };
    socket.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{
      expression:'('+exercise.toString()+')('+JSON.stringify(sources)+')',awaitPromise:true,returnByValue:true
    }}));
  });
  assert.deepEqual(result,{hits:['starter:draw'], retained:true, timing:5, cleared:true, restored:true});
  console.log('Code Studio drafts, draw breakpoint, hosted Play hooks and profile passed.');
} finally {
  socket?.close(); child.kill(); server.close();
}

async function exercise(files) {
  const $=id=>document.getElementById(id);
  async function until(condition) {
    for(let i=0;i<100;i++){ if(condition())return; await new Promise(resolve=>setTimeout(resolve,50)); }
    throw Error('Waiting for '+condition+' failed. '+$('status')?.textContent);
  }
  await until(()=>$('open')?.onclick);
  const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('debug',{create:true});
  for(const [file,source] of files){
    const parts=file.split('/'); let directory=folder;
    for(const name of parts.slice(0,-1))directory=await directory.getDirectoryHandle(name,{create:true});
    const writer=await (await directory.getFileHandle(parts.at(-1),{create:true})).createWritable();
    await writer.write(source);await writer.close();
  }
  window.showDirectoryPicker=async()=>folder;
  await $('open').onclick();
  async function open(file){$('files').value=file;await $('files').onchange();}
  const path='src/content/scenes/StarterScene.ts';
  await open(path);
  const draft=$('source').value+'\n// unsaved';
  $('source').value=draft;$('source').dispatchEvent(new Event('input'));
  await open('src/game/MyGame.ts');
  const dirty=document.title.startsWith('*');
  await open(path);
  const {openBreakpointState}=await import('./play-breakpoint-state.mjs');
  const {attachSceneBreakpoints}=await import('./play-breakpoints.mjs');
  const {attachPlayProfiler}=await import('./play-profiler.mjs');
  const shared=openBreakpointState('management',()=>{});
  $('draw-breakpoint').click();
  await until(()=>shared.value==='starter:draw');
  let clock=0;
  const scene={Id:'starter',onUpdate(){clock++;},onDraw(){clock+=5;}};
  const game={step(){scene.onUpdate();scene.onDraw();}};
  const original=game.step,draw=scene.onDraw,hits=[];
  const profiler=attachPlayProfiler(game,[scene],()=>clock);
  const stop=attachSceneBreakpoints(game,[scene],key=>key===shared.value,(id,phase)=>hits.push(id+':'+phase));
  game.step();
  $('draw-breakpoint').click();
  await until(()=>shared.value==='');
  game.step();
  const timing=profiler.report({detailed:true}).find(row=>row.label==='scene:starter draw').self;
  stop();profiler.dispose();shared.close();
  return {hits,retained:dirty && $('source').value===draft,timing,cleared:!profiler.report().length,restored:game.step===original && draw===scene.onDraw};
}
