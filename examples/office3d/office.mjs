import { screenProjection3D, PreviewQuality3D, Wearable3D, swapWardrobe3D } from '@morvillestudios/maverick/production';
import { createCameraBank } from '@morvillestudios/maverick/cinematic';
import { Game, Scene, gamepadStick, LoadingSession, mountGameShell } from '/engine.js';
import { prepareGLB, prepareFrame } from '@morvillestudios/maverick/render3d';
import { createOffice, DESKS, GUIDE, conversationHeading, nearbyWorker, officeRoster, nextJoke, updateOffice, practiceRoom } from '/office-simulation.mjs';

const hud = document.getElementById('hud');
const status = document.getElementById('status');
const held = new Set();
const world = createOffice();
const roster = officeRoster();
const portraitLight=document.getElementById('portrait');
const feed=document.getElementById('feed');
const guidePortrait={version:1,quality:'balanced',materials:{
  bodySkin:{role:'skin',thickness:.44,scattering:.67,gloss:.21},
  inkMat:{role:'hair'} // The exported hair has no coverage or direction maps.
}};
const feeds=[{node:'desk-3-screen',width:256,height:144,panel:{
  id:'ceiling',rect:[0,0,1,1],position:[0,7,4],target:[0,0,0],fov:1.25,look:'realistic'
}}];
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
  if(flat||practice||!game||game.Scenes.HasModal||game.IsPaused)return;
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
  const style = roster[id];
  const talking = world.conversation?.includes(person);
  const voice = state.speaker ?? world.conversation?.[world.chatEnds-world.time>1?0:1]?.id;
  const body = { id, asset, position: [person.x, person.y ?? 0, person.z], rotation: [0, conversationHeading(world,person), 0],
    portrait:id==='guide'&&portraitLight.checked?guidePortrait:undefined,
    colors: asset==='celia'?undefined:style?.colors ?? {top:0xffb236}, scale:style?.scale ?? 1,
    ...(voice===id ? {morphs:{smile:.55,jawOpen:.1+.09*Math.sin((state.speaker?state.dialogue:world.time)*17)}} : {}),
    ...(id==='guide'||(talking && state.speaker)
      ? {motions:[{clip:'idle',seconds:world.time+state.dialogue,weight:1}]}
      : id==='player' ? world.playerMotion : person.motion) };
  return id==='player'&&source ? swapWardrobe3D(body,source,{...source,colors:{top:outfits[outfit].top}}) : body;
}
function officeCamera() {
  const horizontal = Math.cos(camera.pitch) * camera.distance;
  const {x,y,z} = world.player;
  const target = [x, y + .98, z];
  const position = [x + Math.sin(camera.yaw) * horizontal,
    target[1] + Math.sin(camera.pitch) * camera.distance,
    z + Math.cos(camera.yaw) * horizontal];
  return {kind:'perspective',position,target,fov:.72};
}
function frame() {
  if(practice){
    const scene=practice.frame();
    scene.sun={...scene.sun,shadows:quality.shadows};
    return scene;
  }
  const lens=officeCamera(),{position}=lens;
  // Cut away the near wall and its decorations when orbiting behind it.
  const visibleRoom = room.filter(({id}) => {
    if (id === 'left-wall') return position[0] > -6.5;
    if (id === 'right-wall') return position[0] < 6.5;
    if (id === 'back-wall' || id === 'door' || id.startsWith('window-') || id.startsWith('city-'))
      return position[2] > -4.3;
    return true;
  });
  return { camera:lens,
    background: 0x47395d, ambient: 1.28, sun: { position: [3.3, 8, 4], intensity: 2, shadows: quality.shadows, shadowSize:preview?.settings.shadowSize },
    nodes: [...visibleRoom, ...(wearable?.nodes()??[]), { id: 'player-marker', shape: 'sphere', position: [world.player.x, world.player.y + 2.05, world.player.z], scale: [.18, .18, .18], color: 0xffd26a, castShadow: false }],
    actors: [actor(world.player, 'rowan', 'player'), ...world.people.map(person => actor(person, person.asset, person.id)),
      actor(GUIDE,'celia','guide')] };
}
function resize() {
  const rect = hud.getBoundingClientRect();
  viewport.resize(rect.width, rect.height, Math.min(devicePixelRatio || 1, 2)*quality.renderScale);
}

