import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Cast} from '../dist/actors.js'
import {testGLB} from './glb-fixture.js'

const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-5,actual+' != '+expected)
test('independent rigid prop follows two non-human builds, preserving scaled pivot and palette order',async()=>{
  const scene=new Scene()
  const cast=new Cast(scene,false)
  const prop={id:'helmet',asset:'rigid',position:[0,.5,0],attachedTo:{actor:'fish',joint:'fin'}}
  const fish={id:'fish',asset:'small',position:[5,0,0],scale:2,rotation:[0,0,Math.PI/2]}
  const other={id:'other',asset:'small'}
  try{
    const rigid=await cast.load('rigid',testGLB())
    assert.deepEqual(rigid.joints,[])
    await cast.load('small',testGLB(1))
    await cast.load('large',testGLB(2))
    cast.sync([prop,fish,other])
    const actor=cast.current('fish')
    const pose=actor.readPose()
    assert.deepEqual(pose.joints,['fin','pod'])
    near(pose.palette[12],3)
    near(pose.worldMatrices[12],3)
    near(pose.worldRotations[2],Math.SQRT1_2)
    near(cast.current('other').readPose().worldMatrices[13],1)
    const helmet=cast.current('helmet')
    const point=helmet.readGeometry(0)
    near(point.positions[0],2)
    near(point.positions[1],0)
    assert.throws(()=>helmet.readPose(),/skinned/)
    assert.throws(()=>cast.sync([prop]),/missing/)
    assert.throws(()=>cast.sync([fish,{...prop,attachedTo:{actor:'fish',joint:'missing'}}]),/missing/)
    assert.throws(()=>cast.sync([fish,{...other,attachedTo:prop.attachedTo}]),/rigid/)
    assert.equal(cast.current('fish'),actor)
    cast.sync([{...fish,asset:'large'},prop])
    assert.throws(()=>cast.current('fish').readPose(0,pose),/Stale/)
    near(helmet.readGeometry(0,point).positions[0],0)
    cast.sync([{...prop,attachedTo:undefined}])
    near(helmet.readGeometry(0,point).positions[1],.5)
    cast.sync([])
    assert.equal(scene.children.length,0)
    assert.throws(()=>cast.current('helmet'),/Unknown/)
  }finally{cast.reset(true)}
})

test('local pose offsets compose once with other layers, then reset on repeated seeks',async()=>{
  const cast=new Cast(new Scene(),false)
  try{
    await cast.load('small',testGLB(1))
    const base={id:'fish',asset:'small'}
    const pose={joints:['fin'],translations:new Float32Array([0,2,0]),
      rotations:new Float32Array([0,0,Math.SQRT1_2,Math.SQRT1_2])}
    for(let i=0;i<3;i++){
      cast.sync([{...base,localPose:pose,jointOffsets:{fin:[0,0,Math.PI/2]}}])
      const moved=cast.current('fish').readPose()
      near(moved.translations[1],3)
      near(moved.rotations[2],1)
      cast.sync([base])
      const rest=cast.current('fish').readPose(0,moved)
      near(rest.translations[1],1)
      near(rest.rotations[2],0)
    }
    assert.throws(()=>cast.sync([{...base,localPose:{...pose,joints:['tail']}}]),/invalid local pose/)
    assert.throws(()=>cast.sync([{...base,localPose:{...pose,rotations:new Float32Array(4)}}]),/invalid local pose/)
  }finally{cast.reset(true)}
})
