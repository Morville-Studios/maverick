import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { validatePhysics } from '../../physics-contract/index.mjs'
import { rigPlayback3D, CharacterPhysics3D, SecondaryMesh3D, queryRigHits3D } from '../dist/physics.js'

const fixture=name=>JSON.parse(readFileSync(new URL('../../physics-contract/fixtures/'+name+'.json',import.meta.url)))
const binding=fixture('rig.binding')
const data=fixture('rig.physics')
const snapshot=(profile='combat',d=data)=>validatePhysics(d,binding,profile)
function pose(height=1) {
  return {
    root:{position:[0,0,0]},
    anchors:{
      spine:{position:[0,height,0]},hand:{position:[.3,height+.1,0]},
      blade:{position:[.4,height+.1,0]},braid:{position:[0,height+.28,-.12]}
    },
    clip:{id:'strike',frame:6}
  }
}
const shape=(frame,id)=>frame.shapes.find(b=>b.id===id)
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)

test('all five validated P1 profiles bind to separate poses and switch atomically',()=>{
  const p=pose(), actor=new CharacterPhysics3D(snapshot(),p)
  const other=new CharacterPhysics3D(snapshot(),pose(1.3))
  near(shape(other.frame,'torso').position[1],1.3)
  for(const [profile,count] of [['lightweight',1],['gameplay',2],['combat',6],['cinematic',6],['crowd',1]]){
    actor.switchProfile(snapshot(profile),p)
    assert.equal(actor.frame.profile,profile)
    assert.equal(actor.frame.shapes.length,count)
  }
  const saved=actor.frame
  assert.throws(()=>actor.switchProfile(snapshot(),{...p,anchors:{}}),/Missing transform/)
  const incompatible=snapshot()
  assert.throws(()=>actor.switchProfile({...incompatible,descriptor:{...incompatible.descriptor,bindingId:'other'}},p),/Incompatible/)
  const expensive={...incompatible,profile:{...incompatible.profile,budget:{substeps:200,iterations:1}}}
  assert.throws(()=>actor.switchProfile(expensive,p),/budget/)
  assert.deepEqual(actor.frame,saved)
  assert.equal(other.frame.profile,'combat')
})

test('root and bone rotations compose once, clip keys hold, and a changed socket moves the weapon',()=>{
  const p=pose()
  const quarter=[0,Math.SQRT1_2,0,Math.SQRT1_2]
  p.root={position:[10,0,1],rotation:quarter}
  p.anchors.hand.rotation=quarter
  const rig=new CharacterPhysics3D(snapshot(),p)
  const hand=shape(rig.frame,'fist')
  near(hand.position[0],10)
  near(hand.position[2],.65)
  near(hand.rotation[1],1)
  near(shape(rig.frame,'weapon').position[0],10.3)
  p.clip.frame=8
  p.anchors.blade.position=[.4,1.1,.2]
  const second=rig.step(p)
  near(shape(second,'fist').position[2],.61)
  near(shape(second,'weapon').position[0],10.5)
  p.clip.frame=9
  assert.equal(shape(rig.step(p),'fist'),undefined)
})

test('explicit baked channel never integrates wind or gravity, live hair follows the hinge and deactivates',()=>{
  const p=pose()
  const actor=new CharacterPhysics3D(snapshot('cinematic'),p)
  p.anchors.braid.position=[.7,2,1]
  const baked=shape(actor.step(p,[100,20,30]),'tail')
  assert.equal(baked.authority,'baked')
  assert.deepEqual(baked.position,[.7,1.85,1])
  actor.switchProfile(snapshot(),p)
  const live=shape(actor.step(p,[100,0,0]),'tail')
  assert.equal(live.authority,'live')
  near(live.position[1],1.13)
  near(live.liveAnchor.position[1],1.28)
  assert.equal(baked.liveAnchor,undefined)
  near(live.position[2],-.12)
  actor.switchProfile(snapshot('gameplay'),p)
  assert.equal(shape(actor.frame,'tail'),undefined)
})