const instruction = 'Press A when the gold square crosses the white line.';
const state = { speaker:null, line:'', lastJoke:'', dialogue: 0, score: 0, muted: false, target: 5, menuTime: 0, targetTime: 0, feedback: '', feedbackTime: 0 };
const rect = (x,y,width,height,color,opacity=1) => ({x,y,width,height,color,opacity});
const text = (x,y,width,height,label,color=0xffffff) =>
  ({x,y,width,height,text:label,color,font:'bold 24px sans-serif'});
const pass = items => ({width:960,height:640,items});
function adjustCamera(yawDelta, zoomDelta) {
  camera.yaw -= yawDelta;
  camera.distance = Math.max(5, Math.min(27, camera.distance * Math.exp(zoomDelta)));
}
const flat = new URLSearchParams(location.search).has('flat');
const practice=!flat&&new URLSearchParams(location.search).has('room')?practiceRoom():null;
let overlays = [], speech;
const speechEngine = window.speechSynthesis;
function speak() {
  if (!speechEngine || state.muted || document.hidden) return;
  speech = new SpeechSynthesisUtterance(state.line);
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
function moveTarget(dt) {
  state.targetTime += dt;
  state.target = 5 + Math.floor((state.targetTime * 35) % 120);
  state.feedbackTime = Math.max(0, state.feedbackTime - dt);
}
function hitTarget(x,y) {
  const hit = x >= state.target && x < state.target + 30 && y >= 30 && y < 60;
  if (hit) state.score++;
  state.feedback = hit ? 'Hit! +1' : 'Miss';
  state.feedbackTime = .45;
}
function monitorView() {
  const screen = monitor().items.map(item=>({...item,x:160+item.x*4,y:160+item.y*4,
    width:item.width*4,height:item.height*4}));
  return pass([
    rect(0,0,960,640,0x07121e,.85),rect(140,100,680,454,0x193550),
    text(164,116,420,30,'Gold square',0x99f7dc),
    text(620,116,178,30,'B / Esc   Back'),
    ...screen,
    rect(478,270,4,138,0xffffff),rect(464,338,32,4,0xffffff),
    text(440,180,290,38,state.feedbackTime ? state.feedback : 'Aim for the line',0x99f7dc),
    text(166,497,630,32,'Press A / Enter when gold crosses the white line.')
  ]);
}
function portrait() {
  const style=roster[state.speaker];
  const blink = state.dialogue % 2.3 < .12;
  return pass([
    rect(66,478,828,132,0x0c1d2d,.97),rect(66,478,6,132,0x65dec6),
    rect(88,494,100,100,0x4b8290),rect(106,507,64,66,0xf0b888),
    rect(102,502,72,18,style.hair),rect(102,514,12,30,style.hair),
    rect(121,535,6,blink?2:8,0x35263a),rect(151,535,6,blink?2:8,0x35263a),
    rect(132,556,14,state.dialogue<4 && Math.sin(state.dialogue*20)>0?8:3,0x983f49),
    rect(106,574,64,20,style.colors.top),text(210,496,150,22,style.name,0x65dec6),
    text(210,530,655,24,state.line),text(210,564,315,24,state.speaker==='guide'?'A / Enter   Play monitor game':'A / Enter   Thanks!',0x99f7dc),
    text(550,564,254,24,'B / Backspace   Close',0xb6cddd)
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

function workerPoint(person,height) {
  return screenProjection3D({camera:officeCamera(),width:960,height:640}).project([person.x,height,person.z]);
}
function guideItems() {
  if(flat) return [];
  const point=workerPoint(GUIDE,2.05);
  if(!point) return [];
  const {x,y}=point;
  return [rect(x-15,y-39,30,38,0x142136),rect(x-12,y-36,24,32,0xffce44),
    rect(x-3,y-32,6,15,0x142136),rect(x-3,y-14,6,6,0x142136)];
}
function tappedWorker(person,x,y) {
  const head=workerPoint(person,2.05*roster[person.id].scale),feet=workerPoint(person,0);
  if(!head || !feet || y<head.y-(person===GUIDE?39:0) || y>feet.y) return false;
  const t=Math.max(0,Math.min(1,(y-head.y)/(feet.y-head.y||1)));
  return Math.abs(x-head.x-t*(feet.x-head.x))<Math.max(18,.32*head.scale);
}
function talkPrompt(){
  const person=nearbyWorker(world);
  return person ? 'Talk · '+roster[person.id].name+'   A / Enter' : 'Face a coworker';
}

class OfficeGame extends Game {
  onReady() {
    this.Input.bindAction('left', ['ArrowLeft', 'a', 'A',{gamepadButton:14}]);
    this.Input.bindAction('right', ['ArrowRight', 'd', 'D',{gamepadButton:15}]);
    this.Input.bindAction('up', ['ArrowUp', 'w', 'W',{gamepadButton:12}]);
    this.Input.bindAction('down', ['ArrowDown', 's', 'S',{gamepadButton:13}]);
    this.Input.bindAction('hop', [{gamepadButton:2}]);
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
      else {
        const stick = gamepadStick(this.Input.getGamepadAxis(0,0,0), this.Input.getGamepadAxis(1,0,0));
        const look = gamepadStick(this.Input.getGamepadAxis(2,0,0), this.Input.getGamepadAxis(3,0,0));
        const jump=jumpQueued || this.Input.isActionJustPressed('hop');
        if(practice) practice.step({x:Number(input.right)-Number(input.left)||stick.x,
          z:Number(input.down)-Number(input.up)||stick.y,run:held.has('run'),jump});
        else {
          adjustCamera(look.x * 2 * dt, look.y * dt);
          updateOffice(world,dt,{...input,stick,run:held.has('run'),jump,cameraYaw:camera.yaw});
        }
      }
      advanceOutfit();
      jumpQueued=false;
      moveTarget(dt);
    });
    // Leave the fullscreen options button clear, including on narrow displays.
    const talkX=()=>shell.fullscreen?350:20;
    register('hud',null,()=>pass([...(practice?[]:guideItems()),
      rect(talkX(),20,220,44,0x102431,.9),
      text(talkX()+16,31,188,22,practice?'Tick '+practice.tick:flat?'Play   A / Enter':talkPrompt(),0x99f7dc),
      rect(766,20,174,44,0x102431,.9),text(782,31,142,22,'Menu / Esc')]));
    register('monitor',moveTarget,monitorView);
    const dialogue=register('dialogue',dt=>state.dialogue+=dt,portrait);
    dialogue.onEnter=()=>{state.dialogue=0;speak();};
    dialogue.onExit=()=>{stopVoice();state.speaker=null;world.conversation=null;};
    for(const id of ['pause','settings']) register(id,dt=>state.menuTime+=dt,()=>menu(id==='settings'));
    stack.switchTo('office',this);
    stack.setLayer('office',{worldId:'room',onSuspend:releaseControls});
    const open=id=>stack.pushLayer(id,{modal:true,pauseBelow:true,onInput:route,
      onSuspend:()=>{if(id==='dialogue'&&speech)speechEngine.pause();},
      onResume:()=>{if(id==='dialogue'&&speech&&!document.hidden)speechEngine.resume();}});
    const route=e=>{
      if(e.repeat) return false;
      const top=stack.LayerIds.at(-1);
      let person=top==='hud'&&!flat&&!practice ? nearbyWorker(world) : null;
      let command=e.type==='keydown'?e.key:e.type==='gamepad'?({0:'Enter',1:'Backspace',9:'Menu'})[e.button]:null;
      if(e.type==='touchstart'||(e.type==='mousedown'&&e.button===0)){
        const point=e.changedTouches?.[0]??e;
        const {x,y}=this.Viewport.clientToLogical(point.clientX,point.clientY);
        if(top==='hud'){
          if(y>=20&&y<=64&&x>=766&&x<=940) command='Escape';
          else if(y>=20&&y<=64&&x>=talkX()&&x<=talkX()+220) command='Enter';
          else if(person && (person=nearbyWorker(world,p=>tappedWorker(p,x,y)))) command='Enter';
          else {
            const hit=flat?{x:(x-320)/2,y:(y-240)/2}:viewport.pickScreen(x/960,y/640);
            if(hit) hitTarget(hit.x,hit.y);
          }
        }else if(top==='dialogue'){
          if(y>=478&&y<=610) command=x>=545?'Backspace':'Enter';
        }else if(top==='monitor'){
          if(x>=610&&x<=820&&y>=100&&y<=160) command='Escape';
          else if(x>=160&&x<=800&&y>=160&&y<480) hitTarget((x-160)/4,(y-160)/4);
          else if(x>=160&&x<=800&&y>=480&&y<=554) command='Enter';
        }else if(x>=334&&x<=626){
          if(y>=282&&y<=336) command='Enter';
          if(y>=350&&y<=404) command='Escape';
        }
      }
      if(command==='Backspace'){
        if(top!=='hud') stack.popLayer();
      }else if(command==='Menu'&&top==='monitor') open('pause');
      else if(command==='Escape'||command==='Menu'){
        if(top==='hud'||top==='dialogue') open('pause');
        else stack.popLayer();
      }else if(command==='Enter'){
        if(top==='hud'){
          if(flat) open('monitor');
          else if(person){
            world.conversation=[world.player,person];
            state.speaker=person.id;
            state.line=person===GUIDE ? instruction : (state.lastJoke=nextJoke(state.lastJoke));
            open('dialogue');
          }
        }
        else if(top==='dialogue'){
          const play=state.speaker==='guide';
          stack.popLayer();
          if(play){state.feedbackTime=0;open('monitor');}
        }else if(top==='monitor') hitTarget(80,45);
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
    const now=performance.now();
    if(preview && lastDraw && now>lastDraw && preview.observe(now-lastDraw,{hidden:document.hidden,synchronized:true,loading:this.IsPaused}))resize();
    lastDraw=now;
    const scene={...frame(),screens:practice?[]:[monitor()],overlays};
    const live=!practice&&feed.checked;
    if(quality.shading==='realistic'&&!live){
      bank?.dispose();
      bank=undefined;
      return viewport.render(scene);
    }
    bank ??= createCameraBank(viewport);
    return bank.render(scene,[{...scene.camera,id:'office',rect:[0,0,1,1],look:quality.shading}],live?{feeds}:undefined);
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
  title:practice?'Practice Room':'Maverick Office',storageKey:flat?'office-flat':'office',aspectRatio:3/2,
  independentResolution:true,profile:flat?undefined:'manual',shading:flat?undefined:'anime',brightness:100,shadows:true,
  onSettings(settings){
    if(quality.profile!==settings.profile){
      preview=PreviewQuality3D.fromProfile(settings.profile);
      lastDraw=0;
    }
    quality=settings;
    if(speech && !(settings.master * settings.sfx))stopVoice();
    if(viewport)resize();
    if(game)game.onDraw(0);
  },
  onMenuChange(open){
    lastDraw=0;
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
let quality=shell.settings, preview=PreviewQuality3D.fromProfile(quality.profile), lastDraw=0;
listen(document,'visibilitychange',()=>{lastDraw=0;});
shell.surface.append(hud,host.querySelector('[data-maverick-loading]'));
const loading = new LoadingSession({target:shell.surface,...preview?.loading});
const testing = ['test','qa'].some(key=>new URLSearchParams(location.search).has(key));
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
}
const office = new OfficeGame({
  name: 'Maverick Office', autoResumeOnFocus: true,
  viewport: {
    width: 960, height: 640, dpr: 1, bgColor: 'transparent', showFocusIndicator: false,
    viewOptions: {studio:true, authoredCel:true, shareActorMaterials:!!practice}
  }
});
listen(window,'pagehide', () => office.unmount(), {once:true});

function launch() {
  try {
    observer = new ResizeObserver(()=>{resize();if(game?.IsPaused)game.onDraw(0);}); observer.observe(hud);
    game = office;
    game.start();
    if(host.querySelector('dialog[open]')){resume=true;game.pause();}
    status.textContent = flat ? 'Tap the gold square or press A / Enter to play. B goes back. Menu pauses.' : 'Move the character under the gold marker. D-pad walks. Tilt the left stick farther to run. Right stick orbits the hero left/right and zooms in/out with up/down. Stand close, face a coworker and press A / Cross or Enter to talk. Find ! for the monitor game. B / Circle goes back. X / Square jumps. Menu pauses. Keyboard uses WASD or arrows, Shift and Space. Scroll to zoom and drag with the right mouse button to rotate.';
    for (const button of document.querySelectorAll('[data-direction]')) {
      const direction = button.dataset.direction;
      const release = () => held.delete(direction);
      listen(button,'pointerdown', event => { event.preventDefault(); if(game.Scenes.HasModal)return; button.setPointerCapture(event.pointerId); held.add(direction); });
      listen(button,'pointerup', release); listen(button,'pointercancel', release); listen(button,'lostpointercapture', release);
      listen(button,'keydown', event => { if (!game.Scenes.HasModal && (event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); held.add(direction); } });
      listen(button,'keyup', event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); release(); } });
      listen(button,'blur', release);
    }
    if(practice){
      document.title=document.querySelector('h1').textContent='Practice Room';
      const link=document.getElementById('practice');
      link.textContent='Return to Office';
      link.href='?';
      document.getElementById('checkpoints').hidden=false;
      const restore=document.getElementById('resume-room'), label=document.getElementById('saved-room');
      let checkpoint;
      listen(document.getElementById('save-room'),'click',()=>{
        checkpoint=practice.snapshot();
        restore.disabled=false;
        label.textContent='Saved tick '+practice.tick;
        hud.focus({preventScroll:true});
      });
      listen(restore,'click',()=>{
        practice.restore(checkpoint);
        label.textContent='Restored tick '+practice.tick;
        hud.focus({preventScroll:true});
      });
      status.textContent='Move the actor on the left with WASD or arrows. The second actor patrols. Save, move and restore to rewind both actors and the spinning beacon.';
      hud.setAttribute('aria-label',status.textContent);
    }else if(!flat){
      document.getElementById('studio').hidden=false;
      for(const option of [portraitLight,feed])listen(option,'change',()=>hud.focus({preventScroll:true}));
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
      adjustCamera((event.clientX - lastX) * .008, 0);
      camera.pitch = Math.max(.18, Math.min(1.35, camera.pitch + (event.clientY - lastY) * .008));
      lastX = event.clientX; lastY = event.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(hud,type, () => { dragging = false; });
    listen(hud,'wheel', event => {
      event.preventDefault();
      if(game.Scenes.HasModal)return;
      adjustCamera(0, event.deltaY * .001);
    }, { passive: false });
    listen(document,'visibilitychange',()=>{
      if (!speech) return;
      if (document.hidden) speechEngine.pause();
      else if (game.Scenes.LayerIds.at(-1)==='dialogue') speechEngine.resume();
    });
    if (testing) window.__officeTest = { world, game, viewport, camera, frame, workerPoint, state, phases,
      diagnostics:()=>bank?.diagnostics(),practice,activated:performance.now() };
  } catch (error) {
    office.unmount();
    status.textContent = error.message;
  }
}

loading.subscribe(({phase}) => {
  if (testing) phases.push(phase);
  if (phase === 'active' && !game) launch();
});
loading.run('boot',batch=>{
  // Preload into the same renderer that presents the monitor, world and HUD.
  if (!viewport) {
    office.mount(hud, {deferStart:true});
    viewport = office.Viewport.Three;
  }
  status.textContent = 'Loading Avatarium characters...';
  for (const id of flat ? [] : practice ? ['rowan'] : ['rowan','amara','celia']) {
    batch.task(id,async (signal,progress)=>{
      const lease=await prepareGLB(viewport,id,id==='celia'&&document.documentElement.dataset.celia || `./${id}.glb`,{
      signal,progress,clips:id==='rowan'?['idle','walk','run','jump']:['idle','walk']
      });
      if(id==='rowan')source={binding:'office-player',info:lease.asset};
      return lease;
    },false,lease=>lease.release());
  }
},async ()=>{
  resize();
  if(!flat&&!practice)dress(0);
  prepareFrame(viewport,flat ? pass(monitor().items) : practice?frame():{...frame(),screens:[monitor()]});
}).ready.catch(error=>{
  if (!controls.signal.aborted) status.textContent=error.message;
});
