// Run after the root build. Use the same engine bundle as the tutorials.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {browserSession} from './browser-session.mjs'

const engine=readFileSync(new URL('../../docs/tutorial/maverick.esm.js',import.meta.url))
const {socket,close}=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??process.env.EDGE??
  (process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
const server=createServer((req,res)=>{
  if(req.url==='/maverick.esm.js') {
    res.writeHead(200,{'Content-Type':'text/javascript'})
    res.end(engine)
  } else {
    res.writeHead(200,{'Content-Type':'text/html'})
    res.end('<!doctype html><title>Raised map test</title>')
  }
})
try {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const origin='http://127.0.0.1:'+server.address().port
  const errors=[]
  let serial=0
  let signalReady
  const loaded=new Promise(resolve=>{signalReady=resolve})
  const replies=new Map()
  socket.onmessage=({data})=>{
    const message=JSON.parse(data)
    if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.text)
    if(message.method==='Page.loadEventFired')signalReady()
    replies.get(message.id)?.(message)
  }
  function send(method,params={}){
    return new Promise((resolve,reject)=>{
      const id=++serial
      const timeout=setTimeout(()=>reject(Error(method+' timed out')),60000)
      replies.set(id,message=>{
        clearTimeout(timeout)
        replies.delete(id)
        if(message.error)reject(Error(message.error.message))
        else resolve(message.result)
      })
      socket.send(JSON.stringify({id,method,params}))
    })
  }
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Page.navigate',{url:origin})
  let timeout
  try {
    await Promise.race([loaded,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Game page failed to load')),15000)})])
  } finally {clearTimeout(timeout)}
  const response=await send('Runtime.evaluate',{expression:'('+exercise.toString()+')()',awaitPromise:true,returnByValue:true})
  if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description??response.exceptionDetails.text)
  const result=response.result.value
  assert.equal(result.authored.height, 2);
  assert.equal(result.authored.footprint, 4);
  assert.deepEqual(result.authored.placement, { col: 1, row: 0, quarterTurns: 1 });
  assert.deepEqual(result.authored.cutout, [{ name: 'iso-scene-marker', solid: false, interaction: true }]);
  assert.deepEqual(result.authored.solid, [{ name: 'iso-scene-marker', solid: true, interaction: false }]);
  assert.equal(result.authored.cutoutTraversable, true);
  assert.equal(result.authored.solidTraversable, false);
  assert.deepEqual(result.first.actor, [255, 0, 0, 255]);
  assert.deepEqual(result.second.actor, [255, 0, 0, 255]);
  assert.notDeepEqual(result.second.oldActor, [255, 0, 0, 255]);
  assert.deepEqual(result.first.ground, [0, 255, 0, 255]);
  assert.deepEqual(result.second.ground, [0, 255, 0, 255]);
  assert.deepEqual(result.picked, { col: 1, row: 0, elevationSteps: 2, surface: 'top' });
  assert.deepEqual(result.blueInFront, [0, 0, 255, 255]);
  assert.deepEqual(result.redInFront, [255, 0, 0, 255]);
  assert.ok(Number.isFinite(result.performance64.flat.medianMs) && Number.isFinite(result.performance64.raised.medianMs));
  assert.deepEqual(result.facePixels.west, [255, 255, 0, 255]);
  assert.deepEqual(result.facePixels.east, [0, 0, 255, 255]);
  assert.equal(result.facePixels.outside[3], 0);
  assert.deepEqual(result.switching, { disposed: 2, current: null, firstMap: null, nextMap: null });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result, errors }, null, 2));
}finally{
  close()
  server.close()
}

