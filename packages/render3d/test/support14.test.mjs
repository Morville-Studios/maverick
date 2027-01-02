import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Quaternion,Vector3} from 'three'
import {plantFoot3D,constrainLimb3D} from '../dist/pose.js'
import {measureSupport3D} from '../dist/motion14/index.js'

const radians=Math.PI/180
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' vs '+y)
const jointNames=['upper','lower','end']
const identity=[0,0,0,1]
function chain(height,side,turn=0,links=[.42,.42],offsets={}){
  const worldMatrices=new Float32Array(48),worldRotations=new Float32Array(12),rotations=new Float32Array(12)
  const q=new Quaternion().setFromEuler(new Euler(0,turn,0))
  const p=new Vector3(.09*side,height,0)
  for(const [i,id] of jointNames.entries()){
    if(i)p.add(new Vector3(0,-links[i-1],0).applyQuaternion(q))
    const local=new Quaternion().setFromEuler(new Euler(...offsets[id]??[0,0,0]))
    q.multiply(local)
    local.toArray(rotations,i*4)
    q.toArray(worldRotations,i*4)
    p.toArray(worldMatrices,i*16+12)
  }
  return {joints:jointNames,rotations,worldMatrices,worldRotations}
}
function target(side,turn=0){
  return {hip:'upper',knee:'lower',ankle:'end',pole:[.09*side+Math.sin(turn),1,Math.cos(turn)],
    contact:[.09*side,0,0],normal:[0,1,0]}
}
const bound=side=>({rest:identity,axis:[side,0,0],twist:(side>0?[-30,50]:[-50,30]).map(x=>x*radians)})

test('CF-MAV-ANKLE-01 retains valid plants and exposes two pinned sole violations on both sides',()=>{
  for(const side of [-1,1])for(const height of [.8,.5,.24]){
    const sample=chain(height,side),goal=target(side)
    const raw=plantFoot3D(sample,goal),angle=-Math.acos(height/.84)
    close(raw.jointOffsets.end[0],angle)
    close(raw.error,0)
    close(raw.alignmentError,0)
    const endLimit=bound(side),options={...goal,endLimit}
    const plant=plantFoot3D(sample,options)
    const reached=constrainLimb3D(sample,{base:'upper',middle:'lower',end:'end',target:goal.contact,
      pole:goal.pole,orientation:identity,endLimit})
    close(plant.jointOffsets.end[0],reached.end[0])
    close(plant.jointOffsets.end[0],Math.max(angle,-30*radians))
    close(plant.alignmentError,Math.max(0,-angle-30*radians))
    assert.equal(plant.alignmentError>1e-6,height!==.8)
    assert.deepEqual(plantFoot3D(sample,options),plant)
    assert.deepEqual(plantFoot3D(sample,{...options,weight:0}).jointOffsets,{})
    assert.deepEqual(sample,chain(height,side))
    assert.throws(()=>plantFoot3D(sample,{...goal,endLimit:{...endLimit,axis:[0,0,0]}}),RangeError)
  }
})

test('sloping ground, parent rotation, asymmetric lengths, release and unreachable targets',()=>{
  const links=[.48,.35],turn=.8,side=-1
  const q=new Quaternion().setFromEuler(new Euler(0,turn,0))
  const normal=new Vector3(0,1,.25).applyQuaternion(q).normalize()
  for(const weight of [1,.75,.5,.125,0])for(const height of [.51,.92]){
    const pose=chain(height,side,turn,links)
    const plant=plantFoot3D(pose,{...target(side,turn),weight,normal:normal.toArray(),endLimit:bound(side)})
    const actual=chain(height,side,turn,links,plant.jointOffsets)
    const p=[0,1,2].map(i=>new Vector3().fromArray(actual.worldMatrices,16*i+12))
    close(p[0].distanceTo(p[1]),links[0])
    close(p[1].distanceTo(p[2]),links[1])
    close(p[2].distanceTo(new Vector3(...plant.end)),0)
    const sole=new Vector3(0,1,0).applyQuaternion(new Quaternion().fromArray(actual.worldRotations,8).normalize())
    close(sole.angleTo(normal),plant.alignmentError)
    if(height>.83&&weight)assert.ok(plant.error>0)
  }
})

