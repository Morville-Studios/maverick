import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Cast} from '../dist/actors.js'
import {readGLBContainer} from '../dist/preflight.js'
import {shutterSamples} from '../dist/cinematic/index.js'
import {testGLB,encodeGLB} from './glb-fixture.js'

// Non-commuting rotation blends expose accidental first-use order. Add a
// baked facial channel so this checks every property at the same instant.
function rig(){
  const source=testGLB(.7,1)
  const {doc,bin}=readGLBContainer(source)
  const floats=[...new Float32Array(source,bin)]
  function append(type,count,values){
    const bufferView=doc.bufferViews.push({buffer:0,byteOffset:floats.length*4,byteLength:values.length*4})-1
    floats.push(...values)
    return doc.accessors.push({componentType:5126,bufferView,type,count})-1
  }
  doc.meshes[0].extras={targetNames:['smile']}
  doc.meshes[0].primitives[0].targets=[{POSITION:append('VEC3',3,[0,0,0, .1,0,0, 0,0,0])}]
  Object.assign(doc.accessors.at(-1),{min:[0,0,0],max:[.1,0,0]})
  doc.animations=['x','y','z'].map((name,i)=>{
    const q=[0,0,0,Math.cos(1)]
    q[i]=Math.sin(1)
    return {name,samplers:[
      {input:3,output:append('VEC4',2,[0,0,0,1,...q])},
      {input:3,output:append('SCALAR',2,[0,.2*(i+1)])}
    ],channels:[{sampler:0,target:{node:2,path:'rotation'}},{sampler:1,target:{node:0,path:'weights'}}]}
  })
  doc.buffers[0].byteLength=floats.length*4
  return encodeGLB(doc,new Uint8Array(new Float32Array(floats).buffer))
}
test('actor clip order matches lazy forward sampling across seeks, restoration and independent actors',async()=>{
  const cast=new Cast(new Scene(),false)
  const base={id:'a',asset:'rig',morphOffsets:{smile:.05}}
  const order=['y','z','x']
  const sample=(seconds)=>({...base,motions:['x','z','y'].map((clip,i)=>({clip,seconds,weight:[.2,.5,.3][i],loop:i!==2}))})
  const read=id=>{
    const actor=cast.current(id)
    return {pose:actor.readPose(),face:actor.readGeometry(0).weights,joints:actor.joints()}
  }
  try{
    await cast.load('rig',rig())
    for(const clip of order)cast.sync([{...base,motion:{clip,seconds:.01}}])
    const times=[.008,.014,...shutterSamples({frame:17,rate:{numerator:24,denominator:1}}).map(s=>s.seconds),.89,1.29]
    const expected=times.map(t=>{cast.sync([sample(t)]);return read('a')})
    cast.sync([])
    const other={...sample(.89),id:'b',clipOrder:['x','y','z']}
    cast.sync([other])
    const independent=read('b')
    assert.notDeepEqual(independent.pose.rotations,expected.at(-2).pose.rotations)
    for(let i=times.length-1;i>=0;i--){
      cast.sync([{...sample(times[i]),clipOrder:order},other])
      assert.deepEqual(read('a'),expected[i])
      assert.deepEqual(read('b'),independent)
      if(i%2===0)cast.sync([other])
    }
    for(const clipOrder of [['x','x'],['bad']])
      assert.throws(()=>cast.sync([{...base,clipOrder}]),/clip order/)
    assert.deepEqual(read('b'),independent)
    cast.sync([{...sample(.89),clipOrder:['y','z']}])
    assert.deepEqual(read('a'),expected.at(-2))
    cast.sync([{...sample(.89),clipOrder:other.clipOrder}])
    assert.deepEqual(read('a'),independent)
    cast.sync([{...sample(.89),clipOrder:order}])
    assert.deepEqual(read('a'),expected.at(-2))
  }finally{cast.reset(true)}
})
