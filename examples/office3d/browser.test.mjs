import { benchmark } from './benchmark.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = process.env.MAVERICK_ROOT ?? path.resolve(here, '../..');
const renderer = process.env.OFFICE_RENDERER ?? path.join(repo, 'dist/render3d');
const fixtures = process.env.OFFICE_FIXTURES ?? path.join(repo, 'docs/tutorial/office');
const routes = new Map([
  ['/logo.png',path.join(repo,'docs/tutorial/logo.png')],
  ...['index','views','optics','lighting','motion','finishing','capture'].map(name=>['/dist/cinematic/'+name+'.js',path.join(renderer,'cinematic/'+name+'.js')]),
  ['/', path.join(here, 'index.html')], ['/office.mjs', path.join(here, 'office.mjs')],
  ['/office-simulation.mjs', path.join(here, 'simulation.mjs')], ['/engine.js', path.join(repo, 'dist/esm/index.js')],
  ['/three.module.js', path.join(repo, 'node_modules/three/build/three.module.js')],
  ['/three.core.js', path.join(repo, 'node_modules/three/build/three.core.js')],
  ...['index', 'scene', 'actors', 'preflight', 'live', 'studio', 'character', 'navigation', 'passes','effects','native2d','preparation','character-effects','physics'].map(name => [`/dist/${name}.js`, path.join(renderer, `${name}.js`)]),
  ...['csm/CSM','csm/CSMFrustum','csm/CSMShader','lights/RectAreaLightUniformsLib','lights/RectAreaLightTexturesLib','loaders/GLTFLoader', 'utils/BufferGeometryUtils', 'utils/SkeletonUtils'].map(name => [`/addons/${name}.js`, path.join(repo, `node_modules/three/examples/jsm/${name}.js`)]),
  ...['rowan', 'amara'].map(name => [`/${name}.glb`, path.join(fixtures, `${name}.glb`)]),
]);
let failAmara = false, amaraRequests = 0, rowanRequests = 0;
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname, file = routes.get(pathname);
  if(pathname==='/rowan.glb') rowanRequests++;
  if(pathname==='/amara.glb'){
    amaraRequests++;
    if(failAmara){ failAmara=false; response.writeHead(503); response.end(); return; }
  }
  if (!file || !fs.existsSync(file)) { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { 'content-type': pathname === '/' ? 'text/html' : pathname.endsWith('.png') ? 'image/png' : pathname.endsWith('.glb') ? 'model/gltf-binary' : 'text/javascript' });
  if(pathname==='/'&&/^\/\?(bench|profile)=/.test(request.url)){
    const html=fs.readFileSync(file,'utf8').replace('<script type="module" src="/office.mjs"></script>',
      request.url.includes('profile=')?'':'<script type="module">import "/engine.js";import "@morvillestudios/maverick/render3d";</script>');
    response.end(html);
  }else fs.createReadStream(file).pipe(response);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const edge = process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-office-browser-'));
