import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Quaternion,Vector3} from 'three'
import {bindPose3D} from '../dist/pose.js'
import {evaluatePose3D} from '../dist/pose-evaluation.js'
import {facialTrack3D} from '../dist/character-performance.js'
import {inspectJointPath3D} from '../dist/motion14/index.js'

const xAngle=a=>new Quaternion().setFromAxisAngle(new Vector3(1,0,0),a).toArray()
const limit={rest:xAngle(0),axis:[1,0,0],twist:[-.4,.6]}
const tolerance=1e-6
test('holding a joint still does not accumulate travel, even when quaternion signs flip',()=>{
  const times=Array.from({length:121},(_,i)=>i)
  const q=new Quaternion(29,2,3,4).normalize().toArray()
  const hold=inspectJointPath3D(times,t=>t%2?q.map(v=>-v):q,{maxTravel:0,tolerance,shortest:true})
  assert.equal(hold.travel,0)
  assert.equal(hold.distance,0)
  assert.equal(hold.firstViolation,undefined)
})

test('small real rotations count towards travel and joint correction without a dead zone',()=>{
  const times=Array.from({length:121},(_,i)=>i)
  const path=inspectJointPath3D(times,t=>xAngle(t*1e-9),{maxTravel:5e-9,tolerance:1e-10})
  assert.ok(Math.abs(path.travel-120e-9)<1e-18)
  assert.equal(path.firstViolation,6)
  const locked=inspectJointPath3D([0,1],t=>xAngle(t*1e-9),{
    limit:{...limit,twist:[0,0]},tolerance:1e-10
  })
  assert.equal(locked.firstViolation,1)
  assert.ok(Math.abs(locked.maxCorrection-1e-9)<1e-18)
  for(const [swing,expected] of [[0,1e-9],[5e-10,5e-10],[1,0]]){
    const arc=inspectJointPath3D([0,1],t=>[0,Math.sin(t*5e-10),0,Math.cos(t*5e-10)],{
      limit:{...limit,swing},tolerance:1e-10
    })
    assert.ok(Math.abs(arc.maxCorrection-expected)<1e-18)
    assert.equal(arc.status,expected?'failed':'sampled')
  }
})

test('the first detour keeps its timestamp when the clip continues or exceeds another limit',()=>{
  const times=Array.from({length:49},(_,i)=>i/48)
  const turn=t=>xAngle(t*1.5*Math.PI)
  const options={tolerance,shortest:true}
  assert.equal(inspectJointPath3D(times.slice(0,33),turn,options).firstViolation,undefined)
  for(const length of [34,49]){
    const result=inspectJointPath3D(times.slice(0,length),turn,{...options,maxTravel:4})
    assert.equal(result.firstViolation,33/48)
    assert.equal(result.status,'failed')
  }
  const full=inspectJointPath3D(times,turn,options)
  assert.equal(full.firstViolation,33/48)
  assert.ok(Math.abs(full.distance-Math.PI/2)<tolerance)
  assert.ok(Math.abs(full.travel-1.5*Math.PI)<tolerance)
  assert.equal(inspectJointPath3D(times,turn,{tolerance}).firstViolation,undefined)
})

test('signed limits check intermediate rotations even if endpoints match and preserve intended turns',()=>{
  const times=Array.from({length:49},(_,i)=>i/48)
  const full=t=>xAngle(t*2*Math.PI)
  const violation=inspectJointPath3D(times,full,{limit,tolerance})
  assert.equal(violation.status,'failed')
  assert.equal(violation.firstViolation,5/48)
  assert.ok(violation.distance<tolerance&&Math.abs(violation.travel-2*Math.PI)<tolerance)
  const turn=t=>xAngle(t*1.5*Math.PI)
  assert.equal(inspectJointPath3D(times,turn,{tolerance,shortest:true}).status,'failed')
  assert.equal(inspectJointPath3D(times,turn,{tolerance,maxTravel:Math.PI}).status,'failed')
  assert.equal(inspectJointPath3D(times,turn,{tolerance}).status,'unknown')
  const track=bindPose3D({duration:1,loop:false,linear:true,tracks:{
    axis:[0,1].map(time=>({time,rot:turn(time)}))
  }},{joints:{axis:{target:'tilt'}}})
  const short=inspectJointPath3D(times,t=>track.sampleInto(t).rotations,
    {limit:{...limit,twist:[-2,1]},tolerance,shortest:true})
  assert.equal(short.status,'sampled')
  assert.ok(Math.abs(short.travel-Math.PI/2)<tolerance)
  assert.throws(()=>inspectJointPath3D([1,0],full,{tolerance}),RangeError)
  assert.throws(()=>inspectJointPath3D(times,()=>[0,0,0,0],{tolerance}),RangeError)
})

