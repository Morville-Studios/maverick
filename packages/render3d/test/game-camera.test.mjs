import test from 'node:test'
import assert from 'node:assert/strict'
import {GameCamera3D} from '../dist/production.js'

test('shoulder camera retracts immediately and returns at bounded speed',()=>{
  const c=new GameCamera3D()
  const options={view:'shoulder',pitch:0,focus:[0,0,0],returnSpeed:2}
  const clear=c.step(0,options)
  assert.deepEqual(clear.position,[.5,0,5])
  const wall={id:'wall',position:[0,0,2],rotation:[0,0,0,1],geometry:{kind:'box',halfExtents:[1,1,.01]}}
  const blocked=c.step(0,{...options,obstacles:[wall]})
  assert.equal(c.blockedBy,'wall')
  assert.ok(blocked.position[2]<1.84)
  const recovering=c.step(.1,options)
  assert.ok(recovering.position[2]>blocked.position[2]&&recovering.position[2]<2.05)
  assert.deepEqual(c.step(5,options),clear)
  assert.equal(c.blockedBy,undefined)
})
test('view switching, target lock and release, no invalid camera on initial overlap',()=>{
  const c=new GameCamera3D(),focus=[1,2,3],lock=[5,2,3]
  for(const view of ['first-person','third-person','shoulder','strategy','isometric']){
    const result=c.step(0,{view,focus,lock})
    assert.equal(result.kind,['strategy','isometric'].includes(view)?'orthographic':'perspective')
    assert.ok(result.target[0]>result.position[0])
    assert.notDeepEqual(c.step(.1,{view,focus}),result)
  }
  const {position,target}=c.step(0,{view:'third-person',focus,obstacles:[
    {id:'solid',position:focus,rotation:[0,0,0,1],geometry:{kind:'sphere',radius:1}}]})
  assert.deepEqual(position,focus)
  assert.notDeepEqual(position,target)
})
