import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validatePhysics} from '../../physics-contract/index.mjs'
import {CharacterPhysics3D,cameraSegment3D} from '../dist/runtime-physics.js'
import {idleRig,zero,lens,impulse,launch} from './idle-rig.mjs'
import {rotate,add} from '../dist/rig-math.js'

const {snapshot,pose,probes,joints}=idleRig(validatePhysics)
const setup=()=>new CharacterPhysics3D(snapshot,pose,60,0,{probes,joints,rest:true})
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
function simple(names,geometry={kind:'sphere',radius:.25},rotation=[0,0,0,1],options={},friction=.5){
  const copy=structuredClone(snapshot),anchors={}
  copy.profile.shapes=names
  copy.profile.constraints=[]
  copy.descriptor.shapes=names.map((id,i)=>{
    anchors[id]={position:[0,0,-i]}
    const shape=copy.descriptor.shapes.find(s=>s.id===id)
    shape.material.friction=friction
    return {...shape,geometry,rotation}
  })
  const sample={root:{position:zero},anchors}
  return {actor:new CharacterPhysics3D(copy,sample,60,-.25,options),sample}
}

test('inclusive nearest segment, ordered ties, filter, zero, inside and miss',()=>{
  const {actor,sample}=simple(['pelvis','head'])
  const from=[0,0,2],to=[0,0,-2],before=actor.checkpoint()
  const hit=actor.segment(from,to)
  assert.equal(hit.body,'pelvis')
  assert.equal(hit.distance,1.75)
  assert.deepEqual(hit.point,[0,0,.25])
  assert.deepEqual(hit.normal,[0,0,1])
  assert.equal(actor.segment(from,to,{ids:['head']}).distance,2.75)
  assert.equal(actor.segment(from,to,{roles:['hurtbox']}),undefined)
  assert.equal(actor.segment(from,to,{groupMask:2}),undefined)
  assert.equal(actor.segment(from,[0,0,.5]),undefined)
  assert.equal(actor.segment(from,[0,0,.25]).distance,1.75)
  assert.equal(actor.segment(zero,to).distance,0)
  assert.equal(actor.segment(zero,zero),undefined)
  assert.throws(()=>actor.segment(zero,[NaN,0,0]))
  assert.deepEqual(before,actor.checkpoint())
  before.state[1].position=zero
  actor.restore(before,sample)
  assert.equal(actor.segment(from,to).body,'pelvis')
})

test('oriented capsule side, cap, box and lone extra fingertip',()=>{
  const q=[0,0,Math.SQRT1_2,Math.SQRT1_2]
  const cap=simple(['pelvis'],{kind:'capsule',radius:.1,height:1,axis:[0,1,0]},q).actor
  near(cap.segment([.3,0,2],[.3,0,-2]).distance,1.9)
  near(cap.segment([2,0,0],zero).distance,1.5)
  const box=simple(['pelvis'],{kind:'box',halfExtents:[.1,.4,.15]},q).actor
  near(box.segment([2,0,0],zero).distance,1.6)
  const {actor}=simple(['pelvis'],undefined,q,{probes:[{body:'pelvis',offset:[0,-.5,0],radius:.05}]})
  const from=[.5,0,2],to=[.5,0,-1]
  const hit=actor.segment(from,to)
  near(hit.distance,1.95)
  assert.equal(hit.probe,0)
  assert.equal(actor.segment(from,to,{probes:false}),undefined)
})

test('camera, moving and restored targets, second off-axis hit',()=>{
  const rig=setup()
  const cast=(xy)=>{const {from,to}=cameraSegment3D(lens,xy,1);return rig.segment(from,to)}
  const hit=cast([0,0])
  assert.equal(hit.body,'spine_upper')
  assert.equal(cast([.95,.99]),undefined)
  const ortho=cameraSegment3D({...lens,kind:'orthographic',height:2},[.5,1],2)
  near(ortho.from[0],1);near(ortho.to[0],1);near(ortho.to[1],2.38)
  assert.throws(()=>cameraSegment3D(lens,[0,0],0))
  rig.impact(hit.body,impulse,{point:hit.point,maxSpeedChange:6})
  for(let i=0;i<30;i++)rig.step(pose)
  const saved=rig.checkpoint(),hand=saved.state.find(b=>b.id==='right_hand')
  const query=()=>rig.segment(add(hand.position,[.02,0,1]),add(hand.position,[.02,0,-1]),{ids:[hand.id]})
  const current=query()
  assert.equal(current.body,hand.id)
  rig.applyImpulse(current.body,[0,0,-.25],{point:current.point})
  const after=rig.checkpoint(),newHand=after.state.find(b=>b.id===hand.id)
  assert.equal(after.tick,saved.tick)
  assert.deepEqual(newHand.position,hand.position)
  assert.notDeepEqual(newHand.angular,hand.angular)
  rig.step(pose)
  rig.restore(saved,pose)
  assert.deepEqual(query(),current)
})

