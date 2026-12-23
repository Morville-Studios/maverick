import test from 'node:test'
import assert from 'node:assert/strict'
import {validatePhysics} from '../../physics-contract/index.mjs'
import {CharacterPhysics3D} from '../dist/physics.js'

const zero=[0,0,0], identity=[0,0,0,1], axis=[0,0,1]
const link={id:'hinge',a:'top',b:'end',pivotA:[0,-.25,0],pivotB:[0,.25,0],axisA:axis,axisB:axis,
  limitsRad:[-.8,.8],stiffness:0,damping:0}
const pose={root:{position:zero},anchors:{top:{position:[0,1,0]},end:{position:[0,.5,0]}}}

function snapshot(authority='live'){
  const ids=['top','end'], keys={assetId:'link',bindingId:'pair',dimension:'3d'}
  const shapes=ids.map((id,i)=>({id,anchor:id,role:'ragdoll',offset:zero,rotation:identity,
    geometry:{kind:'sphere',radius:.1},material:{massKg:i?1:3,friction:.5,restitution:0},
    group:'solid',accepts:['solid'],excludes:[ids[1-i]]}))
  return validatePhysics({...keys,format:'maverick.physics',version:1,units:'m',tracks:[],
    timebase:{numerator:60,denominator:1},shapes,constraints:[link],channels:[{id:'rig',kind:'body',shapes:ids}],
    profiles:[{id:'fall',shapes:ids,constraints:['hinge'],tiers:['gameplay'],requires:[],fallback:null,
      channels:[{id:'rig',authority}],budget:{iterations:24,substeps:4}}],defaultProfile:'fall'},
    {...keys,anchors:ids.map(id=>({id,kind:'socket'})),clips:[],groups:[{id:'solid',bit:0}],tier:'gameplay',features:[]})
}

const setup=(options={})=>new CharacterPhysics3D(snapshot(),pose,60,0,options)
const near=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y)
test('a selected-body impulse has the requested momentum, inherited motion and point torque',()=>{
  const actor=setup()
  actor.impact('end',[1,0,0],{point:[0,.6,0],motion:[{id:'end',velocity:[2,3,4],angular:[0,0,1]}]})
  const [top,end]=actor.checkpoint().state
  assert.deepEqual(top.velocity,zero)
  assert.deepEqual(end.velocity,[3,3,4])
  near(end.angular[2],1-.1/(.4*.1*.1))
  assert.throws(()=>actor.impact('end',[1,0,0]),/Unavailable/)
  actor.recover(pose)
  actor.impact('end',[0,0,-45],{maxSpeedChange:6})
  const [a,b]=actor.checkpoint().state
  assert.equal(b.velocity[2],-6)
  assert.equal(3*a.velocity[2]+b.velocity[2],-45)
  actor.recover(pose)
  actor.fall('end',[0,0,-45])
  assert.deepEqual(actor.checkpoint().state.map(b=>b.velocity[2]),[-45,-45])
})

test('invalid impact and baked authority preserve the former pose',()=>{
  const actor=setup(), saved=actor.checkpoint()
  for(const options of [{point:[0,NaN,0]},{motion:[{id:'missing'}]},{maxSpeedChange:0}])
    assert.throws(()=>actor.impact('end',[0,1,0],options))
  assert.deepEqual(actor.checkpoint(),saved)
  const baked=new CharacterPhysics3D(snapshot('baked'),pose)
  assert.throws(()=>baked.impact('top',[0,1,0]),/baked/)
  assert.equal(baked.frame.owner,'controller')
  assert.throws(()=>setup({joints:[{id:'hinge',swing:-1}]}),/angle/)
  assert.throws(()=>setup({joints:[{id:'hinge',axisA:zero}]}),/axis/)
  assert.throws(()=>setup({probes:[{body:'end',offset:zero,radius:0}]}),/probe/)
})

