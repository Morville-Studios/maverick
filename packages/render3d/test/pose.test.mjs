import test from 'node:test'
import assert from 'node:assert/strict'
import { Quaternion, Vector3, Euler } from 'three'
import { bindPose3D, layerPose3D, aimJoint3D, solveLimb3D } from '../dist/pose.js'

const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+' != '+b)
const identity = [0,0,0,1]
const half = Math.SQRT1_2
const clip = {
  duration:1,linear:true,root:'pelvis',
  tracks:{
    pelvis:[{time:0,pos:[0,0,0]},{time:1+Number.EPSILON,pos:[2,0,0]}],
    hand_l:[{time:0,rot:identity},{time:1,rot:new Float32Array([half,0,0,half])}]
  },
  events:[{time:.75,name:'right'},{time:.25,name:'left'}]
}
const joints = {pelvis:{target:'hips'},hand_l:{target:'hand',basis:[0,0,half,half]}}

test('retarget basis, stride, masked gesture and absolute sample remain independent',()=>{
  const actor=bindPose3D(clip,{joints,stride:1.5})
  const offset=actor.sample(.5)
  near(offset.hand[1],Math.PI/4)
  const gesture=layerPose3D(offset,{hand:[0,.2,0],hips:[0,.8,0]},.5,{hand:.5},'additive')
  near(gesture.hand[1],Math.PI/4+.05)
  near(gesture.hips[1],0)
  near(layerPose3D(offset,{hand:[0,0,0]},.5).hand[1],Math.PI/8)
  assert.deepEqual(actor.sample(1.5),offset)
  assert.deepEqual(actor.cursor().advance(1).delta,[3,0,0])
  assert.deepEqual(bindPose3D(clip,{joints}).cursor().advance(1).delta,[2,0,0])
})

test('loop events fire once in order and seek does not replay a crossed interval',()=>{
  const motion=bindPose3D(clip,{joints})
  const a=motion.cursor(), b=motion.cursor(.75)
  const result=a.advance(1.25)
  near(result.delta[0],2.5)
  assert.deepEqual(result.events.map(e=>e.name),['left','right','left'])
  assert.deepEqual(a.advance(1.25),{delta:[0,0,0],events:[]})
  assert.equal(b.advance(1.25).events.length,1)
  assert.throws(()=>a.advance(.25),/seek/)
  a.seek(.25)
  assert.equal(a.advance(.5).events.length,0)
  const single=bindPose3D({...clip,loop:false},{joints}).cursor()
  near(single.advance(3).delta[0],2)
  near(single.advance(4).delta[0],0)
})

test('rejects ambiguous bindings and invalid samples before changing time',()=>{
  assert.throws(()=>bindPose3D(clip,{joints:{...joints,hand_l:{target:'hips'}}}),/Duplicate/)
  assert.throws(()=>bindPose3D(clip,{joints:{...joints,extra:{target:'foo'}}}),/Missing track/)
  const cursor=bindPose3D(clip,{joints}).cursor()
  assert.throws(()=>cursor.advance(Infinity))
  assert.throws(()=>cursor.advance(1e9),/smaller/)
  near(cursor.advance(.5).delta[0],1)
})

test('two differently proportioned arms reach a shared point with local offsets under a rotated parent',()=>{
  const goal=new Vector3(1,.8,.3)
  for(const [a,b] of [[1,1],[.65,.95]]) {
    const rot=new Quaternion().setFromEuler(new Euler(.1,.4,.5))
    const first=new Vector3(a,0,0).applyQuaternion(rot)
    const second=new Vector3(b,0,0).applyQuaternion(rot)
    const result=solveLimb3D({base:[0,0,0],middle:first.toArray(),end:first.clone().add(second).toArray(),
      target:goal.toArray(),pole:[0,0,1],baseRotation:rot.toArray(),middleRotation:rot.toArray()})
    const upper=rot.clone().multiply(new Quaternion().setFromEuler(new Euler(...result.baseOffset)))
    const lower=upper.clone().multiply(new Quaternion().setFromEuler(new Euler(...result.middleOffset)))
    const endpoint=new Vector3(a,0,0).applyQuaternion(upper).add(new Vector3(b,0,0).applyQuaternion(lower))
    near(endpoint.distanceTo(goal),0)
    near(result.error,0)
  }
})

test('planted target, gaze limit and unreachable joint constraints',()=>{
  const leg={base:[0,1,0],middle:[0,.4,0],end:[0,-.2,0],pole:[0,0,1],baseRotation:identity,middleRotation:identity}
  for(const x of [0,.1,.2]) {
    const planted=solveLimb3D({...leg,base:[x,1,0],middle:[x,.4,0],end:[x,-.2,0],target:[0,0,0]})
    near(planted.error,0)
  }
  const result=solveLimb3D({...leg,target:[0,1,0],bend:[0,Math.PI/2]})
  near(result.error,Math.sqrt(.72))
  near(aimJoint3D([0,0,0],[1,0,0],[0,0,1],identity,.2)[1],.2)
  assert.throws(()=>solveLimb3D({...leg,target:[1,1,1],bend:[2,1]}),/Invalid/)
})

test('sampleInto preserves non-root translations and basis quaternions without double root motion',()=>{
  const target=bindPose3D({...clip,tracks:{...clip.tracks,
    hand_l:[{time:0,pos:[0,0,0]},{time:1,pos:[2,0,0],rot:[half,0,0,half]}]}},{joints})
  const result=target.sampleInto(.5)
  assert.deepEqual(result.joints,['hips','hand'])
  near(result.translations[0],0)
  near(result.translations[4],1)
  near(result.rotations[5],Math.sin(Math.PI/8))
  assert.equal(target.sampleInto(.5,result,false),result)
  near(result.translations[0],1)
  target.sampleInto(1,result)
  near(result.translations[4],0)
  assert.throws(()=>target.sampleInto(0,{...result,joints:['hand','hips']}),/binding/)
})
