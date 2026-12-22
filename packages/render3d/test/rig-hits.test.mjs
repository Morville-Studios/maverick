import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validatePhysics } from '../../physics-contract/index.mjs'
import { CharacterPhysics3D, PhysicsContacts3D, contactFrame, queryRigHits3D } from '@maverick/renderer-internal/production'

const read=name=>JSON.parse(readFileSync(new URL('../../physics-contract/fixtures/rig.'+name+'.json',import.meta.url)))
const descriptor=read('physics'), binding=read('binding')
function pose(x=0, frame=6) {
  return {root:{position:[x,0,0]},clip:{id:'strike',frame},
    anchors:{spine:{position:[0,1,0]},hand:{position:[.3,1.1,0]},
      blade:{position:[.4,1.1,0]},braid:{position:[0,1.28,-.12]}}}
}
function snapshot(id,offset=''){
  const data=structuredClone(descriptor)
  data.assetId+=offset
  data.bindingId+=offset
  if(offset==='-b'){
    data.shapes.find(s=>s.id==='fist').geometry.radius*=.9
    for(const key of data.tracks.find(t=>t.shapeId==='fist').keys)key.geometry.radius*=.9
  }
  return validatePhysics(data,{...binding,assetId:data.assetId,bindingId:data.bindingId},id)
}
const fighter=(id='combat',x=0)=>new CharacterPhysics3D(snapshot(id),pose(x))

test('rig hit windows span skipped and looped frames independently of rendering and seeking',()=>{
  function run(hz){
    const source=fighter(), target=fighter('gameplay',.3)
    const world=new PhysicsContacts3D(), result=[]
    let tick=0
    for(let render=1;render<=hz;render++){
      const saved=source.checkpoint()
      const preview=source.preview(pose(0,12-render%12))
      queryRigHits3D(preview,target.frame)
      assert.deepEqual(source.checkpoint(),saved)
      while(tick<Math.floor(render*60/hz)){
        const action={id:'punch',clipId:'strike',frames:12,loop:true,previousFrame:5*tick,frame:5*(tick+1)}
        const sample=t=>[
          {id:'a',action:action.id,frame:source.preview(pose(0,contactFrame(action,t)))},
          {id:'b',frame:target.frame}
        ]
        result.push(...world.step(tick,sample,[action]))
        source.step(pose(0,contactFrame(action)))
        tick++
      }
    }
    return result
  }
  const sixty=run(60)
  assert.deepEqual(run(30),sixty)
  assert.deepEqual(run(120),sixty)
  const fists=sixty.filter(e=>e.sourceShape==='fist')
  assert.equal(fists.filter(e=>e.phase==='enter').length,25)
  assert.equal(fists.filter(e=>e.phase==='exit').length,25)
  assert.deepEqual(fists.slice(0,2).map(e=>[e.tick,e.phase]),[[1,'enter'],[1,'exit']])
})

test('mirrored fast sweep catches a mid-tick target, respects crouch and both masks',()=>{
  const source=fighter(),target=fighter('gameplay',-.3)
  const mirrored=x=>({...pose(x),root:{position:[x,0,0],rotation:[0,1,0,0]}})
  const sample=t=>[{id:'a',action:'jab',frame:source.preview(mirrored(2*t-1))},{id:'b',frame:target.frame}]
  assert.deepEqual(queryRigHits3D(...sample(0).map(item=>item.frame)),[])
  assert.deepEqual(queryRigHits3D(...sample(1).map(item=>item.frame)),[])
  const events=new PhysicsContacts3D().step(0,sample,[],16)
  assert.deepEqual(events.filter(e=>e.sourceShape==='fist').map(e=>e.phase),['enter','exit'])
  const a=source.preview(mirrored(0)),b=target.frame
  const fists=()=>queryRigHits3D(a,b).filter(e=>e.sourceShape==='fist')
  assert.equal(fists().length,1)
  const low=pose(-.3)
  low.anchors.spine.position[1]=.1
  assert.deepEqual(queryRigHits3D(a,target.preview(low)),[])
  const fist=a.shapes.find(s=>s.id==='fist')
  const mask=fist.accepts
  fist.accepts=0
  assert.equal(fists().length,0)
  fist.accepts=mask
  b.shapes.find(s=>s.id==='chest').accepts=0
  assert.equal(fists().length,0)
})

test('two independent builds preserve retained contacts, phase and live velocity at profile boundaries',()=>{
  const target=fighter('gameplay',.3)
  for(const suffix of ['-a','-b']){
    const action={id:'strike-7',frame:6.5}
    const poseAtTick=pose(0,action.frame)
    const actor=new CharacterPhysics3D(snapshot('combat',suffix),poseAtTick)
    actor.step(poseAtTick,[8,0,0])
    const before=actor.checkpoint()
    assert.ok(before.state.some(s=>s.velocity.some(v=>v!==0)))
    actor.switchProfile(snapshot('combat',suffix),poseAtTick)
    assert.deepEqual(actor.checkpoint().state,before.state)
    assert.equal(actor.frame.shapes.find(s=>s.id==='fist').geometry.radius,suffix==='-b' ? .08*.9 : .08)
    const contacts=new PhysicsContacts3D()
    const pair=()=>[{id:'a',action:action.id,frame:actor.frame},{id:'b',frame:target.frame}]
    assert.deepEqual(contacts.step(0,pair).map(e=>e.phase),['enter','enter'])
    assert.throws(()=>contacts.step(1,()=>[pair()[0],pair()[0]]),/duplicate/)
    for(const [tick,id,authority,phases] of [
      [1,'cinematic','baked',['stay','stay']],
      [2,'gameplay','inactive',['exit','exit']],
      [3,'crowd','inactive',[]],
      [4,'lightweight','inactive',[]],
      [5,'combat','live',['enter','enter']]
    ]){
      const selected=snapshot(id,suffix)
      actor.switchProfile(selected,poseAtTick)
      const frame=actor.frame
      assert.equal(frame.profile,id)
      assert.equal(frame.shapes.find(s=>s.id==='tail')?.authority??'inactive',authority)
      assert.equal(frame.tick,tick)
      assert.deepEqual(frame.root,before.root)
      assert.deepEqual(contacts.step(tick,pair).map(e=>e.phase),phases)
      const saved=actor.checkpoint()
      assert.throws(()=>actor.switchProfile(snapshot('combat'),poseAtTick),/Incompatible/)
      assert.deepEqual(actor.checkpoint(),saved)
      actor.step(poseAtTick)
    }
    assert.deepEqual(action,{id:'strike-7',frame:6.5})
    actor.dispose()
  }
})