const info={id:'rig',joints:['root','arm','tip','wave','head','eye','spare'],clips:[],morphs:['mouth','brow']}
const actor={asset:'rig',id:'a',bakedJoints:['spare']}
function sample({jointOffsets={}}){
  const {joints}=info
  const rotations=new Float32Array(joints.length*4),worldRotations=rotations.slice()
  const worldMatrices=new Float32Array(joints.length*16)
  const q=new Quaternion(),p=new Vector3()
  for(const [i,id] of joints.entries()){
    if(i)p.add(new Vector3(1,0,0).applyQuaternion(q))
    const local=new Quaternion().setFromEuler(new Euler(...jointOffsets[id]??[0,0,0]))
    local.toArray(rotations,i*4)
    q.multiply(local).toArray(worldRotations,i*4)
    p.toArray(worldMatrices,i*16+12)
  }
  return {asset:'rig',joints,worldMatrices,worldRotations,rotations}
}
const hold={id:'grip',base:'root',middle:'arm',end:'tip',pole:[0,1,0],target:[1,1,0],
  orientation:xAngle(.7),window:{start:0,end:1,attack:.125,release:.125}}
test('all competing controls named, masking drops conflicting offsets without disturbing baked channels',()=>{
  const constraints=['grip','reach','jab'].map(id=>({...hold,id}))
  assert.throws(()=>evaluatePose3D(info,actor,sample,{seconds:.5,constraints}),/tip \(grip, reach, jab\)/)
  const layer={id:'sway',mode:'additive',weight:1,offsets:{wave:[1,0,0],spare:[1,0,0]}}
  assert.throws(()=>evaluatePose3D(info,actor,sample,{seconds:.5,layers:[layer]}),/Conflicting joint owner/)
  const result=evaluatePose3D(info,actor,sample,{seconds:.5,layers:[{...layer,mask:{wave:1}}],
    limits:{wave:limit},diagnostics:true})
  assert.deepEqual(result.pose.rotations.slice(-4),Float32Array.from(xAngle(0)))
  assert.deepEqual(result.diagnostics.overlaps,[{channel:'wave.quaternion',ids:['sway','limit/wave']}])
  assert.ok(result.pose.rotations.slice(12,16).every((v,i)=>Math.abs(v-xAngle(.6)[i])<tolerance))
})

test('absolute pose, facial contact and extracted travel match across half frames, pause, seek, reverse and reopen',()=>{
  const clip={duration:1,loop:false,root:'root',linear:true,tracks:{
    root:[{time:0,pos:[0,0,0]},{time:1,pos:[.81,0,0]}],
    head:[{time:0,rot:xAngle(0)},{time:1,rot:xAngle(.4)}]
  }}
  const binding={joints:{root:{target:'root'},head:{target:'head'}}}
  const keys=[{seconds:0,weight:0},{seconds:.495,weight:0},{seconds:.5,weight:1},
    {seconds:.505,weight:0},{seconds:1,weight:0}]
  const face=facialTrack3D(info,[{name:'speech',keys,morphs:{mouth:1}},
    {name:'expression',keys:[{seconds:0,weight:.2},{seconds:1,weight:.6}],morphs:{brow:1},joints:{eye:[.1,0,0]}}])
  function evaluate(bound,t){
    const aimed=face(actor,t)
    const result=evaluatePose3D(info,aimed,sample,{seconds:t,diagnostics:true,
      layers:[{id:'turn',mode:'override',weight:1,offsets:bound.sample(t),mask:{head:1}},
        {id:'wave',mode:'additive',weight:Math.min(1,4*t,4*(1-t)),offsets:{wave:[Math.sin(4*Math.PI*t),0,0]}}],
      constraints:[hold],limits:{wave:limit,tip:limit}})
    assert.deepEqual(result.pose,sample(result.actor))
    assert.deepEqual(result.diagnostics.after,result.pose)
    assert.equal(result.actor.morphs.mouth,t===.5?1:0)
    assert.ok(!Object.hasOwn(result.actor.jointOffsets,'spare'))
    const rot=new Quaternion().fromArray(result.pose.rotations,12)
    const pitch=2*Math.atan2(rot.x,rot.w)
    assert.ok(pitch>=-.4-tolerance&&pitch<=.6+tolerance)
    return result
  }
  const bound=bindPose3D(clip,binding)
  const reopened=bindPose3D(JSON.parse(JSON.stringify(clip)),binding)
  // 240 ticks/s represents every half-frame at all three rates exactly.
  const shared=new Map()
  let matches=0
  for(const hz of [24,30,60]){
    const cursor=bound.cursor()
    let travel=0
    const sequence=[]
    for(let i=0;i<=2*hz;i++){
      const t=i/(2*hz)
      assert.equal(bound.sampleInto(t).translations[0],0)
      travel+=cursor.advance(t).delta[0]
      assert.equal(cursor.advance(t).delta[0],0)
      assert.ok(Math.abs(travel-.81*t)<tolerance)
      const tick=i*(120/hz),result=evaluate(bound,t)
      if(shared.has(tick)){
        const reference=shared.get(tick)
        assert.deepEqual(result.pose,reference.pose,'cross-rate pose at '+tick)
        assert.deepEqual(result.actor.morphs,reference.actor.morphs,'cross-rate face at '+tick)
        assert.ok(Math.abs(reference.travel-travel)<tolerance,'cross-rate travel at '+tick)
        matches++
      }else shared.set(tick,{...result,travel})
      sequence.push(result)
    }
    for(let i=2*hz;i>=0;i--)assert.deepEqual(evaluate(reopened,i/(2*hz)),sequence[i])
    for(const t of [.75,.125,1,.5,0,.5])assert.deepEqual(evaluate(bound,t),evaluate(reopened,t))
  }
  // 13 common 24/30 Hz samples, then 73 samples shared with 60 Hz.
  assert.equal(matches,86)
})
