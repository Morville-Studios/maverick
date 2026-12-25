import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AnimationMixer,Box3,Raycaster,Scene,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pickScene3D} from '@morvillestudios/maverick/xr'
import {encodeFixture} from '../../../tools/qa/glb-probe.mjs'

// Keep the actual skin, joint weights and motion. Node has no bitmap decoder,
// so strip texture assignments from this in-memory geometry test only.
async function load(name){
  const file=new URL((name==='celia'?'../../mission/public':'../../../docs/tutorial/town')+'/'+name+'.glb',import.meta.url)
  const bytes=readFileSync(file),length=bytes.readUInt32LE(12)
  const doc=JSON.parse(bytes.subarray(20,20+length))
  doc.materials=doc.materials.map(({name,doubleSided})=>({name,doubleSided}))
  const bin=bytes.subarray(28+length)
  const {scene,animations}=await new GLTFLoader().parseAsync(encodeFixture(doc,[bin],bin.length).buffer,'')
  scene.userData.actorId=name
  const mixer=new AnimationMixer(scene)
  const clip=animations.find(a=>a.name==='walk')
  mixer.clipAction(clip).play()
  return {scene,pose:fraction=>mixer.setTime(clip.duration*fraction)}
}

for(const name of ['rowan','amara','celia'])test(name+' picks follow the walking mesh and miss above the head',async()=>{
  const world=new Scene(),actor=await load(name)
  world.add(actor.scene)
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1))
  const bounds=new Box3()
  for(const t of [0,.25,.5,.75]){
    actor.pose(t)
    world.updateMatrixWorld(true)
    bounds.setFromObject(actor.scene,true)
    const {min,max}=bounds,center=bounds.getCenter(new Vector3())
    const height=max.y-min.y
    assert(height>0&&Number.isFinite(height))
    ray.ray.origin.set(center.x,max.y+.005,max.z+1)
    assert.equal(pickScene3D(ray,world),undefined)
    ray.ray.origin.y=max.y-height*.075
    const hover=pickScene3D(ray,world)
    assert.equal(hover?.actor,name,'head at '+t)
    assert.deepEqual(pickScene3D(ray,world),hover)
    actor.scene.position.x+=height
    assert.equal(pickScene3D(ray,world),undefined,'moved away from the previous ray')
  }
})

test('a nearer walker blocks the rear walker even when inserted last',async()=>{
  const world=new Scene(),front=await load('rowan'),rear=await load('amara')
  world.add(rear.scene,front.scene)
  for(const [actor,z] of [[rear,-6],[front,-3]]){
    actor.pose(.25)
    actor.scene.position.z=z
  }
  const ray=new Raycaster(new Vector3(0,1,0),new Vector3(0,0,-1))
  assert.equal(pickScene3D(ray,world)?.actor,'rowan')
  front.scene.visible=false
  assert.equal(pickScene3D(ray,world)?.actor,'amara')
  rear.scene.visible=false
  assert.equal(pickScene3D(ray,world),undefined)
})
