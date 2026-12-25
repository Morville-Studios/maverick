import test from 'node:test'
import assert from 'node:assert/strict'
import {DataUtils,HalfFloatType} from 'three'
import {StaticLightmap3D} from '../dist/static-lightmap.js'

const quad={
  positions:new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),
  uvs:new Float32Array([0,0,1,0,1,1,0,1]),
  indices:new Uint16Array([0,1,2,0,2,3])
}
const lamp={position:[0,0,1],color:[1,.5,.25],radius:4}
const read=(map,i)=>DataUtils.fromHalfFloat(map.image.data[i])/Math.PI
const close=(a,b)=>assert.ok(Math.abs(a-b)<=b*.001, a+' differs from '+b)

test('static chart samples match receiver radiance with partial shadow and restore in place',()=>{
  const bake=new StaticLightmap3D(9,9,1)
  const map=bake.bake(quad,{lights:[lamp]})
  assert.equal(map.type,HalfFloatType)
  assert.equal(map.channel,1)
  const original=map.image.data.slice()
  for(let y=0;y<9;y++)for(let x=0;x<9;x++){
    const d=Math.hypot((x-4)*2/9,(y-4)*2/9,1)
    for(let k=0;k<3;k++)close(read(map,(9*y+x)*4+k),lamp.color[k]*(1-d/4)**2/d)
  }
  const center=4*(4+4*9)
  const blocker={min:[-1,-1,.2],max:[1,1,.3],transmission:.5}
  assert.equal(bake.bake(quad,{lights:[lamp],blockers:[blocker]}),map)
  close(read(map,center),.5625/2)
  blocker.transmission=0
  bake.bake(quad,{lights:[lamp],blockers:[blocker]})
  assert.equal(read(map,center),0)
  blocker.min[0]=2
  blocker.max[0]=3
  bake.bake(quad,{lights:[lamp],blockers:[blocker]})
  assert.deepEqual(map.image.data,original)
  bake.bake(quad,{lights:[{...lamp,position:[0,0,-1]}]})
  assert.equal(read(map,center),0)
  const grid={min:[-1,-1,-1],max:[1,1,1],dimensions:[2,2,2],values:new Float32Array(24).fill(.25)}
  bake.bake(quad,{probes:{grid,anchor:[0,0,0]}})
  close(read(map,center),.25)
  let releases=0
  map.addEventListener('dispose',()=>releases++)
  bake.dispose()
  bake.dispose()
  assert.equal(releases,1)
  assert.throws(()=>bake.bake(quad,{}),/disposed/)
})

test('lightmaps reject invalid charts and sources without replacing the last good bake',()=>{
  assert.throws(()=>new StaticLightmap3D(1025,16),RangeError)
  const bake=new StaticLightmap3D(8,8)
  const map=bake.bake(quad,{lights:[lamp]}),data=map.image.data,version=map.version
  for(const overrides of [
    {indices:new Uint16Array([1,2,4])},{indices:new Uint16Array([0,1,2,0,1,2])},
    {uvs:new Float32Array(8)},{normals:new Float32Array(12)},{uvs:undefined}
  ])assert.throws(()=>bake.bake({...quad,...overrides},{}),RangeError)
  assert.throws(()=>bake.bake(quad,{lights:[{...lamp,radius:0}]}),RangeError)
  assert.throws(()=>bake.bake(quad,{lights:[{...lamp,color:[1e6,0,0]}]}),RangeError)
  assert.equal(map.version,version)
  assert.equal(map.image.data,data)
  bake.dispose()
})
