import { Wearable3D, swapWardrobe3D } from '@morvillestudios/maverick-render3d/production';
import { createCameraBank } from '@morvillestudios/maverick-render3d/cinematic';
import { Game, Scene, LoadingSession, mountGameShell } from '/engine.js';
import { prepareGLB, prepareFrame, createViewport } from '@morvillestudios/maverick-render3d';
import { createOffice, DESKS, updateOffice } from '/office-simulation.mjs';

const worldCanvas = document.getElementById('hud');
const hud = document.getElementById('hud');
const status = document.getElementById('status');
const held = new Set();
const world = createOffice();
let viewport, bank;
let game, observer;
const controls = new AbortController();
const listen = (target,type,callback,options={}) => target.addEventListener(type,callback,{...options,signal:controls.signal});
const camera = { yaw: 0, pitch: Math.atan2(10.35, 14.35), distance: Math.hypot(10.35, 14.35) };
let dragging = false, lastX = 0, lastY = 0, jumpQueued = false;

function box(id, position, scale, color, extras = {}) {
  return { id, shape: 'box', position, scale, color, roughness: 0.75, ...extras };
}
const room = [
  box('floor', [0, -0.09, 0], [13.2, 0.18, 9.1], 0x9586a4, { receiveShadow: true }),
  box('back-wall', [0, 1.65, -4.55], [13.2, 3.3, 0.16], 0xffdfc2),
  box('left-wall', [-6.6, 1.65, 0], [0.16, 3.3, 9.1], 0xe5b9be),
  box('right-wall', [6.6, 1.65, 0], [0.16, 3.3, 9.1], 0xe5b9be),
  box('window-left', [-3.6, 2.05, -4.43], [3.3, 1.55, 0.08], 0xff9888, { metalness: .05 }),
  box('window-right', [2.2, 2.05, -4.43], [3.3, 1.55, 0.08], 0xff9888, { metalness: .05 }),
  box('window-frame-left', [-3.6, 2.05, -4.36], [0.07, 1.6, 0.08], 0xeaf4f2),
  box('window-frame-right', [2.2, 2.05, -4.36], [0.07, 1.6, 0.08], 0xeaf4f2),
  box('door', [5.1, 1.2, -4.42], [1.15, 2.4, 0.1], 0x796a58),
  box('printer-cabinet', [-5.25, 0.48, -3.55], [1.0, 0.96, 0.6], 0x5a6d7b),
  box('printer', [-5.25, 1.04, -3.55], [0.76, 0.3, 0.48], 0xe0e5e3),
  box('printer-output', [-5.25, 1.18, -3.34], [0.54, 0.04, 0.22], 0xf7faf6),
  box('plant-pot', [5.75, 0.24, -3.7], [0.44, 0.48, 0.44], 0x987d68),
  { id: 'plant', shape: 'sphere', position: [5.75, 0.86, -3.7], scale: [0.9, 1.1, 0.9], color: 0x52835d },
];
// Sunset through the windows. Keep the skyline behind the desk monitors.
for (const [side, x] of [-3.6,2.2].entries()) {
  const pane=(name,offset,y,z,w,h,color)=>room.push(
    box('city-'+side+'-'+name,[x+offset,y,z],[w,h,.022],color,{castShadow:false}))
  pane('sky',0,2.69,-4.375,3.3,.27,0xd07eb3)
  pane('cloud',-.72,2.56,-4.35,1.43,.055,0xffcfad)
  pane('cloud2',.94,2.41,-4.35,.84,.05,0xffe7b8)
  for(let i=0;i<10;i++){
    const height=.18+((i*3+side)%7)*.09
    const offset=(i-4.5)*.33
    pane(i,offset,1.275+height/2,-4.33,.33,height,i%2?0x6e6599:0x544c7b)
    pane('lit'+i,offset,1.18+height,-4.31,.15,.058,0xffdf88)
  }
  pane('sill',0,1.25,-4.28,3.42,.085,0x70465d)
  pane('divider',0,2.05,-4.27,.07,1.62,0x70465d)
}
for (const [index, desk] of DESKS.entries()) {
  const { x, z } = desk, id = `desk-${index}`;
  room.push(
    box(`${id}-top`, [x, .78, z], [1.9, .1, .96], 0xc4a17e),
    box(`${id}-leg-left`, [x - .82, .38, z], [.1, .76, .8], 0x55616b),
    box(`${id}-leg-right`, [x + .82, .38, z], [.1, .76, .8], 0x55616b),
    box(`${id}-monitor`, [x, 1.14, z - .27], [.74, .44, .08], 0x283b4d),
    box(`${id}-screen`, [x, 1.14, z - .22], [.64, .34, .02], index % 2 ? 0x8ac7c1 : 0x84b2d1),
    box(`${id}-stand`, [x, .91, z - .27], [.08, .2, .08], 0x45545f),
    box(`${id}-keyboard`, [x, .86, z + .18], [.66, .04, .2], 0xdde3df),
    box(`${id}-phone`, [x + .67, .87, z + .04], [.22, .1, .26], 0x374451),
    box(`${id}-chair-seat`, [x, .46, z + 1.02], [.55, .12, .55], 0x337d85),
    box(`${id}-chair-back`, [x, .8, z + 1.26], [.55, .65, .09], 0x337d85),
    box(`${id}-chair-base`, [x, .23, z + 1.02], [.09, .46, .09], 0x333e48),
  );
}