test('no imposed spin, impulse torque moves the torso, while limits and deterministic seek hold',()=>{
  const actor=setup()
  actor.impact('end',[2,0,0])
  assert.ok(actor.checkpoint().state.every(s=>Math.hypot(...s.angular)===0))
  function play(){
    const frames=[]
    for(let i=0;i<120;i++){
      const frame=actor.step(pose)
      const [a,b]=frame.shapes
      assert.ok(a.position[1]>=.1&&b.position[1]>=.1)
      const q=a.rotation, r=b.rotation
      const twist=2*Math.acos(Math.min(1,Math.abs(q.reduce((n,v,k)=>n+v*r[k],0))))
      assert.ok(twist<.83,twist.toFixed(3))
      frames.push(frame)
    }
    return frames
  }
  const cp=actor.checkpoint(),first=play()
  assert.ok(first.some(f=>Math.abs(f.shapes[0].rotation[2])>.1))
  actor.restore(cp,pose)
  assert.deepEqual(play(),first)
  const here=actor.recover(pose)
  near(here.position[1],0)
  assert.equal(actor.frame.owner,'controller')
})

test('extra contact spheres support a rotating assembly on a raised obstacle',()=>{
  const opts={probes:[{body:'end',offset:[.1,-.12,0],radius:.08}],
    joints:[{id:'hinge',swing:.6,limitsRad:[-.3,.3],stops:[{axisA:axis,axisB:axis,angle:.4}]}]}
  const actor=setup(opts)
  opts.probes[0].offset[1]=1
  const platform={id:'raised',role:'solid',geometry:{kind:'box',halfExtents:[10,.05,10]},
    position:[0,.05,0],rotation:identity,accepts:-1,group:-1}
  actor.impact('top',[.2,0,0])
  for(let i=0;i<90;i++){
    const {shapes:[,end]}=actor.step(pose,zero,[platform])
    const [x,y,z,w]=end.rotation
    const probeY=end.position[1]+.2*(x*y+z*w)-.12*(1-2*(x*x+z*z))
    assert.ok(probeY>=.18-1e-8,'contact '+probeY)
  }
  for(const b of actor.checkpoint().state)assert.ok(Math.abs(b.velocity[1])<1)
})

test('secondary hits add momentum and torque without restarting the fall',()=>{
  const actor=setup()
  assert.throws(()=>actor.applyImpulse('end',[1,0,0]),/No falling body/)
  actor.impact('top',[3,0,0],{motion:[{id:'end',velocity:[0,3,1],angular:[1,2,3]}]})
  const snapshot=actor.checkpoint()
  assert.throws(()=>actor.applyImpulse('end',[1,0,0],{motion:[]}),/Initial motion/)
  assert.throws(()=>actor.applyImpulse('missing',[1,0,0]),/No falling body/)
  assert.throws(()=>actor.applyImpulse('end',[1,0,0],{point:[0,NaN,0]}))
  assert.deepEqual(actor.checkpoint(),snapshot)
  actor.applyImpulse('end',[1,0,0],{point:[0,.6,0]})
  const [top,end]=actor.checkpoint().state
  assert.deepEqual(top.velocity,[1,0,0])
  assert.deepEqual(end.velocity,[1,3,1])
  near(end.angular[2],3-.1/(.4*.1*.1))
  actor.applyImpulse('end',[0,0,-45],{maxSpeedChange:6})
  const [a,b]=actor.checkpoint().state
  assert.deepEqual(a.velocity,[1,0,-13])
  assert.deepEqual(b.velocity,[1,3,-5])
  const repeat=()=>{
    actor.step(pose)
    actor.applyImpulse('end',[0,1,0])
    return actor.step(pose)
  }
  const hit=actor.checkpoint(), frame=repeat()
  actor.restore(hit,pose)
  assert.deepEqual(repeat(),frame)
  actor.recover(pose)
  assert.throws(()=>actor.applyImpulse('top',[1,0,0]),/No falling body/)
  actor.dispose()
})
