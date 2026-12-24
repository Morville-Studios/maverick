import assert from 'node:assert/strict'
import test from 'node:test'
import {Scene} from 'three'
import {Cast} from '../dist/actors.js'
import {validateFrame} from '../dist/scene.js'
import {testGLB} from './glb-fixture.js'

test('invalid probe guests reject the frame even before loading',()=>{
  const camera={kind:'orthographic',height:1,position:[0,0,1],target:[0,0,0]}
  for(const contributors of [{actors:['A','A']},{actors:['']},{liveGroups:[-1]},{liveGroups:[1.2]},null]){
    assert.throws(()=>validateFrame({camera,nodes:[],reflectionProbe:{position:[0,0,0],contributors}}),/probe/)
  }
})

test('switching guest roles keeps the animated instance and isolates pooled material hooks', async t=>{
  const scene=new Scene(),cast=new Cast(scene,true,true)
  t.after(()=>cast.reset(true))
  await cast.load('body',testGLB(1,1,{name:'eyeBallMat'}))
  const base={id:'A',asset:'body',motion:{clip:'walk',seconds:.125}}
  const group=[base,{...base,id:'B'}]
  const materials=()=>{
    const list=[]
    scene.traverse(o=>{if(o.isMesh)list.push(o.material)})
    return list
  }
  cast.sync(group)
  const ref=cast.current('B')
  const original=materials()[0]
  assert.equal(materials()[1],original)
  cast.sync(group,0,new Set(['B']))
  const guest=materials()[1]
  assert.notEqual(guest,original)
  assert.deepEqual(guest.color,original.color)
  assert.equal(cast.current('B'),ref)
  cast.sync([base,{...group[1],colors:{eyeBallMat:0xff6600}}],1,new Set(['B']))
  assert.equal(guest.color.getHex(),0xff6600)
  cast.sync(group,2,new Set(['B']))
  assert.deepEqual(guest.color,original.color)
  cast.sync(group)
  assert.equal(materials()[1],original)
  assert.equal(cast.current('B'),ref)
})