test('stage-space support checks only declared contacts, includes boundaries and rejects between-key slip',()=>{
  const n=new Vector3(0,1,.2).normalize(),times=Array.from({length:65},(_,i)=>i/48)
  assert.equal(measureSupport3D([],times,()=>[]).status,'unknown')
  for(const size of [1,1.3])for(const rise of [0,.01,.03,.07]){
    const windows=['back','front'].map((id,i)=>({id,start:.1+i*.3,end:.45+i*.3,
      anchor:[size*.4,rise,i*size*.15],normal:n.toArray(),maxSlip:.001,maxClearance:.001,maxSpeed:0}))
    const at=(t,id)=>{
      const {start,end,anchor}=windows.find(w=>w.id===id)
      assert.ok(t>=start&&t<=end)
      return anchor
    }
    assert.equal(measureSupport3D(windows,times,at).status,'passed')
    const uncertain=windows.map(w=>({...w,maxSpeed:undefined}))
    assert.equal(measureSupport3D(uncertain,times,at).status,'unknown')
    for(const delta of [[.025,0,0],n.clone().multiplyScalar(.005).toArray(),n.clone().multiplyScalar(-.005).toArray()]){
      const bad=measureSupport3D(uncertain,times,(t,id)=>at(t,id).map((x,i)=>t===17/48?x+delta[i]:x))
      assert.equal(bad.status,'failed')
      assert.equal(bad.reports[0].firstViolation,17/48)
      assert.equal(bad.reports[1].firstViolation,undefined)
      close(bad.reports[0].peakSlip,delta[0])
      close(bad.reports[0].minClearance,delta[1]<0?-.005:0)
      close(bad.reports[0].maxClearance,delta[1]>0 ? .005 : 0)
    }
  }
})

test('turning hips keep heel and forefoot planted on a slope, a slipped sole fails both markers',()=>{
  const times=Array.from({length:49},(_,i)=>i/48)
  const orientation=new Quaternion().setFromEuler(new Euler(.18,.12,0))
  const normal=new Vector3(0,1,0).applyQuaternion(orientation).toArray()
  const origin=new Vector3(0,0,0)
  for(const side of [-1,1])for(const links of [[.42,.42],[.48,.35]])for(const rise of [0,.01,.03,.07]){
    const sole={heel:[0,-.08-rise,-.065],forefoot:[0,-.08-rise,.145]}
    const ankle=origin.clone().addScaledVector(new Vector3(...normal),.08+rise)
    const windows=Object.entries(sole).map(([id,point])=>({
      id,start:0,end:1,anchor:new Vector3(...point).applyQuaternion(orientation).add(ankle).toArray(),
      normal,maxSlip:.001,maxClearance:.001,maxSpeed:.0001
    }))
    // Solve a fixed stage-space ankle orientation as the hip turns and dips.
    // Sample replayed transforms, never the target or the solver's own endpoint.
    function measure(slip){
      return measureSupport3D(windows,times,(t,id)=>{
        const turn=side*(t*t*(3-2*t)-.5),height=.79-.05*Math.sin(Math.PI*t)
        const pose=chain(height,side,turn,links)
        const targetPoint=ankle.clone()
        if(slip&&t===17/48)targetPoint.x+=.025
        const offsets=constrainLimb3D(pose,{base:'upper',middle:'lower',end:'end',
          target:targetPoint.toArray(),pole:target(side,turn).pole,orientation:orientation.toArray()})
        const actual=chain(height,side,turn,links,offsets)
        return new Vector3(...sole[id]).applyQuaternion(new Quaternion().fromArray(actual.worldRotations,8))
          .add(new Vector3().fromArray(actual.worldMatrices,44)).toArray()
      })
    }
    const planted=measure(false)
    assert.equal(planted.status,'passed')
    for(const point of planted.reports){
      close(point.peakSlip,0)
      close(point.minClearance,0)
      close(point.maxClearance,0)
    }
    // Inject a jump with no certified speed bound.
    for(const window of windows)delete window.maxSpeed
    const shifted=measure(true)
    assert.equal(shifted.status,'failed')
    for(const point of shifted.reports){
      assert.equal(point.firstViolation,17/48)
      close(point.peakSlip,.025)
    }
  }
})

test('uncertain between-sample motion cannot certify a fixed witness',()=>{
  const point={id:'pivot',start:0,end:1,anchor:[0,0,0],normal:[0,1,0],maxSlip:.001,maxClearance:.001}
  const fixed=()=>point.anchor
  const slow={...point,maxSpeed:.003}
  assert.equal(measureSupport3D([slow],[],fixed).status,'unknown')
  assert.equal(measureSupport3D([slow],[.5],fixed).status,'passed')
  assert.equal(measureSupport3D([{...point,end:0}],[],fixed).status,'unknown')
  assert.throws(()=>measureSupport3D([slow],[],t=>[t,0,0]),/speed bound/)
  assert.throws(()=>measureSupport3D([{...point,normal:[0,0,0]}],[],fixed),RangeError)
})