test('fixed-tick fall transfers once, stays above floor, seeks exactly, then recovers the controller',()=>{
  const p=pose(), actor=new CharacterPhysics3D(snapshot(),p)
  const initial=actor.checkpoint()
  actor.fall('torso',[14,0,0],[0,0,.5])
  assert.throws(()=>actor.fall('torso'),/Unavailable/)
  assert.throws(()=>actor.switchProfile(snapshot('crowd'),p),/drops/)
  assert.equal(actor.frame.owner,'ragdoll')
  const play=n=>Array.from({length:n},()=>{
    const frame=actor.step(p)
    assert.ok(shape(frame,'torso').position[1]>=.18-1e-7)
    return frame
  })
  play(18)
  const saved=JSON.parse(JSON.stringify(actor.checkpoint()))
  const frames=play(50)
  assert.ok(frames.at(-1).root.position[0]>.2)
  actor.restore(saved,p)
  assert.deepEqual(play(50),frames)
  const root=actor.recover(p)
  near(root.position[1],0)
  assert.equal(actor.frame.owner,'controller')
  assert.throws(()=>actor.recover(p),/No active fall/)
  actor.restore(initial,p)
  assert.equal(actor.frame.tick,0)
  const bad=structuredClone(initial)
  bad.state[0].position[0]=NaN
  assert.throws(()=>actor.restore(bad,p))
  assert.deepEqual(actor.checkpoint(),initial)
  actor.dispose()
  actor.dispose()
  assert.throws(()=>actor.step(p),/disposed/)
})

const point=(position,layer='hair',inverseMass=1)=>({position,layer,inverseMass,radius:.05})
const mesh=options=>new SecondaryMesh3D({group:1,accepts:2,...options})
test('pinned strands retain lengths, react to wind and reproduce baked checkpoints',()=>{
  const strand=mesh({points:[point([0,2,0],'hair',0),point([0,1.8,0]),point([0,1.6,0])],
    edges:[{a:0,b:1},{a:1,b:2}]})
  const pins=new Map([[0,[.05,2,0]]])
  const play=()=>Array.from({length:30},()=>strand.step(pins,[],[3,0,0]))
  const start=strand.frame,bake=play()
  const [a,b,c]=bake.at(-1).positions
  assert.deepEqual(a,[.05,2,0])
  assert.ok(c[0]>.05)
  near(Math.hypot(...b.map((v,i)=>v-a[i])),.2,.001)
  strand.restore(start)
  assert.deepEqual(play(),bake)
  strand.restore(bake[10])
  assert.deepEqual(strand.frame,bake[10])
  assert.throws(()=>strand.step(new Map([[1,[0,0,0]]])),/unpinned/)
  strand.dispose()
  assert.throws(()=>strand.step(pins),/disposed/)
})

test('cloth reports raw self and layer overlaps separately from artist-reviewed joins',()=>{
  const cloth=mesh({points:[point([0,1,0],'shirt'),point([.01,1,0],'shirt'),point([.02,1,0],'coat')],
    edges:[],joins:[[0,1]],substeps:1})
  const result=cloth.step(new Map())
  assert.equal(result.contacts.self,1)
  assert.ok(result.contacts.layers>0)
  assert.equal(result.contacts.joins,1)
})

test('cloth collides with filtered sphere, oriented box and capsule proxies',()=>{
  for(const geometry of [{kind:'box',halfExtents:[.1,.2,.3]},{kind:'sphere',radius:.1},
    {kind:'capsule',axis:[0,1,0],height:1,radius:.1}]){
    const proxy={id:'arm',position:[0,1,0],rotation:[0,Math.SQRT1_2,0,Math.SQRT1_2],geometry,
      group:2,accepts:1,role:'physical'}
    const cloth=mesh({points:[point([.05,1,0],'shirt')],edges:[],substeps:1})
    assert.equal(cloth.step(new Map(),[{...proxy,accepts:0}]).contacts.proxy,0)
    const result=cloth.step(new Map(),[proxy])
    assert.equal(result.contacts.proxy,1)
    assert.ok(Math.hypot(...result.positions[0].map((v,i)=>v-proxy.position[i]))>=.1499)
  }
})

