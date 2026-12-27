import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Euler,Quaternion} from 'three'
import {solveBodyEffectors3D} from '../dist/body-effectors.js'

const ids=['leftFoot','rightFoot','leftHand','rightHand']
const joints=ids.flatMap(id=>[id+'Base',id+'Mid',id])
const info={id:'body',joints,clips:[]}
const source=Object.freeze({asset:'body',id:'walker',position:Object.freeze([0,0,0])})
const x=i=>i%2?.2:-.2
function sample({position,jointOffsets={}}){
  const worldMatrices=new Float32Array(16*joints.length),worldRotations=new Float32Array(4*joints.length)
  for(let i=0;i<4;i++){
    const arm=i>=2
    const p=new Vector3(x(i),arm?1.5:.97,0).add(new Vector3(...position)),q=new Quaternion()
    for(let j=0;j<3;j++){
      const k=i*3+j
      if(j)p.add(new Vector3(0,arm?0:-.5,arm?.5:0).applyQuaternion(q))
      q.multiply(new Quaternion().setFromEuler(new Euler(...(jointOffsets[joints[k]]??[0,0,0]))))
      p.toArray(worldMatrices,16*k+12)
      q.toArray(worldRotations,4*k)
    }
  }
  return {asset:'body',joints,worldMatrices,worldRotations}
}
function targets(z){
  return ids.map((id,i)=>({
    id,base:id+'Base',middle:id+'Mid',end:id,priority:i<2?10:1,tolerance:.0001,
    target:i<2?[x(i),0,0]:[x(i),1.5,z],pole:i<2?[x(i),.5,1]:[x(i)*4,1.5,.5],bend:[.12,2.6]
  }))
}
const solve=(effectors,actor=source,maxTranslation=[0,0,.4])=>solveBodyEffectors3D(info,actor,sample,{
  seconds:1,maxTranslation,effectors,diagnostics:true
})
const position=(pose,i)=>new Vector3().fromArray(pose.worldMatrices,16*i+12)

test('R03 translated common torso, four goals, bounded bends and deterministic seeks',()=>{
  const before=sample(source)
  const bar=[1.06,1.08,1.1,1.12,1.14]
  const frames=bar.map(z=>solve(targets(z)))
  assert.ok(solve(targets(bar[0]),source,[0,0,0]).residuals[2].error>.06)
  for(const [i,f] of frames.entries()){
    assert.ok(f.translation[2]>0)
    assert.equal(f.residuals.length,4)
    assert.ok(f.residuals.every(r=>r.satisfied),JSON.stringify(f.residuals))
    assert.equal(f.diagnostics.overlaps.length,0)
    for(let j=0;j<4;j++){
      const [a,b,c]=[0,1,2].map(k=>position(f.pose,3*j+k))
      const bend=b.clone().sub(a).angleTo(c.clone().sub(b))
      assert.ok(bend>=.12-1e-5&&bend<=2.6+1e-5)
      if(i)assert.ok(b.distanceTo(position(frames[i-1].pose,3*j+1))<.05)
    }
  }
  for(const i of [4,2,1,0,3,4])assert.deepEqual(solve(targets(bar[i])),frames[i])
  assert.deepEqual(sample(source),before)
  console.log('Moving bar residual maxima (m)',ids.map((_,i)=>Math.max(...frames.map(f=>f.residuals[i].error))))
})
test('R03 feet win unreachable conflict, reject overlapping and baked channels',()=>{
  const high=solve(targets(3))
  assert.ok(high.residuals.slice(0,2).every(r=>r.satisfied))
  assert.ok(high.residuals.slice(2).every(r=>!r.satisfied&&r.error>1.7))
  assert.deepEqual(solve(targets(3).reverse()).translation,high.translation)
  const changed=targets(3)
  changed.forEach(e=>e.priority=-e.priority)
  assert.ok(solve(changed).translation[2]>high.translation[2])
  assert.throws(()=>solve([...targets(1),{...targets(1)[0],id:'duplicate'}]),/Competing/)
  assert.throws(()=>solve(targets(1),{...source,bakedJoints:[joints[0]]}),/Conflicting/)
  console.log('Unreachable residuals (m)',high.residuals.map(r=>r.error))
})
