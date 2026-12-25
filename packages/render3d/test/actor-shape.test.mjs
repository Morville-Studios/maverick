import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,BufferAttribute,MeshStandardMaterial} from 'three'
import {ActorShapeCache,ShapeWindow,cachedShapes} from '../dist/actor-shape-cache.js'
import {shapeBudget,shapeBytes,createShapePass} from '../dist/actor-shape-pass.js'

test('two alternating cohorts retain live rows and replace stale identities',()=>{
  const rows=new ShapeWindow(4),a={},b={},c={},d={},e={}
  const first=new Set([a,b]),second=new Set([c,d])
  const fills=[]
  const slot=pose=>rows.slot(pose,i=>fills.push(i))
  rows.retain(first)
  assert.deepEqual([slot(a),slot(b)],[0,1])
  rows.retain(second,first)
  assert.deepEqual([slot(c),slot(d)],[2,3])
  assert.throws(()=>slot(e),/capacity/)
  rows.retain(new Set([b,e]),second)
  assert.deepEqual([slot(e),slot(b),slot(c),slot(d)],[0,1,2,3])
  assert.deepEqual(fills,[0,1,2,3,0])
})

function fixture(vertices=1024){
  const geometry=new BufferGeometry()
  const attribute=new BufferAttribute(new Float32Array(vertices*3).fill(.2),3)
  geometry.setAttribute('position',attribute)
  geometry.morphAttributes.position=[attribute,attribute,attribute]
  const mesh={geometry,material:new MeshStandardMaterial()}
  const previous={}
  const gl={FRAMEBUFFER:1,FRAMEBUFFER_COMPLETE:2,checkFramebufferStatus:()=>2}
  const renderer={capabilities:{maxTextureSize:16384,maxAttributes:16,maxVertexTextures:16},
    domElement:new EventTarget(),extensions:{has:()=>true},xr:{isPresenting:false},
    autoClear:true,target:previous,getContext:()=>gl,getRenderTarget(){return this.target},
    getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,setRenderTarget(t){this.target=t},
    draws:[],render(scene){this.draws.push(scene.children[0].geometry.instanceCount)}}
  const count=100,slots=new Float32Array(count*20)
  const placements=Array.from({length:count},(_,i)=>{slots[i*20+16]=i;return {}})
  const batch={count,ordered:true,placements,instances:{data:slots},poses:{map:{}},layerHeight:2,
    transforms:{shape(){}},meshes:[mesh],offsets:[0]}
  return {renderer,previous,batch,mesh,gl}
}

test('the 48 MiB limit includes source, row jobs and lookup tables across batches',()=>{
  const {renderer,batch}=fixture(4096)
  assert.equal(shapeBudget,48*1024*1024)
  const first=createShapePass(renderer,batch,384)
  assert.ok(first)
  assert.ok(shapeBytes(renderer)>shapeBudget/2)
  assert.equal(createShapePass(renderer,batch,384),undefined)
  first.dispose()
  assert.equal(shapeBytes(renderer),0)
  assert.equal(createShapePass(renderer,batch,768),undefined)
  assert.equal(shapeBytes(renderer),0)
})

test('only new poses fill slots, context loss releases storage and re-entry rebuilds',()=>{
  const {renderer,batch,previous,mesh}=fixture()
  const cache=new ActorShapeCache(),update=()=>cache.update(batch,renderer)
  update()
  assert.equal(shapeBytes(renderer),0)
  update()
  update()
  batch.placements[3]={}
  update()
  assert.deepEqual(renderer.draws,[100,1])
  assert.equal(renderer.target,previous)
  assert.equal(renderer.autoClear,true)
  assert.ok(cachedShapes(mesh.material))
  renderer.domElement.dispatchEvent(new Event('webglcontextlost'))
  assert.equal(shapeBytes(renderer),0)
  assert.equal(cachedShapes(mesh.material),undefined)
  assert.equal(mesh.geometry.getAttribute('shapeIndex'),undefined)
  update()
  update()
  assert.deepEqual(renderer.draws,[100,1,100])
  batch.ordered=false
  update()
  cache.dispose()
  assert.equal(shapeBytes(renderer),0)
})

test('unsupported targets, low reuse and failed setup preserve the original draw path',()=>{
  for(const condition of ['float','limits','reuse','framebuffer']){
    const {renderer,batch,gl,previous,mesh}=fixture()
    const cache=new ActorShapeCache()
    if(condition==='float')renderer.extensions.has=()=>false
    if(condition==='limits')renderer.capabilities.maxVertexTextures=1
    if(condition==='framebuffer')gl.checkFramebufferStatus=()=>0
    for(let i=0;i<4;i++){
      if(condition==='reuse')batch.placements=batch.placements.map(()=>({}))
      cache.update(batch,renderer)
    }
    assert.equal(renderer.target,previous)
    assert.equal(renderer.autoClear,true)
    assert.equal(renderer.draws.length,0)
    assert.equal(cachedShapes(mesh.material),undefined)
    assert.equal(shapeBytes(renderer),0)
    cache.dispose()
  }
})

test('rewinding two interleaved cohorts keeps one allocation and fills missing rows',()=>{
  const {renderer,batch,mesh}=fixture()
  const cache=new ActorShapeCache()
  const poses=Array.from({length:260},()=>({}))
  function seek(t){
    batch.placements=Array.from({length:100},(_,k)=>poses[t+2*k])
    cache.update(batch,renderer)
  }
  for(let i=0;i<35;i++)seek(i)
  const original=cachedShapes(mesh.material)
  assert.ok(original)
  for(let i=0;i<10;i++){
    seek(i)
    assert.equal(cachedShapes(mesh.material),original)
  }
  assert.deepEqual(renderer.draws.slice(-10),[17,100,1,1,1,1,1,1,1,1])
  for(let i=0;i<3;i++){
    batch.placements=Array.from({length:100},()=>({}))
    cache.update(batch,renderer)
  }
  assert.equal(shapeBytes(renderer),0)
  cache.dispose()
})
