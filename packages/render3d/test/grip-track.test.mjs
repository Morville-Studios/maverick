import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Quaternion,Vector3} from 'three'
import {gripTrack3D} from '../dist/grip-track.js'
import {evaluatePose3D} from '../dist/pose-evaluation.js'

const rotation=z=>new Quaternion().setFromEuler(new Euler(0,0,z)).toArray()
function pose(id,seconds){
  const state={id,seconds,revision:'v1'}
  if(id==='prop')return {...state,position:[1,1,0],rotation:rotation(Math.PI/2)}
  if(id==='left')return {...state,position:[.96,1+seconds*.08,0],rotation:rotation(.4*seconds)}
  if(id==='right')return {...state,position:[1.1,1,seconds-.25],rotation:rotation(-seconds)}
}
const spans=[{support:'left',start:0,end:.25},{support:'right',start:.25,end:.5}]
const point=(a,b)=>new Vector3(...a).distanceTo(new Vector3(...b))
const angle=(a,b)=>new Quaternion(...a).normalize().angleTo(new Quaternion(...b).normalize())

test('R04 20 mm lift, 0.1 radian turn, moving prop transfer and release',()=>{
  const track=gripTrack3D('prop',spans,pose)
  const path=[0,.06,.12,.19,.249,.25,.26,.33,.499,.5].map(t=>[t,track(t)])
  for(const [t,held] of path.slice().reverse())assert.deepEqual(track(t),held)
  for(const [t,held] of path){
    if(t===.5){assert.equal(held,undefined);continue}
    const socket=pose(held.support,t)
    const local=new Quaternion(...socket.rotation).invert()
    const anchor=new Vector3(...held.position).sub(new Vector3(...socket.position)).applyQuaternion(local)
    const orientation=local.multiply(new Quaternion(...held.rotation))
    const initial=track(t<.25?0:.25).constraint
    assert.ok(point(anchor.toArray(),initial.target)<1e-10)
    assert.ok(angle(orientation.toArray(),initial.orientation)<1e-7)
  }
  const transfer=track(.25),expected=[.96+.04*Math.cos(.1),1.02+.04*Math.sin(.1),0]
  assert.ok(point(transfer.position,expected)<1e-10)
  assert.ok(angle(transfer.rotation,rotation(.1+Math.PI/2))<1e-7)
  assert.equal(transfer.support,'right')
  assert.equal(track(-.1),undefined)
  transfer.constraint.target[0]+=9
  assert.deepEqual(track(.25),path[5][1])
})

test('R04 hold drives the actual evaluator and release applies no joint corrections',()=>{
  const joints=['base','middle','hand'],source={id:'a',asset:'rig',jointOffsets:{middle:[0,0,Math.PI/2]}}
  const info={id:'rig',joints,clips:[]}
  const grip=gripTrack3D('hand',[spans[0]],(id,t)=>id==='hand'?{...pose('prop',t),id}:pose(id,t))
  function sample({jointOffsets}){
    const worldMatrices=new Float32Array(48),worldRotations=new Float32Array(12)
    const p=new Vector3(),q=new Quaternion()
    for(const [i,name] of joints.entries()){
      if(i)p.add(new Vector3(1,0,0).applyQuaternion(q))
      q.multiply(new Quaternion().setFromEuler(new Euler(...jointOffsets[name]??[0,0,0])))
      q.toArray(worldRotations,i*4)
      p.toArray(worldMatrices,i*16+12)
    }
    return {asset:'rig',joints,worldMatrices,worldRotations}
  }
  let distance=0,radians=0
  for(const seconds of [0,.05,.15,.23,.25,.15,0]){
    const held=grip(seconds)
    const constraints=held?[{...held.constraint,id:'hold',base:'base',middle:'middle',end:'hand',pole:[1,0,0]}]:[]
    const result=evaluatePose3D(info,source,sample,{seconds,constraints})
    if(!held){assert.deepEqual(result.pose,sample(source));continue}
    distance=Math.max(distance,point(result.pose.worldMatrices.slice(44,47),held.position))
    radians=Math.max(radians,angle(result.pose.worldRotations.slice(8,12),held.rotation))
  }
  assert.ok(distance<1e-6&&radians<1e-6)
  console.log('Hold maximum metres and radians',distance,radians)
})
test('R04 refuses simultaneous writers, stale targets and missing supports',()=>{
  assert.throws(()=>gripTrack3D('prop',[spans[0],spans[0]],pose),/Competing/)
  assert.throws(()=>gripTrack3D('prop',[{...spans[0],support:'missing'}],pose),/unavailable/)
  const track=gripTrack3D('prop',spans,(id,t)=>({...pose(id,t),revision:t>.3?'changed':'v1'}))
  assert.throws(()=>track(.35),/Stale/)
  assert.throws(()=>gripTrack3D('prop',spans,(id,t)=>pose(id,t-.01)),/Stale/)
})