test('weapon candidates use bidirectional masks and the keyed attack frame',()=>{
  const source=new CharacterPhysics3D(snapshot(),pose())
  const other=pose()
  other.root.position=[.3,0,0]
  const target=new CharacterPhysics3D(snapshot('gameplay'),other).frame
  const hits=queryRigHits3D(source.frame,target)
  assert.deepEqual(hits.map(h=>h.sourceShape),['fist','weapon'])
  assert.ok(hits.every(h=>h.region==='torso'&&h.depth>0&&Math.hypot(...h.normal)>.99))
  assert.deepEqual(queryRigHits3D(target,source.frame),[])
  const late=pose()
  late.clip.frame=9
  assert.deepEqual(queryRigHits3D(source.step(late),target).map(h=>h.sourceShape),['weapon'])
  shape(target,'chest').accepts=0
  assert.deepEqual(queryRigHits3D(source.frame,target),[])
})

test('box and capsule contacts reject separated corners and parallel shafts',()=>{
  const attack=new CharacterPhysics3D(snapshot(),pose()).frame
  const defence=new CharacterPhysics3D(snapshot('gameplay'),pose()).frame
  const hit=shape(attack,'weapon'),hurt=shape(defence,'chest')
  attack.shapes=[hit]
  hurt.position=[0,0,0]
  hurt.geometry={kind:'box',halfExtents:[.5,.5,.5]}
  hit.position=[.53,.53,0]
  assert.equal(queryRigHits3D(attack,defence).length,0)
  hit.position=[.52,.52,0]
  assert.equal(queryRigHits3D(attack,defence).length,1)
  hurt.geometry=hit.geometry
  hit.position=[.06,.06,0]
  assert.equal(queryRigHits3D(attack,defence).length,0)
  hit.position=[.04,.04,0]
  assert.equal(queryRigHits3D(attack,defence).length,1)
  hit.geometry=hurt.geometry={kind:'box',halfExtents:[.1,.1,.1]}
  near(queryRigHits3D(attack,defence)[0].depth,.16)
})

test('falling torso contacts a raised external platform without mutating its geometry',()=>{
  const p=pose(), actor=new CharacterPhysics3D(snapshot(),p)
  const platform={...shape(actor.frame,'torso'),id:'stage',group:-1,accepts:-1,role:'solid',
    geometry:{kind:'box',halfExtents:[4,.25,4]},rotation:[0,0,0,1],position:[0,.25,0]}
  const initial=structuredClone(platform)
  actor.fall('torso')
  let hits=0
  for(let i=0;i<100;i++)hits+=actor.step(p,undefined,[platform]).contacts
  assert.ok(hits>0)
  assert.ok(shape(actor.frame,'torso').position[1]>=.68-1e-6)
  assert.deepEqual(platform,initial)
  assert.throws(()=>actor.step(p,undefined,[{...platform,geometry:{kind:'sphere',radius:-1}}]),/collider/)
  assert.equal(actor.frame.tick,100)
})

test('seek restores velocity at the nearest saved tick and rebuilds evicted history',()=>{
  const calls=[]
  const track=rigPlayback3D(snapshot('cinematic'),tick=>{
    calls.push(tick)
    return {pose:pose(1+Math.sin(tick/4)*.1),wind:[.15,0,0]}
  },{interval:4,capacity:2})
  const first=track.seek(3),last=track.seek(13)
  assert.equal(track.checkpoints,2)
  assert.deepEqual(track.seek(3),first)
  calls.length=0
  assert.deepEqual(track.seek(13),last)
  assert.deepEqual(calls,[12,13])
  assert.throws(()=>track.seek(14,AbortSignal.abort()))
  assert.deepEqual(track.seek(13),last)
  track.dispose()
  assert.throws(()=>track.seek(0))
})