// The same actor and clip keep playing while its clothing and attachment change.
const outfits = [
  {name:'Coral scarf',top:0x2354a3,kind:'cloth',color:0xff4538,width:.19,height:1.45},
  {name:'Braid',top:0x16c9ad,kind:'hair',color:0x412039,width:.105,height:1.72},
  {name:'Amber',top:0xffb236}
];
let outfit=0, wearable, source;
const wardrobe=document.getElementById('wardrobe');
function pin(){
  const {x,y,z,heading}=world.player;
  return [x-.20*Math.sin(heading),y+outfits[outfit].height,z-.20*Math.cos(heading)];
}
function dress(index){
  wearable?.dispose();
  wearable=undefined;
  outfit=index;
  const {name,kind,color,width}=outfits[outfit];
  if(kind){
    const [x,y,z]=pin();
    wearable=new Wearable3D({id:'player-accessory',kind,color,width,
      points:Array.from({length:8},(_,i)=>[x+i*.045,y-i*.11,z])});
  }
  wardrobe.textContent='Outfit · '+name+' (V)';
}
function changeOutfit(){
  if(flat||!game||game.Scenes.HasModal||game.IsPaused)return;
  dress((outfit+1)%outfits.length);
  hud.focus({preventScroll:true});
}
function advanceOutfit(){
  if(!wearable)return;
  const {x,y,z}=world.player;
  const body={id:'torso',role:'solid',anchor:'spine',position:[x,y+.98,z],
    rotation:[0,0,0,1],geometry:{kind:'capsule',height:1.3,radius:.235,axis:[0,1,0]},
    group:1,accepts:1,authority:'inactive'};
  wearable.step({pin:pin(),colliders:[body],wind:[6+Math.sin(world.time*3)*3,0,2]});
}

function actor(person, asset, id) {
  const tops = { player: 0xffb236, 'colleague-1': 0x637d9e, 'colleague-2': 0x9d6c70, 'colleague-3': 0x6d9277, 'colleague-4': 0x8d7a9e };
  const body = { id, asset, position: [person.x, person.y ?? 0, person.z], rotation: [0, person.heading, 0],
    colors: { top: tops[id] },
    ...(id === 'player' ? world.playerMotion : person.motion) };
  return id==='player'&&source ? swapWardrobe3D(body,source,{...source,colors:{top:outfits[outfit].top}}) : body;
}
function frame() {
  const horizontal = Math.cos(camera.pitch) * camera.distance;
  return { camera: { kind: 'perspective', position: [Math.sin(camera.yaw) * horizontal, .35 + Math.sin(camera.pitch) * camera.distance, -.15 + Math.cos(camera.yaw) * horizontal], target: [0, .35, -.15], fov: .72 },
    background: 0x47395d, ambient: 1.28, sun: { position: [3.3, 8, 4], intensity: 2, shadows: quality.shadows },
    nodes: [...room, ...(wearable?.nodes()??[]), { id: 'player-marker', shape: 'sphere', position: [world.player.x, world.player.y + 2.05, world.player.z], scale: [.18, .18, .18], color: 0xffd26a, castShadow: false }],
    actors: [actor(world.player, 'rowan', 'player'), ...world.people.map(person => actor(person, person.asset, person.id))] };
}
function resize() {
  const rect = worldCanvas.getBoundingClientRect();
  viewport.resize(rect.width, rect.height, Math.min(devicePixelRatio || 1, 2)*quality.renderScale);
}