async function exercise(){
  const {Camera2D,GameElement,GameLog,GameLogLevels,GameViewport,ManagedTileMap,PrefabRegistry,
    Scene,SceneManager,SceneSerializer,SpriteManager} = await import('/maverick.esm.js')
  const logger = new GameLog('browser-camera', GameLogLevels.warn)
  const mapData = { schemaVersion:2, id:'iso-world', orientation:'isometric', columns:2, rows:2,
    tileWidth:64, tileHeight:32, origin:{x:320,y:24}, elevationStepPixels:16,
    elevationSteps:[0,2,0,0], palette:[{id:'ground',sprite:'ground',solid:false}],
    layers:[{id:'base',visible:true,alpha:1,collisionEnabled:true,data:Array(4).fill('ground')}] }
  const authoredScene = new Scene(logger,{id:'iso-scene'})
  authoredScene.setMap(new ManagedTileMap(mapData))
  authoredScene.registerObjectDefinition({schemaVersion:1,id:'marker',footprint:[
    {dx:0,dy:0,solid:true,interaction:false},{dx:1,dy:0,solid:true,interaction:false},
    {dx:0,dy:1,solid:false,interaction:true},{dx:1,dy:1,solid:true,interaction:false}
  ]})
  class Marker extends GameElement { onDraw(){} onUpdate(){} }
  const prefabs=new PrefabRegistry()
  prefabs.register('marker',(log,config,state)=>new Marker(log,config,state))
  SceneSerializer.populate(authoredScene,{version:2,id:'iso-scene',elements:[{
    name:'iso-scene-marker',type:'marker',pos:{x:0,y:0},size:{width:1,height:1,scale:1},zIndex:0,
    gridPlacement:{col:1,row:0,quarterTurns:1},state:{}
  }]},prefabs)
  const authored = { height: authoredScene.Map.pickSurface(352, 24)?.elevationSteps, footprint: authoredScene.getObjectDefinition('marker')?.footprint.length,
    placement: authoredScene.Elements.All[0].Config.gridPlacement,
    cutout: authoredScene.occupantsAt(0, 0), solid: authoredScene.occupantsAt(0, 1),
    cutoutTraversable: authoredScene.isCellTraversable(0, 0), solidTraversable: authoredScene.isCellTraversable(0, 1) };
  authoredScene.setMap(null)
  const sprites = new SpriteManager(logger);
  const viewport = new GameViewport(sprites, logger, { width: 640, height: 360, dpr: 1 });
  const canvas = document.createElement('canvas');
  viewport.attachCanvas(canvas);
  const tile = document.createElement('canvas'); tile.width = 64; tile.height = 32;
  tile.getContext('2d').fillStyle = '#00ff00'; tile.getContext('2d').fillRect(0, 0, 64, 32);
  const mockSprites = { hasSprite: () => true, getSprite: () => ({ source: 'tile', spriteCoordinates: { x: 0, y: 0, width: 64, height: 32 }, renderOffset: { x: 0, y: 0 }, scale: 1 }), getSource: () => tile };
  const scene = new Scene(logger, { id: 'camera' });
  scene.setMap(new ManagedTileMap(mapData));
  const camera = new Camera2D({ viewportWidth: 640, viewportHeight: 360, x: 352, y: 24, zoom: 2 });
  scene.setCamera(camera);
  class Actor extends GameElement { onUpdate() {} onDraw() { const ctx = viewport.Canvas2DContext; ctx.fillStyle = '#ff0000'; ctx.fillRect(347, 19, 10, 10); } }
  scene.Elements.add(new Actor(logger, { name: 'actor', pos: { x: 352, y: 24 } }));
  const game = { Viewport: viewport, Sprites: mockSprites };
  const gl = canvas.getContext('webgl2')
  const pixel = (x,y) => {
    const data=new Uint8Array(4)
    gl.readPixels(x,canvas.height-y-1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return Array.from(data)
  }
  scene.onDraw(game, 0);
  viewport.flush()
  const first = { actor: pixel(320, 180), ground: pixel(256, 228) };
  const pointer = camera.worldToScreen({ x: 352, y: 24 });
  const picked = scene.pickMapSurface(pointer.x, pointer.y);
  viewport.Canvas2DContext.clearRect(0, 0, 640, 360);
  camera.x = 372;
  scene.onDraw(game, 0);
  viewport.flush()
  const second = { actor: pixel(280, 180), oldActor: pixel(320, 180), ground: pixel(216, 228) };
  class BlueActor extends GameElement { onUpdate() {} onDraw() { const ctx = viewport.Canvas2DContext; ctx.fillStyle = '#0000ff'; ctx.fillRect(347, 19, 10, 10); } }
  scene.Elements.add(new BlueActor(logger, { name: 'front-blue', pos: { x: 352, y: 56 } }));
  viewport.Canvas2DContext.clearRect(0, 0, 640, 360);
  scene.onDraw(game, 0);
  viewport.flush()
  const blueInFront = pixel(280, 180);
  const reverse = new Scene(logger, { id: 'reverse' });
  reverse.setMap(new ManagedTileMap(mapData)); reverse.setCamera(camera);
  reverse.Elements.add(new BlueActor(logger, { name: 'back-blue', pos: { x: 352, y: 24 } }));
  reverse.Elements.add(new Actor(logger, { name: 'front-red', pos: { x: 352, y: 56 } }));
  viewport.Canvas2DContext.clearRect(0, 0, 640, 360);
  reverse.onDraw(game, 0);
  viewport.flush()
  const redInFront = pixel(280, 180);
  function benchData(schemaVersion) {
    const data = { ...mapData, schemaVersion, id: 'bench-' + schemaVersion, columns: 64, rows: 64,
      elevationStepPixels: 16, elevationSteps: Array(4096).fill(0),
      layers: mapData.layers.map(layer => ({ ...layer, data: Array(4096).fill('ground') })) };
    if (schemaVersion === 1) { delete data.elevationStepPixels; delete data.elevationSteps; }
    return data;
  }
  function benchmark(schemaVersion) {
    const benchScene = new Scene(logger, { id: 'bench-' + schemaVersion });
    benchScene.setMap(new ManagedTileMap(benchData(schemaVersion)));
    const samples = [];
    for (let i = 0; i < 8; i++) {
      viewport.Canvas2DContext.clearRect(0, 0, 640, 360);
      const started = performance.now(); benchScene.onDraw(game, 0);
      if (i >= 2) samples.push(performance.now() - started);
    }
    samples.sort((a, b) => a - b);
    benchScene.setMap(null);
    return { medianMs: samples[3], minMs: samples[0], maxMs: samples.at(-1) };
  }
  const performance64 = { flat: benchmark(1), raised: benchmark(2) };
  const faceData = { ...mapData, id: 'faces', columns: 1, rows: 1, origin: { x: 160, y: 40 },
    elevationStepPixels: 24, elevationSteps: [2], cliffFaceFrames: { west: 'west-face', east: 'east-face' },
    layers: mapData.layers.map(layer => ({ ...layer, data: ['ground'] })) };
  const faceImages = {};
  for (const [key, color] of [['west-face', '#ffff00'], ['east-face', '#0000ff']]) {
    const image = document.createElement('canvas'); image.width = 32; image.height = 64;
    image.getContext('2d').fillStyle = color; image.getContext('2d').fillRect(0, 0, 32, 64);
    faceImages[key] = image;
  }
  const faceSprites = { hasSprite: () => true,
    getSprite: key => ({ source: key, spriteCoordinates: { x: 0, y: 0, width: key.includes('face') ? 32 : 64, height: key.includes('face') ? 64 : 32 }, renderOffset: { x: 0, y: 0 }, scale: 1 }),
    getSource: key => faceImages[key] ?? tile };
  viewport.Canvas2DContext.clearRect(0, 0, 640, 360);
  new ManagedTileMap(faceData).draw(viewport, faceSprites);
  viewport.flush()
  const facePixels = { west: pixel(144, 40), east: pixel(176, 40), outside: pixel(128, 72) };
  const manager = new SceneManager(logger);
  const firstScene = new Scene(logger, { id: 'first' }), nextScene = new Scene(logger, { id: 'next' });
  let disposed = 0;
  for (const target of [firstScene, nextScene]) {
    const ownedMap = new ManagedTileMap(mapData), originalDispose = ownedMap.dispose.bind(ownedMap);
    ownedMap.dispose = () => { disposed++; originalDispose(); };
    target.setMap(ownedMap); manager.add(target);
  }
  for (let i = 0; i < 5; i++) { manager.switchTo('first', game); manager.draw(game, 0); manager.switchTo('next', game); manager.draw(game, 0); }
  manager.remove('first', game); manager.remove('next', game);
  firstScene.setMap(null); nextScene.setMap(null);
  const switching = { disposed, current: manager.Current?.Id ?? null, firstMap: firstScene.Map, nextMap: nextScene.Map };
  viewport.detachCanvas();
  return { authored, first, second, picked, blueInFront, redInFront, performance64, facePixels, switching, camera: { zoom: camera.zoom, x: camera.x } };
}
