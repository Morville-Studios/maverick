import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshStandardMaterial,NoToneMapping,Scene,SkinnedMesh} from 'three'
import {beginCharacterBank,characterMaterial,characterPassCounts,characterPasses,retireCharacterMaterial} from '../dist/character-passes.js'
import {bindActorMaterials} from '../dist/actor-materials.js'

function fixture(){
  const scene=new Scene(),drawn=[]
  const draw=(_camera,_scene,_geometry,material)=>drawn.push(material)
  const renderer={
    xr:{isPresenting:false},toneMapping:NoToneMapping,renderBufferDirect:draw,
    getRenderTarget:()=>({texture:{generateMipmaps:true}}),
    properties:{get:m=>({programs:new Map([['main',{id:m.userData.program??1}]])})}
  }
  const mesh=new SkinnedMesh()
  scene.add(mesh)
  return {mesh,renderer,draw,drawn,passes:characterPasses(renderer,scene),
    submit:source=>renderer.renderBufferDirect(null,scene,mesh.geometry,source,mesh,null)}
}

test('ten material swaps reconcile resident transmission copies and held originals',()=>{
  assert.equal(characterPassCounts({}),null)
  const {mesh,renderer,passes,submit}=fixture()
  for(let i=1;i<=10;i++){
    const source=mesh.material=characterMaterial(new MeshStandardMaterial())
    passes.enter()
    try{submit(source);submit(source)}finally{passes.leave()}
    beginCharacterBank(renderer)
    retireCharacterMaterial(source)
    const before=characterPassCounts(renderer)
    assert.deepEqual(before,{allocations:i,reuses:i,releases:i-1,resident:1,peak:1,held:1,pending:1})
    passes.release()
    assert.equal(before.resident,1)
    assert.deepEqual(characterPassCounts(renderer),{allocations:i,reuses:i,releases:i,resident:0,peak:1,held:0,pending:0})
  }
  passes.reset()
  assert.equal(characterPassCounts(renderer).resident,0)
})

test('transmission materials track tints, release on replacement and skip unmanaged, transparent and XR draws',()=>{
  const {renderer,draw,drawn,passes,submit}=fixture()
  const source=characterMaterial(new MeshStandardMaterial())
  const other=new MeshStandardMaterial()
  passes.enter()
  submit(source)
  const copy=drawn.pop()
  assert.notEqual(copy,source)
  let released=0
  copy.addEventListener('dispose',()=>released++)
  source.color.setHex(0x123456)
  submit(source)
  assert.equal(drawn.pop(),copy)
  assert.equal(copy.color.getHex(),0x123456)
  const target=renderer.getRenderTarget
  renderer.getRenderTarget=()=>({...target(),isWebGLCubeRenderTarget:true})
  submit(source)
  assert.equal(drawn.pop(),source)
  renderer.getRenderTarget=target
  const animated=characterMaterial(new MeshStandardMaterial(),other)
  submit(animated)
  assert.equal(drawn.pop(),animated)
  source.needsUpdate=true
  submit(source)
  assert.notEqual(drawn.pop(),copy)
  assert.equal(released,1)
  source.transparent=true
  submit(source)
  submit(other)
  assert.deepEqual(drawn,[source,other])
  passes.leave()
  assert.equal(renderer.renderBufferDirect,draw)
  renderer.xr.isPresenting=true
  passes.enter()
  assert.equal(renderer.renderBufferDirect,draw)
  passes.reset()
})

test('one owner per program set retires on return, loss or replacement without disposing live sources',()=>{
  const {mesh,renderer,passes}=fixture()
  const materials=Array.from({length:3},()=>characterMaterial(new MeshStandardMaterial()))
  mesh.material=materials
  materials[2].userData.program=2
  const counts=[0,0,0]
  materials.forEach((m,i)=>m.addEventListener('dispose',()=>counts[i]++))
  beginCharacterBank(renderer)
  retireCharacterMaterial(materials[0])
  retireCharacterMaterial(materials[1])
  assert.deepEqual(counts,[0,1,0])
  mesh.material=materials[2]
  beginCharacterBank(renderer)
  assert.deepEqual(counts,[1,1,0])
  retireCharacterMaterial(materials[2])
  assert.deepEqual(counts,[1,1,0])
  passes.reset()
  passes.release()
  assert.deepEqual(counts,[1,1,1])
})

test('missing Three.js program metadata and XR do not defer disposal',()=>{
  const {mesh,renderer}=fixture()
  const m=mesh.material=characterMaterial(new MeshStandardMaterial())
  let releases=0
  m.addEventListener('dispose',()=>releases++)
  renderer.xr.isPresenting=true
  beginCharacterBank(renderer)
  retireCharacterMaterial(m)
  renderer.xr.isPresenting=false
  delete renderer.properties
  beginCharacterBank(renderer)
  retireCharacterMaterial(m)
  assert.equal(releases,2)
})

test('studio fringe keeps its own program through camera return without cloning transparency',()=>{
  const {mesh,renderer,passes,drawn,submit}=fixture()
  mesh.material=new MeshStandardMaterial({alphaTest:.5})
  mesh.material.name='browMat'
  const bound=bindActorMaterials([mesh],true,undefined,true)
  const fringe=mesh.children[0].material
  fringe.userData.program=2
  let released=0
  fringe.addEventListener('dispose',()=>released++)
  passes.enter()
  submit(fringe)
  assert.equal(drawn.pop(),fringe)
  passes.leave()
  beginCharacterBank(renderer)
  bound.dispose()
  assert.equal(released,0)
  passes.release()
  assert.equal(released,1)
})