const message = 'Welcome to the office. Tap the gold square on the monitor to score.';
const state = { dialogue: 0, score: 0, muted: false, target: 12, menuTime: 0 };
const rect = (x,y,width,height,color,opacity=1) => ({x,y,width,height,color,opacity});
const text = (x,y,width,height,label,color=0xffffff) =>
  ({x,y,width,height,text:label,color,font:'bold 24px sans-serif'});
const pass = items => ({width:960,height:640,items});
const flat = new URLSearchParams(location.search).has('flat');
let overlays = [], speech;
const speechEngine = window.speechSynthesis;
function speak() {
  if (!speechEngine || state.muted || document.hidden) return;
  speech = new SpeechSynthesisUtterance(message);
  speech.volume = quality.master * quality.sfx;
  speech.lang = 'en-US';
  speechEngine.speak(speech);
}
function stopVoice() {
  if (speech) speechEngine.cancel();
  speech = undefined;
}
function releaseControls() {
  held.clear();
  jumpQueued = dragging = false;
}
function monitor() {
  return {node:'desk-0-screen',width:160,height:80,items:[
    rect(0,0,160,80,0x112139),rect(0,65,160,2,0x4edaba),
    rect(state.target,30,30,30,0xffc443),text(4,3,80,20,'Hits '+state.score)
  ]};
}
function portrait() {
  const blink = state.dialogue % 2.3 < .12;
  return pass([
    rect(66,478,828,132,0x0c1d2d,.97),rect(66,478,6,132,0x65dec6),
    rect(88,494,100,100,0x4b8290),rect(106,507,64,66,0xf0b888),
    rect(102,502,72,18,0x35263a),rect(102,514,12,30,0x35263a),
    rect(121,535,6,blink?2:8,0x35263a),rect(151,535,6,blink?2:8,0x35263a),
    rect(132,556,14,state.dialogue<4 && Math.sin(state.dialogue*20)>0?8:3,0x983f49),
    rect(106,574,64,20,0xedd052),text(210,496,80,22,'Rowan',0x65dec6),
    text(210,530,655,24,message),text(210,568,254,18,'Enter to close   /   Esc to pause',0xb6cddd)
  ]);
}
function menu(settings) {
  const pulse=.82+.15*Math.sin(state.menuTime*4);
  return pass([rect(0,0,960,640,0x07121e,.64),rect(302,196,356,248,0x152b3e),
    text(350,218,260,42,settings?'Settings':'Paused'),
    rect(334,282,292,54,0x257668,pulse),
    text(365,296,230,25,settings?(state.muted?'Voice off  /  Enter':'Voice on  /  Enter'):'Settings  /  Enter'),
    rect(334,350,292,54,0x314c60),
    text(377,364,206,25,settings?'Back  /  Esc':'Resume  /  Esc')]);
}