const browser = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-gpu-sandbox', '--no-proxy-server', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let targets;
for (let i = 0; i < 150; i++) { try { const port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]); targets = await (await fetch('http://127.0.0.1:'+port+'/json')).json(); break; } catch { await new Promise(resolve => setTimeout(resolve, 100)); } }
if (!targets) throw new Error('Edge could not start');
const socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0; const pending = new Map(), errors = [];
socket.onmessage = event => { const message = JSON.parse(event.data); if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text); if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
const send = (method, params = {}) => new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); });
async function evaluate(expression) { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description ?? result.result.exceptionDetails.text); return result.result.result.value; }
try {
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  if(process.argv.includes('--benchmark')||process.argv.includes('--profile')){
    await benchmark({send,evaluate,profile,server,errors});
  } else {
  // Count only game surfaces. Detached 2D label rasters are permitted.
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    const surfaces = new Set(), contexts = new Set();
    const acquire = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(kind,...args){
      const ctx = acquire.call(this,kind,...args);
      if(ctx && kind.startsWith('webgl')){ surfaces.add(this); contexts.add(ctx); }
      return ctx;
    };
    let subscriptions=0;
    const subscribe=EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener=function(...args){
      if(this===window||this===document||this instanceof HTMLCanvasElement)subscriptions++;
      return subscribe.apply(this,args);
    };
    window.__surfaceCounts=()=>[surfaces.size,contexts.size,subscriptions];
  `});
  failAmara=true;
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/?test` });
  const retry='document.querySelector("[data-maverick-loading]")?.shadowRoot?.querySelector("button")';
  for(let i=0;i<200&&!await evaluate(retry+'?.offsetWidth');i++) await new Promise(resolve=>setTimeout(resolve,100));
  assert.equal(await evaluate('!!window.__officeTest'),false);
  assert.ok(await evaluate(retry+'?.offsetWidth'),errors.join('\n') || 'Expected Retry after missing Amara');
  await evaluate(retry+'.click()');
  for (let i = 0; i < 200 && !await evaluate('!!window.__officeTest'); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(await evaluate('!!window.__officeTest'), true, await evaluate('document.getElementById("status").textContent'));
  assert.equal(await evaluate('document.querySelector("[data-maverick-loading]") === null'),true);
  assert.equal(await evaluate('__officeTest.phases.includes("loading") && __officeTest.phases.includes("active") && __officeTest.activated >= 5000'),true);
  assert.deepEqual([rowanRequests,amaraRequests],[1,2]);
  assert.ok(await evaluate('__officeTest.phases.includes("failed")'));
  const outfit = await evaluate(`(()=>{
    const sample=()=>{
      const frame=__officeTest.frame();
      return [frame.actors[0].colors.top,frame.nodes.filter(n=>n.id.startsWith('player-accessory-')).length];
    };
    const results=[sample()];
    for(let i=0;i<3;i++){document.getElementById('wardrobe').click();results.push(sample())}
    return results;
  })()`);
  assert.deepEqual(outfit,[[0x2354a3,7],[0x16c9ad,7],[0xffb236,0],[0x2354a3,7]]);
  const before = await evaluate('({x:__officeTest.world.player.x,z:__officeTest.world.player.z,time:__officeTest.world.time,npc:__officeTest.world.people[0].distance,ready:__officeTest.viewport.status})');
  await evaluate('document.getElementById("hud").focus()');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
  await new Promise(resolve => setTimeout(resolve, 650));
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 });
  const after = await evaluate('({x:__officeTest.world.player.x,z:__officeTest.world.player.z,time:__officeTest.world.time,npc:__officeTest.world.people[0].distance,ready:__officeTest.viewport.status})');
  const joints = await evaluate(`['player','colleague-1','colleague-2','colleague-3','colleague-4'].map(id=>Object.keys(__officeTest.viewport.joints(id)).length)`);
  assert.ok(after.z < before.z - .1, JSON.stringify({ before, after }));
  assert.ok(after.time > before.time && after.npc > before.npc); assert.equal(after.ready, 'ready');
  assert.equal(await evaluate('__officeTest.world.people.every(p => !!p.navigator.goal && p.navigator.status !== "idle")'), true);
  assert.ok(joints.every(count => count > 0), JSON.stringify(joints));
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40, modifiers: 8 });
  await new Promise(resolve => setTimeout(resolve, 250));
  assert.equal(await evaluate('__officeTest.frame().actors[0].motions.some(m => m.clip === "run" && m.weight > .5)'), true);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40, modifiers: 8 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
  await new Promise(resolve => setTimeout(resolve, 200));
  assert.equal(await evaluate('__officeTest.frame().actors[0].motions.some(m => m.clip === "jump" && m.weight > .5)'), true);
  assert.ok(await evaluate('__officeTest.world.player.y') > 0);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
  await new Promise(resolve => setTimeout(resolve, 1000));
  assert.equal(await evaluate('__officeTest.world.player.grounded'), true);
  const rect = await evaluate('(()=>{const r=document.getElementById("hud").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
  const cameraBefore = await evaluate('({...__officeTest.camera})');
  await send('Input.dispatchMouseEvent', {type:'mouseMoved', x:rect.x, y:rect.y});
  await evaluate("window.addEventListener('wheel',e=>window.testWheel=e.target.id,{capture:true,once:true})");
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: rect.x, y: rect.y, deltaX: 0, deltaY: -120 });
  for(let i=0;i<30&&await evaluate('__officeTest.camera.distance')===cameraBefore.distance;i++)await new Promise(r=>setTimeout(r,40));
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'right', buttons: 2, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x + 90, y: rect.y + 20, button: 'right', buttons: 2 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x + 90, y: rect.y + 20, button: 'right', buttons: 0, clickCount: 1 });
  assert.equal(await evaluate('window.testWheel'),'hud');
  const cameraAfter = await evaluate('({...__officeTest.camera})');
  assert.ok(cameraAfter.distance < cameraBefore.distance);
  assert.notEqual(cameraAfter.yaw, cameraBefore.yaw); assert.notEqual(cameraAfter.pitch, cameraBefore.pitch);
  async function exerciseLayers(){
    assert.equal(await evaluate("document.querySelectorAll('canvas').length"),1);
    const key=async key=>{for(const type of ['keyDown','keyUp']) await send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:key==='Escape'?27:13});};
    const snapshot=()=>evaluate('({ids:__officeTest.game.Scenes.LayerIds,time:__officeTest.world.time,dialogue:__officeTest.state.dialogue,menu:__officeTest.state.menuTime})');
    await evaluate("document.querySelector('canvas').focus();__officeTest.state.muted=true");
    if(await evaluate("location.search.includes('flat')")){
      await key('Enter');
      assert.equal((await snapshot()).ids.at(-1),'monitor');
      await key('Escape');
      return;
    }
    await evaluate("Object.assign(__officeTest.world.player,{x:-1.25,z:1.8,heading:Math.PI})");
    await key('Enter');
    await new Promise(r=>setTimeout(r,350));
    const talking=await snapshot();
    assert.ok(talking.dialogue>0);
    await key('Escape');
    const paused=await snapshot();
    await key('Enter');
    await send('Emulation.setDeviceMetricsOverride',{width:600,height:680,deviceScaleFactor:2,mobile:true});
    await new Promise(r=>setTimeout(r,350));
    const settings=await snapshot();
    assert.deepEqual(settings.ids,['office','hud','dialogue','pause','settings']);
    assert.equal(settings.time,talking.time);
    assert.equal(settings.dialogue,paused.dialogue);
    assert.ok(settings.menu>paused.menu);
    await key('Escape');
    await key('Escape');
    await new Promise(r=>setTimeout(r,350));
    const resumed=await snapshot();
    assert.equal(resumed.time,paused.time);
    assert.ok(resumed.dialogue>paused.dialogue);
    await key('Enter');
    assert.equal((await snapshot()).ids.at(-1),'monitor');
    await key('Escape');
    const point=await evaluate(`(()=>{
      const r=document.querySelector('canvas').getBoundingClientRect();
      const p=__officeTest.workerPoint({x:-1.25,z:1},1);
      return {x:r.left+r.width*p.x/960,y:r.top+r.height*p.y/640}
    })()`);
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.equal((await snapshot()).ids.at(-1),'dialogue');
    await evaluate(`(async()=>{
      const pad={index:0,axes:[],buttons:[{pressed:false},{pressed:true}]};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad],configurable:true});
      for(let i=0;i<10;i++)await new Promise(requestAnimationFrame);
      pad.buttons[1].pressed=false;
      await new Promise(r=>setTimeout(r,60));
      delete navigator.getGamepads;
    })()`);
    assert.deepEqual((await snapshot()).ids,['office','hud']);
    const cycle=await evaluate(`(()=>{
      const {game,world}=__officeTest;
      const counts=()=>{
        const {textures,geometries}=game.onDraw(0);
        return [...__surfaceCounts(),textures,geometries,world.time];
      };
      const toggle=()=>game.Scenes.dispatchInput({type:'keydown',key:'Escape'});
      toggle();game.onDraw(0);toggle();
      const start=counts();
      for(let i=0;i<100;i++){toggle();game.onDraw(0);toggle();}
      return [start,counts(),game.Scenes.LayerIds];
    })()`);
    assert.deepEqual(cycle[0].slice(0,2),[1,1]);
    assert.deepEqual(cycle[0],cycle[1]);
    assert.deepEqual(cycle[2],['office','hud']);
    assert.equal(await evaluate("document.activeElement===document.querySelector('canvas')"),true);
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  }
  await exerciseLayers();
  const screenshot = await send('Page.captureScreenshot', { format: 'png' });
  const screenshotPath = process.env.OFFICE_SCREENSHOT ?? path.join(profile, 'office-test.png');
  fs.writeFileSync(screenshotPath, Buffer.from(screenshot.result.data, 'base64'));
  await evaluate('__officeTest.game.unmount()');
  assert.equal(await evaluate('__officeTest.viewport.status'), 'disposed');
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/?flat&test'});
  for(let i=0;i<100&&!await evaluate('!!window.__officeTest');i++)await new Promise(r=>setTimeout(r,100));
  await exerciseLayers();
  assert.equal(await evaluate(`(()=>{
    const {state}=__officeTest;
    const c=document.querySelector('canvas'),r=c.getBoundingClientRect();
    c.dispatchEvent(new MouseEvent('mousedown',{clientX:r.left+r.width*(350+2*state.target)/960,clientY:r.top+r.height*330/640}));
    c.dispatchEvent(new MouseEvent('mouseup'));
    return state.score;
  })()`),1);
  await evaluate('__officeTest.game.unmount()');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ before, after, screenshot: screenshotPath }));
  }
} finally { socket.close(); browser.kill(); server.closeAllConnections(); server.close(); }
