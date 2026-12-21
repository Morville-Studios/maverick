import assert from 'node:assert/strict'
import test from 'node:test'
import {assetHash,castEntry,CastLibrary3D,createRoomSimulation,performanceTrack,prepareRoom,
  roomDisplay,roomColliders,starterRoom,swapVariant,validateRoom} from '@morvillestudios/maverick-render3d/production'
import {playback} from '@morvillestudios/maverick-render3d/cinematic'

const data=new Uint8Array([1,2,3]).buffer
const sha256=await assetHash(data)
const clips=['walk','talk'].map(name=>({name,duration:1}))
const entry={id:'lead',lod:'gameplay',file:'lead.glb',bytes:3,sha256,clips,rigProfile:'human',rigVersion:1}
function room(){
  const r=starterRoom()
  r.assets=[entry]
  r.actors=[{id:'a',asset:'lead',position:[-2,0,2],control:'player',walk:'walk'},
    {id:'b',asset:'lead',position:[2,0,2],control:'patrol',route:[[2,0,-2],[2,0,2]]}]
  return r
}

test('fixed steps keep players inside the room and progress patrols independently of draws',()=>{
  const game=createRoomSimulation(room())
  for(let i=0;i<60;i++)game.step({x:-1})
  assert.ok(game.frame().actors[1].position[2]<2)
  for(let i=0;i<180;i++)game.step({x:-1})
  const [x,y]=game.frame().actors[0].position
  assert.ok(x>=-6&&x<-5&&Math.abs(y)<.001)
  assert.deepEqual(game.frame(),game.frame())
  assert.equal(game.tick,240)
})
test('nested transformed colliders and invalid hierarchies',()=>{
  const r=room()
  r.nodes=[{id:'parent',shape:'group',position:[1,0,0],rotation:[0,Math.PI/2,0],scale:[2,1,1]},
    {id:'box',parent:'parent',shape:'box',position:[1,0,0],solid:true}]
  const [box]=roomColliders(r)
  assert.ok(Math.abs(box.min[2]+3)<1e-6&&Math.abs(box.max[0]-1.5)<1e-6)
  r.nodes[0].parent='box'
  assert.throws(()=>validateRoom(r))
  assert.throws(()=>validateRoom({...room(),assets:[]}),/Invalid actor/)
})
test('room preparation releases only completed loads on failure and cancellation',async()=>{
  const r=room(),released=[]
  const view={loadGLB:async id=>({id,clips}),unloadGLB:id=>released.push(id)}
  r.assets.push({...entry,id:'next'})
  let n=0
  await assert.rejects(prepareRoom(view,r,async()=>n++?new ArrayBuffer(3):data),/mismatch/)
  assert.deepEqual(released,['lead'])
  const controller=new AbortController()
  await assert.rejects(prepareRoom(view,r,async()=>{controller.abort();return data},controller.signal),{name:'AbortError'})
  const lease=await prepareRoom(view,r,async()=>data)
  lease.release();lease.release()
  assert.deepEqual(released,['lead','lead','next'])
})
test('Avatarium identity, shared load, independent cancellation and final eviction',async()=>{
  const build={format:'avatarium.glb-build',formatVersion:1,projectId:'p',revision:'r',entries:[entry]}
  assert.deepEqual(castEntry(build,'lead','gameplay'),entry)
  assert.throws(()=>castEntry(build,'lead','crowd'))
  let reads=0
  const unloaded=[],read=async()=>{reads++;return data}
  const library=new CastLibrary3D({loadGLB:async id=>({id,clips}),unloadGLB:id=>unloaded.push(id)})
  const stop=new AbortController()
  const first=library.acquire(entry,read,stop.signal),second=library.acquire(entry,read)
  stop.abort()
  await assert.rejects(first,{name:'AbortError'})
  const a=await second,b=await library.acquire(entry,read)
  assert.equal(reads,1)
  const actor={asset:a.asset.id,motion:{clip:'talk',seconds:.4}}
  assert.deepEqual(swapVariant(actor,a,b),actor)
  a.release()
  assert.throws(()=>swapVariant(actor,a,b))
  assert.equal(unloaded.length,0)
  b.release();library.dispose()
  assert.deepEqual(unloaded,[a.asset.id])
  await assert.rejects(new CastLibrary3D({}).acquire(entry,async()=>new ArrayBuffer(3)),/hash mismatch/)
})
test('absolute performance samples crossfade, return to neutral and replay after seeking',()=>{
  const sample=performanceTrack({actor:{id:'a',asset:'lead'},
    keys:[{frame:0},{frame:12,morphs:{smile:1},joints:{head:[0,1,0]}},{frame:24}],
    clips:[{frame:0,clip:'walk'},{frame:10,clip:'talk',fadeFrames:4}]},
    {id:'lead',joints:['head'],morphs:['smile'],clips},24)
  const mid=sample(12)
  assert.equal(mid.blend.weight,.5)
  assert.equal(mid.motion.seconds,.5)
  assert.equal(sample(18).morphs.smile,.5)
  assert.deepEqual(sample(18).jointOffsets.head,[0,.5,0])
  assert.deepEqual(sample(24).jointOffsets,{})
  assert.deepEqual(sample(24).morphs,{})
  assert.deepEqual(sample(12),mid)
  let fired=0,restored=0
  const player=playback({rate:24,end:25,show:sample,restore:()=>restored++,
    events:[{frame:12,fire:()=>fired++}]})
  player.advance(15);player.seek(1);player.advance(20);player.skip();player.dispose()
  assert.deepEqual([fired,restored],[1,1])
})

test('room shading respects shadow strength and borrows the host camera bank',()=>{
  const frame=createRoomSimulation(starterRoom()).frame()
  const view={render:()=>null}
  const display=roomDisplay(view,{render:(_,views)=>views[0],dispose:()=>assert.fail('host owns bank')})
  assert.equal(display.draw(frame,{look:'realistic'},undefined,0),null)
  for(const look of ['realistic','cel','anime']){
    const panel=display.draw(frame,{look,shadowStrength:0},undefined,0)
    assert.equal(panel.look,look)
    assert.equal(panel.settings.shadowStrength,0)
  }
  display.dispose()
})