class OfficeGame extends Game {
  onReady() {
    this.Input.bindAction('left', ['ArrowLeft', 'a', 'A',{gamepadButton:14}]);
    this.Input.bindAction('right', ['ArrowRight', 'd', 'D',{gamepadButton:15}]);
    this.Input.bindAction('up', ['ArrowUp', 'w', 'W',{gamepadButton:12}]);
    this.Input.bindAction('down', ['ArrowDown', 's', 'S',{gamepadButton:13}]);
    const stack=this.Scenes;
    const register=(id,update,draw)=>{
      const scene=new Scene(this.Logger,{id});
      scene.onUpdate=(_,dt)=>update?.(dt);
      scene.onDraw=()=>{if(draw) overlays.push(draw());};
      stack.add(scene);
      return scene;
    };
    register('office',dt=>{
      const input=Object.fromEntries(['left','right','up','down'].map(a=>[a,held.has(a)||this.Input.isActionPressed(a)]));
      if (flat) world.time += dt;
      else updateOffice(world,dt,{...input,run:held.has('run'),jump:jumpQueued,cameraYaw:camera.yaw});
      advanceOutfit();
      jumpQueued=false;
      state.target=5+Math.floor((world.time*35)%120);
    });
    // Leave the fullscreen options button clear, including on narrow displays.
    const talkX=()=>shell.fullscreen?350:20;
    register('hud',null,()=>pass([rect(talkX(),20,220,44,0x102431,.9),text(talkX()+16,31,188,22,'Talk   /   Enter',0x99f7dc),
      rect(766,20,174,44,0x102431,.9),text(782,31,142,22,'Pause   /   Esc')]));
    const dialogue=register('dialogue',dt=>state.dialogue+=dt,portrait);
    dialogue.onEnter=()=>{state.dialogue=0;speak();};
    dialogue.onExit=stopVoice;
    for(const id of ['pause','settings']) register(id,dt=>state.menuTime+=dt,()=>menu(id==='settings'));
    stack.switchTo('office',this);
    stack.setLayer('office',{worldId:'room',onSuspend:releaseControls});
    const open=id=>stack.pushLayer(id,{modal:true,pauseBelow:true,onInput:route,
      onSuspend:()=>{if(id==='dialogue'&&speech)speechEngine.pause();},
      onResume:()=>{if(id==='dialogue'&&speech&&!document.hidden)speechEngine.resume();}});
    const route=e=>{
      if(e.repeat) return false;
      const top=stack.LayerIds.at(-1);
      let command=e.type==='keydown'?e.key:e.type==='gamepad'?({0:'Enter',1:'Escape',9:'Escape'})[e.button]:null;
      if(e.type==='touchstart'||(e.type==='mousedown'&&e.button===0)){
        const point=e.changedTouches?.[0]??e;
        const {x,y}=this.Viewport.clientToLogical(point.clientX,point.clientY);
        if(top==='hud'){
          if(y>=20&&y<=64&&x>=766&&x<=940) command='Escape';
          else if(y>=20&&y<=64&&x>=talkX()&&x<=talkX()+220) command='Enter';
          else {
            const hit=flat?{x:(x-320)/2,y:(y-240)/2}:viewport.pickScreen(x/960,y/640);
            if(hit&&hit.x>=state.target&&hit.x<state.target+30&&hit.y>=30&&hit.y<60) state.score++;
          }
        }else if(top==='dialogue'&&y>478) command='Enter';
        else if(x>=334&&x<=626){
          if(y>=282&&y<=336) command='Enter';
          if(y>=350&&y<=404) command='Escape';
        }
      }
      if(command==='Escape'){
        if(top==='hud'||top==='dialogue') open('pause');
        else stack.popLayer();
      }else if(command==='Enter'){
        if(top==='hud') open('dialogue');
        else if(top==='dialogue') stack.popLayer();
        else if(top==='pause') open('settings');
        else {state.muted=!state.muted;if(state.muted)stopVoice();}
      }else return false;
      hud.focus();
      return true;
    };
    stack.pushLayer('hud',{onInput:route,capture:false});
  }
  onDraw(dt) {
    overlays=[];
    this.Scenes.draw(this,dt);
    if(flat){
      const items=monitor().items.map(item=>({...item,x:320+item.x*2,y:240+item.y*2,width:item.width*2,height:item.height*2}));
      return viewport.render2D(pass([...items,...overlays.flatMap(layer=>layer.items)]),0x20354b);
    }
    const scene={...frame(),screens:[monitor()],overlays};
    if(quality.shading==='realistic')return viewport.render(scene);
    bank ??= createCameraBank(viewport);
    return bank.render(scene,[{...scene.camera,id:'office',rect:[0,0,1,1],look:quality.shading}]);
  }
  onDisengaged() {
    this.Scenes.disposeLayers();
    releaseControls();
    cleanup();
  }
}

const host=hud.parentElement;
let resume=false;
const shell=mountGameShell(host,{
  title:'Maverick Office',storageKey:flat?'office-flat':'office',aspectRatio:3/2,
  shading:flat?undefined:'anime',brightness:100,shadows:true,
  onSettings(settings){
    quality=settings;
    if(speech && !(settings.master * settings.sfx))stopVoice();
    if(viewport)resize();
    if(game)game.onDraw(0);
  },
  onMenuChange(open){
    releaseControls();
    if(open){
      resume=!!game && !game.IsPaused;
      if(resume)game.pause();
      if(speech)speechEngine.pause();
    }else{
      if(resume && game?.IsPaused)game.pause();
      resume=false;
      if(speech && !document.hidden && game?.Scenes.LayerIds.at(-1)==='dialogue')speechEngine.resume();
    }
  }
});
let quality=shell.settings;
shell.surface.append(hud,host.querySelector('[data-maverick-loading]'));
const loading = new LoadingSession({target:shell.surface});
const testing = new URLSearchParams(location.search).has('test');
const phases = [];
function cleanup() {
  loading.dispose();
  controls.abort();
  observer?.disconnect();
  resume=false;
  stopVoice();
  wearable?.dispose();
  bank?.dispose();
  shell.dispose();
  viewport?.dispose();
}
listen(window,'pagehide', () => game ? game.unmount() : cleanup(), {once:true});

