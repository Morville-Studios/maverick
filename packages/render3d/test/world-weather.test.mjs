import test from 'node:test'
import assert from 'node:assert/strict'
import {Fog,Scene} from 'three'
import {worlds} from '../dist/passes.js'
import {Weather3D,sampleSun3D,TerrainSurface3D,generateTerrain3D,SurfaceMarks3D} from '../dist/production.js'

function viewport(){
  const view={},scene=new Scene(),leases=new Set()
  worlds.set(view,{scene,leases})
  return {view,scene,leases}
}
test('single weather rig, deterministic day cycle, wind, fog, and cleanup',()=>{
  const {view,scene,leases}=viewport()
  const original=scene.fog=new Fog(0,.1,10)
  const weather=new Weather3D({initialHour:0,hoursPerSecond:1,fogDensity:.05,
    wind:[2,0,1],precipitation:{preset:'rain',count:100}}).attach(view)
  assert.equal(leases.size,2)
  const night=weather.update(0),noon=weather.update(12)
  assert.equal(noon.hour,12)
  assert.equal(noon.lighting.sun.intensity,1.5)
  assert.ok(noon.lighting.ambient>night.lighting.ambient)
  assert.deepEqual(noon.wind,[2,0,1])
  assert.equal(weather.particleCount,100)
  assert.equal(scene.fog.density,.05)
  assert.deepEqual(weather.update(24),night)
  assert.deepEqual(weather.update(12),noon)
  assert.equal(sampleSun3D(12).temperature,6500)
  assert.throws(()=>new Weather3D().attach(view),/already/)
  assert.throws(()=>weather.configure({fogDensity:-1}),RangeError)
  assert.equal(weather.particleCount,100)
  weather.configure({initialHour:8})
  assert.equal(weather.particleCount,0)
  assert.equal(scene.fog,original)
  weather.dispose();weather.dispose()
  assert.equal(leases.size,0)
  assert.equal(scene.children.length,0)
  assert.throws(()=>weather.update(0),/disposed/)
})
test('ground stamps project onto actual terrain, skip holes and honor lifetime and bounded replay',()=>{
  const {view,scene,leases}=viewport()
  const surface=new TerrainSurface3D({
    ...generateTerrain3D({columns:2,rows:2,cellSize:1,elevation:x=>x*.25,hole:(x,z)=>x===1&&z===1}),
    maxSlopeRadians:1,radius:.2,height:1.8
  }).attach(view)
  const marks=new SurfaceMarks3D({capacity:2}).attach(view)
  const sample={position:[.5,1,.5],start:1,lifetime:2,size:[.1,.2]}
  assert.equal(marks.stampGround(surface.navigation,{...sample,position:[1.5,3,1.5]}),false)
  assert.equal(marks.stampGround(surface.navigation,sample),true)
  const batch=scene.children[1].children[0]
  marks.update(1)
  assert.equal(batch.count,1)
  assert.ok(Math.abs(batch.instanceMatrix.array[13]-.125)<.001)
  assert.ok(batch.instanceMatrix.array[8]<0)
  marks.update(3)
  assert.equal(marks.activeCount,0)
  marks.update(1)
  assert.equal(marks.activeCount,1)
  marks.stampGround(surface.navigation,{...sample,start:5})
  marks.stampGround(surface.navigation,{...sample,start:6})
  marks.update(1);assert.equal(marks.activeCount,0)
  marks.update(6);assert.equal(marks.activeCount,2)
  marks.clear();assert.equal(marks.activeCount,0)
  for(const item of leases)item.dispose()
  assert.equal(scene.children.length,0)
  assert.throws(()=>marks.update(0),/disposed/)
})
