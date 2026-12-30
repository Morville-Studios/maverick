import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Quaternion,Vector3} from 'three'
import {limitJointRotation3D as limit,constrainLimb3D,evaluatePose3D,bindPose3D} from '../dist/production.js'

const turn=(x,y,z,angle)=>new Quaternion().setFromAxisAngle(new Vector3(x,y,z),angle)
const rest=turn(0,0,1,.7)
const metadata={rest:rest.toArray(),axis:[1,0,0],swing:.45,twist:[-.15,.3]}
function agree(actual,expected){
  const sign=expected.dot(new Quaternion().fromArray(actual))<0?-1:1
  for(const [i,n] of expected.toArray().entries())assert(Math.abs(n-actual[i]*sign)<2e-6)
}

test('limits use the neutral local axis, both signs, mirrored joints and a stable half turn',()=>{
  for(const sign of [-1,1])for(const mirrored of [-1,1]){
    const q=rest.clone().multiply(turn(0,1,0,1)).multiply(turn(1,0,0,1.2))
    const desired=rest.clone().multiply(turn(0,1,0,.45)).multiply(turn(1,0,0,mirrored>0?.3:.15))
    agree(limit(q.toArray().map(x=>x*sign),{...metadata,axis:[mirrored,0,0]}),desired)
    agree(limit([0,sign,0,0],{...metadata,rest:[0,0,0,1]}),turn(0,1,0,.45))
  }
  for(const invalid of [{axis:[0,0,0]},{rest:[0,0,0,0]},{twist:[1,0]},{swing:Infinity}])
    assert.throws(()=>limit(rest.toArray(),{...metadata,...invalid}),RangeError)
  assert.throws(()=>limit(null,metadata),RangeError)
})

test('limits constrain the actual animation output and preserve unrelated baked channels',()=>{
  const joints=['root','middle','end','fabric'],info={id:'rig',joints,clips:[]}
  const source={id:'one',asset:'rig',morphs:{blink:1,mouth:.4,tongue:.1,corrective:.8},bakedJoints:['fabric']}
  function sample({jointOffsets={}}){
    const worldMatrices=new Float32Array(64),worldRotations=new Float32Array(16)
    const rotations=new Float32Array(16),p=new Vector3(),world=new Quaternion()
    for(const [i,name] of joints.entries()){
      if(i)p.add(new Vector3(1,0,0).applyQuaternion(world))
      const local=name==='end'?rest.clone():new Quaternion()
      local.multiply(new Quaternion().setFromEuler(new Euler(...jointOffsets[name]??[0,0,0])))
      local.toArray(rotations,4*i)
      world.multiply(local).toArray(worldRotations,4*i)
      p.toArray(worldMatrices,16*i+12)
    }
    return {asset:'rig',joints,rotations,worldRotations,worldMatrices}
  }
  const aim={id:'goal',base:'root',middle:'middle',end:'end',target:[2,0,0],pole:[0,1,0],
    orientation:rest.clone().multiply(turn(1,0,0,1)).toArray()}
  const evaluate=constraint=>evaluatePose3D(info,source,sample,{seconds:1,diagnostics:true,
    layers:[{id:'add',offsets:{end:[.1,0,0],fabric:[1,0,0]},mask:{end:1},mode:'additive',weight:1}],
    constraints:[constraint]})
  const limited=evaluate({...aim,endLimit:metadata})
  agree(limited.pose.rotations.slice(8,12),rest.clone().multiply(turn(1,0,0,.3)))
  agree(evaluate(aim).pose.rotations.slice(8,12),new Quaternion().fromArray(aim.orientation))
  assert.deepEqual(limited.actor.morphs,source.morphs)
  assert(!Object.hasOwn(limited.actor.jointOffsets,'fabric'))
  assert.deepEqual(limited.diagnostics.overlaps,[{channel:'end.quaternion',ids:['add','goal']}])
  assert.deepEqual(constrainLimb3D(sample(source),{...aim,endLimit:metadata,weight:0}),{})
  const release=evaluate({...aim,endLimit:metadata,window:{start:0,end:.5}})
  assert(!release.diagnostics.writers.some(w=>w.id==='goal'))
  agree(release.pose.rotations.slice(8,12),rest.clone().multiply(turn(1,0,0,.1)))
})

test('keyed 270 degree motion survives rate changes, pause, reverse and shuffled times',()=>{
  const binding={joints:{local:{target:'end',basis:turn(0,0,1,Math.PI/2).toArray()}}}
  const clip=bindPose3D({duration:3,loop:false,linear:true,tracks:{local:[0,1,2,3].map(time=>({
    time,rot:turn(1,0,0,time*Math.PI/2).toArray().map(n=>time%2?-n:n)
  }))}},binding)
  for(const hz of [24,30,60])for(const rate of [.5,1,2]){
    const count=3*hz/rate
    for(let i=0;i<=count;i++)for(const frame of [i,count-i,i%2?count-(i-1)/2:i/2]){
      const t=rate*frame/hz,q=clip.sampleInto(t).rotations.slice()
      agree(q,turn(0,1,0,t*Math.PI/2))
      assert.deepEqual(clip.sampleInto(t).rotations,q)
    }
  }
})