function launch() {
  try {
    observer = new ResizeObserver(()=>{resize();if(game?.IsPaused)game.onDraw(0);}); observer.observe(worldCanvas);
    game = new OfficeGame({ name: 'Maverick Office', autoResumeOnFocus: true, viewport: { renderer:'external', width: 960, height: 640, dpr: 1, bgColor: 'transparent', showFocusIndicator: false } });
    game.mount(hud);
    if(host.querySelector('dialog[open]')){resume=true;game.pause();}
    status.textContent = flat ? 'Tap the gold square to score. Enter opens dialogue and Escape pauses.' : 'Click the office to focus. Move the character under the gold marker with WASD or arrows; hold Shift to run, press Space to jump. Scroll to zoom and drag with the right mouse button to rotate.';
    for (const button of document.querySelectorAll('[data-direction]')) {
      const direction = button.dataset.direction;
      const release = () => held.delete(direction);
      listen(button,'pointerdown', event => { event.preventDefault(); if(game.Scenes.HasModal)return; button.setPointerCapture(event.pointerId); held.add(direction); });
      listen(button,'pointerup', release); listen(button,'pointercancel', release); listen(button,'lostpointercapture', release);
      listen(button,'keydown', event => { if (!game.Scenes.HasModal && (event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); held.add(direction); } });
      listen(button,'keyup', event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); release(); } });
      listen(button,'blur', release);
    }
    if(!flat){
      wardrobe.hidden=false;
      listen(wardrobe,'click',changeOutfit);
    }
    listen(hud,'keydown', event => {
      if (game.Scenes.HasModal||event.repeat) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
      if (event.code==='KeyV') changeOutfit();
      if (event.key === 'Shift') held.add('run');
      if (event.code === 'Space' && !event.repeat) jumpQueued = true;
    });
    listen(hud,'keyup', event => { if (event.key === 'Shift') held.delete('run'); });
    listen(hud,'blur', () => { held.delete('run'); jumpQueued = false; dragging = false; });
    listen(hud,'contextmenu', event => event.preventDefault());
    listen(hud,'pointerdown', event => {
      if (game.Scenes.HasModal || event.button !== 2) return;
      event.preventDefault(); hud.focus(); dragging = true; lastX = event.clientX; lastY = event.clientY;
      hud.setPointerCapture(event.pointerId);
    });
    listen(hud,'pointermove', event => {
      if (!dragging) return;
      camera.yaw -= (event.clientX - lastX) * .008;
      camera.pitch = Math.max(.18, Math.min(1.35, camera.pitch + (event.clientY - lastY) * .008));
      lastX = event.clientX; lastY = event.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(hud,type, () => { dragging = false; });
    listen(hud,'wheel', event => {
      event.preventDefault();
      if(game.Scenes.HasModal)return;
      camera.distance = Math.max(5, Math.min(27, camera.distance * Math.exp(event.deltaY * .001)));
    }, { passive: false });
    listen(document,'visibilitychange',()=>{
      if (!speech) return;
      if (document.hidden) speechEngine.pause();
      else if (game.Scenes.LayerIds.at(-1)==='dialogue') speechEngine.resume();
    });
    if (testing) window.__officeTest = { world, game, viewport, camera, frame, state, phases, activated:performance.now() };
  } catch (error) {
    cleanup();
    status.textContent = error.message;
  }
}

loading.subscribe(({phase}) => {
  if (testing) phases.push(phase);
  if (phase === 'active' && !game) launch();
});
loading.run('boot',batch=>{
  viewport ??= createViewport(worldCanvas, {studio:true});
  status.textContent = 'Loading Avatarium characters...';
  for (const id of flat ? [] : ['rowan','amara']) {
    batch.task(id,async (signal,progress)=>{
      const lease=await prepareGLB(viewport,id,`./${id}.glb`,{
      signal,progress,clips:id==='rowan'?['idle','walk','run','jump']:['idle','walk']
      });
      if(id==='rowan')source={binding:'office-player',info:lease.asset};
      return lease;
    },false,lease=>lease.release());
  }
},async ()=>{
  resize();
  if(!flat)dress(0);
  prepareFrame(viewport,flat ? pass(monitor().items) : {...frame(),screens:[monitor()]});
}).ready.catch(error=>{
  if (!controls.signal.aborted) status.textContent=error.message;
});
