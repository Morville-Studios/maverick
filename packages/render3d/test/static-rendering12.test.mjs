import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshStandardMaterial} from 'three'
import {lightingSignature} from '../dist/static-lighting.js'
import {MaterialVariants} from '../dist/material-variants.js'
import {applyMaterial3D} from '../dist/material-program.js'

const input={cacheLighting:true,ambient:.2,
  sun:{position:[1,2,3],intensity:1.2,shadows:true,shadowSize:512},
  reflectionProbe:{position:[0,0,0],size:64,receivers:['mirror'],contributors:{nodes:['guest']}},
  nodes:[{id:'mirror',shape:'sphere'},{id:'guest',shape:'box',position:[.2,.3,.4]}]}

test('cache compares submitted values even when the host mutates arrays in place',()=>{
  const key=lightingSignature(input)
  assert.equal(typeof key,'string')
  const copy=structuredClone(input)
  assert.equal(lightingSignature(copy),key)
  copy.camera={position:[1,2,4]}
  assert.equal(lightingSignature(copy),key)
  for(const change of [
    f=>f.sun.position[0]++,f=>f.sun.shadowSize=1024,
    f=>f.sun.shadowFocus={center:[1,1,1],size:.05},f=>f.ambient++,
    f=>f.nodes[0].roughness=.12,f=>f.nodes[0].castShadow=false,
    f=>f.nodes[1].position[2]++,f=>f.nodes[1].emissive=0xff0000,
    f=>f.reflectionProbe.position[1]--,f=>f.reflectionProbe.contributors.nodes.pop()
  ]){
    const frame=structuredClone(input)
    change(frame)
    assert.notEqual(lightingSignature(frame),key)
  }
})

test('manual probes, live motion, screens and custom materials keep existing refresh behavior',()=>{
  for(const change of [{cacheLighting:false},{actors:[{}]},{live:{}},{liveGroups:[{}]},
    {screens:[{}]},{nodes:[{materialProgram:{layers:[]}}]},
    {reflectionProbe:{...input.reflectionProbe,refresh:false}},
    {reflectionProbes:[{...input.reflectionProbe,refresh:true}]}])
    assert.equal(lightingSignature({...input,...change}),undefined)
})

test('material variants keep the current uniforms and release inactive layouts on eviction or fallback',()=>{
  const pool=new MaterialVariants(),mesh=new Mesh(undefined,new MeshStandardMaterial())
  const disposed=new Set()
  function swap(pattern,color,op='mix'){
    const program={layers:[{op,pattern,color,amount:.5}]}
    pool.select(mesh,program)
    applyMaterial3D(mesh.material,program)
    const m=mesh.material
    m.addEventListener('dispose',()=>disposed.add(m))
    return m
  }
  const stripes=swap('stripes',0xff0000)
  const checker=swap('checker',0xffff00)
  assert.notEqual(stripes,checker)
  assert.equal(swap('stripes',0x00ff00),stripes)
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  stripes.onBeforeCompile(shader)
  assert.equal(shader.uniforms.mavC0.value.getHex(),0x00ff00)
  swap('pulse',0xffffff)
  swap('solid',0xffffff)
  const active=swap('checker',0xff0000,'add')
  assert.deepEqual([...disposed],[checker])
  pool.select(mesh,{layers:[],opacity:.4})
  assert.equal(disposed.size,4)
  assert.ok(!disposed.has(active))
  pool.release(mesh)
  active.dispose()
  mesh.geometry.dispose()
})

test('material pool stops at 64 active mesh entries and freed slots can be reused',()=>{
  const pool=new MaterialVariants()
  const meshes=Array.from({length:65},()=>new Mesh(undefined,new MeshStandardMaterial()))
  const layout=op=>({layers:[{op,color:0xffffff,amount:1}]})
  for(const mesh of meshes)pool.select(mesh,layout('add'))
  const last=meshes[64],original=last.material
  pool.select(last,layout('mix'))
  assert.equal(last.material,original)
  pool.release(meshes[0])
  pool.select(last,layout('add'))
  pool.select(last,layout('mix'))
  assert.notEqual(last.material,original)
  for(const mesh of meshes){
    pool.release(mesh)
    mesh.material.dispose()
    mesh.geometry.dispose()
  }
})
