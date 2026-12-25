import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Quaternion,Vector3} from 'three'
import {constrainLimb3D,evaluatePose3D} from '../dist/production.js'

const joints=['root','middle','end']
const actor={id:'a',asset:'rig'}
const info={id:'rig',joints,clips:[]}
const input={id:'pull',base:'root',middle:'middle',end:'end',target:[1,1,0],pole:[0,1,0],orientation:[0,0,0,1]}
function sample({jointOffsets={}}){
  const worldMatrices=new Float32Array(48),worldRotations=new Float32Array(12)
  const p=new Vector3(),q=new Quaternion()
  for(const [i,id] of joints.entries()){
    if(i)p.add(new Vector3(1,0,0).applyQuaternion(q))
    q.multiply(new Quaternion().setFromEuler(new Euler(...jointOffsets[id]??[0,0,0])))
    q.toArray(worldRotations,i*4)
    p.toArray(worldMatrices,i*16+12)
  }
  return {asset:'rig',joints,worldMatrices,worldRotations}
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const solve=c=>sample({jointOffsets:constrainLimb3D(sample(actor),{...input,...c})})
test('limb goals follow a rotated rigid reference, pole and angular limits',()=>{
  const h=Math.SQRT1_2
  const pose=solve({target:[1,0,0],reference:{position:[1,0,0],rotation:[0,0,h,h]}})
  near(pose.worldMatrices[44],1);near(pose.worldMatrices[45],1)
  near(Math.abs(pose.worldRotations[10]),h)
  near(pose.worldMatrices[29],1)
  near(solve({pole:[1,0,0]}).worldMatrices[29],0)
  const limited=solve({bend:[0,Math.PI/3]})
  near(Math.hypot(limited.worldMatrices[44],limited.worldMatrices[45]),Math.sqrt(3))
  assert.throws(()=>solve({middle:'end'}),/Invalid limb/)
  assert.throws(()=>solve({weight:1.01}),/weight/)
})
test('absolute fades evaluate at the same weight in reverse and leave input immutable',()=>{
  const window={start:1,end:3,attack:.5,release:.5}
  const source=Object.freeze({...actor,jointOffsets:{end:[.1,0,0]}})
  function evaluate(seconds){
    return evaluatePose3D(info,source,sample,{seconds,diagnostics:true,constraints:[{...input,window}]})
  }
  const held=evaluate(2)
  near(held.pose.worldMatrices[44],1)
  near(held.pose.worldMatrices[45],1)
  near(held.pose.worldRotations[8],0)
  const fade=evaluate(2.75)
  assert.deepEqual(fade.pose,evaluate(1.25).pose)
  near(fade.diagnostics.writers.at(-1).effectiveWeight,.5)
  near(evaluate(1.125).diagnostics.writers.at(-1).effectiveWeight,.15625)
  for(const t of [0,1,3,8])assert.deepEqual(evaluate(t).pose,sample(source))
  assert.deepEqual(evaluate(2),held)
})
test('baked channels, duplicate writers and illegal windows fail explicitly',()=>{
  function run(constraints,extra={}){
    return evaluatePose3D(info,{...actor,...extra},sample,{seconds:2,constraints})
  }
  assert.throws(()=>run([input],{bakedJoints:['middle']}),/Conflicting joint owner/)
  assert.throws(()=>run([input,{...input,id:'second'}]),/Competing constraints/)
  assert.throws(()=>run([{...input,window:{start:0,end:1,release:2}}]),/window/)
  assert.throws(()=>run([{...input,weight:NaN}]),/weight/)
})
