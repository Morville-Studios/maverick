import test from 'node:test'
import assert from 'node:assert/strict'
import {raycast3D,castShape3D,overlapShape3D} from '../dist/runtime-physics.js'

const wall={id:'gate',rotation:[0,0,0,1],position:[0,0,0],geometry:{kind:'box',halfExtents:[.001,1,1]}}
const sphere={kind:'sphere',radius:.2}
const capsule={kind:'capsule',axis:[0,1,0],height:2,radius:.2}
function close(a,b,epsilon=1e-7){assert.ok(Math.abs(a-b)<epsilon,a+' != '+b)}

test('continuous sweep stops before a 2mm wall from either side',()=>{
  for(const sign of [-1,1]){
    const a=[sign*100,0,0],b=[-sign*100,0,0]
    close(raycast3D([wall],a,b).distance,99.999)
    for(const shape of [sphere,capsule]){
      const hit=castShape3D([wall],a,b,shape)
      close(hit.center[0],sign*.201)
      close(hit.point[0],sign*.001)
      close(hit.normal[0],sign)
    }
  }
})
test('capsule spine covers a low obstacle without inflating corners',()=>{
  const a=[-2,1.75,0],b=[2,1.75,0]
  assert.equal(castShape3D([wall],a,b,sphere),undefined)
  close(castShape3D([wall],a,b,capsule).distance,1.799)
  assert.equal(castShape3D([wall],[-2,1.19,1.19],[2,1.19,1.19],sphere),undefined)
  close(castShape3D([wall],[-2,1.12,0],[2,1.12,0],sphere).distance,1.839)
})
test('queries include touching, initial penetration, reversed orientation and stable ties',()=>{
  const rotated={...wall,rotation:[0,0,Math.SQRT1_2,Math.SQRT1_2]}
  close(castShape3D([rotated],[0,3,0],[0,-3,0],capsule).distance,1.999)
  for(const geometry of [sphere,capsule]){
    const target={...wall,geometry}
    assert.deepEqual(overlapShape3D([target],[.4,0,0],capsule),['gate'])
    assert.equal(castShape3D([target],[0,0,0],[1,0,0],sphere).distance,0)
    close(castShape3D([target],[-1,0,0],[1,0,0],capsule).distance,.6)
  }
  assert.equal(raycast3D([wall,{...wall,id:'later'}],[-1,0,0],[0,0,0]).id,'gate')
  assert.equal(raycast3D([wall],[0,0,0],[0,0,0]),undefined)
})
test('filter groups, triggers, roles and exclusions before reporting overlap',()=>{
  const items=[wall,{...wall,id:'sensor',trigger:true},{...wall,id:'rig-sensor',role:'trigger'},{...wall,id:'body',group:2,accepts:8,role:'npc'}]
  const find=f=>overlapShape3D(items,[0,0,0],sphere,f)
  assert.deepEqual(find({}),['gate','body'])
  assert.deepEqual(find({group:1}),['gate'])
  assert.deepEqual(find({groupMask:2,roles:['npc']}),['body'])
  assert.deepEqual(find({triggers:true,exclude:['gate','body']}),['sensor','rig-sensor'])
  const rig=[items[2]],from=[-1,0,0],to=[1,0,0]
  assert.equal(raycast3D(rig,from,to),undefined)
  assert.equal(castShape3D(rig,from,to,sphere),undefined)
  assert.equal(raycast3D(rig,from,to,{triggers:true}).id,'rig-sensor')
  assert.throws(()=>findInvalid({...sphere,radius:0}))
  assert.throws(()=>findInvalid({...capsule,axis:[0,0,0]}))
  function findInvalid(s){overlapShape3D([],wall.position,s)}
})