test('support sustains rest, same-tick wake, replay, obstacle, recovery and disposal',t=>{
  const rig=setup()
  rig.impact('spine_upper',impulse,launch)
  let slept,peak=0
  for(let i=1;i<=1200;i++){
    rig.step(pose)
    const motion=rig.motion
    if(motion.quietTicks)peak=Math.max(peak,motion.jitter)
    if(motion.sleeping)slept??=i
    if(slept)assert.ok(motion.sleeping)
  }
  assert.ok(slept<1200)
  assert.equal(rig.motion.quietTicks,33)
  assert.equal(rig.motion.linear+rig.motion.angular,0)
  t.diagnostic(JSON.stringify({slept,peak}))
  const saved=rig.checkpoint()
  function wake(){
    rig.applyImpulse('right_hand',[1,1,0])
    assert.equal(rig.frame.tick,1200)
    assert.equal(rig.motion.sleeping,false)
    rig.step(pose)
    return rig.checkpoint()
  }
  const replay=wake()
  rig.restore(saved,pose)
  assert.deepEqual(wake(),replay)
  rig.restore(saved,pose)
  const obstacle={...rig.frame.shapes[0],position:add(rig.frame.shapes[0].position,[0,.1,0])}
  rig.step(pose,zero,[obstacle])
  assert.ok(!rig.motion.sleeping&&rig.motion.linear>0)
  rig.recover(pose)
  assert.equal(rig.frame.owner,'controller')
  rig.dispose()
  assert.throws(()=>rig.segment(zero,zero))
  assert.throws(()=>rig.motion)
})

test('no sleeping during sliding, a detached fall or external input',()=>{
  const {actor,sample}=simple(['head'],undefined,undefined,{rest:true},0)
  actor.fall('head',[.05,0,0])
  for(let i=0;i<60;i++)actor.step(sample)
  assert.ok(!actor.motion.sleeping&&actor.motion.linear>0)
  const pair=simple(['head','pelvis'],undefined,undefined,{rest:true})
  pair.actor.fall('head')
  const saved=pair.actor.checkpoint()
  saved.state[1].position=[0,100,0]
  pair.actor.restore(saved,pair.sample)
  for(let i=0;i<60;i++)pair.actor.step(pair.sample)
  assert.equal(pair.actor.motion.supported,false)
  const fixed=simple(['head'],undefined,undefined,{rest:true})
  fixed.actor.fall('head')
  for(let i=0;i<60;i++)fixed.actor.step(fixed.sample,[1,0,0])
  assert.equal(fixed.actor.motion.sleeping,false)
})

test('five analytical releases retain launch momentum, stops and fingertip clearance',()=>{
  for(const phase of [0,.14,.31,.5,.86]){
    const fixture=idleRig(validatePhysics,phase)
    const rig=new CharacterPhysics3D(fixture.snapshot,fixture.pose,60,0,{...fixture,rest:true})
    const {shapes}=fixture.snapshot.descriptor
    rig.impact('spine_upper',impulse,launch)
    near(rig.checkpoint().state.reduce((p,b,i)=>p+b.velocity[2]*shapes[i].material.massKg,0),impulse[2])
    for(let i=0;i<240;i++){
      const frame=rig.step(fixture.pose)
      const byId=new Map(frame.shapes.map(b=>[b.id,b]))
      for(const p of fixture.probes){
        const b=byId.get(p.body)
        assert.ok(b.position[1]+rotate(b.rotation,p.offset)[1]>=p.radius-1e-8)
      }
      for(const j of fixture.snapshot.descriptor.constraints){
        const a=rotate(byId.get(j.a).rotation,[0,1,0]),b=rotate(byId.get(j.b).rotation,[0,1,0])
        assert.ok(a.reduce((n,v,k)=>n+v*b[k],0)>Math.cos(1.1))
      }
    }
  }
})
