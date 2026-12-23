import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,BoxGeometry,Scene,Raycaster,Vector3} from 'three'
import {ThrowableSphere3D} from '../dist/production.js'
import {pickScene3D} from '../dist/xr/index.js'

const box=(position,halfExtents)=>({position,rotation:[0,0,0,1],geometry:{kind:'box',halfExtents}})
const obstacles=[box([0,-.1,0],[20,.1,20]),box([1,1,0],[.01,2,1])]
const ball=()=>new ThrowableSphere3D([0,1,0],{radius:.1,obstacles})

test('held contact, swing velocity and interrupted grab',()=>{
  const b=ball()
  b.grab([2,1,0])
  b.advance(.5)
  assert(Math.abs(b.position[0]-.89)<1e-6)
  b.advance(.1,[2,1.5,0])
  b.release()
  assert(b.velocity[1]>4)
  b.grab([1,2,0])
  b.release([0,0,0])
  assert.deepEqual(b.velocity,[0,0,0])
  assert.throws(()=>b.advance(NaN))
  assert.throws(()=>b.release([0,Infinity,0]))
})
test('holding still after a swing drops the sphere even without repeated hand samples',()=>{
  const drop=target=>{
    const b=ball()
    b.grab([0,1,0])
    b.advance(.02,[.2,1,0])
    b.advance(1,target)
    b.release()
    return b.velocity
  }
  const stationary=drop()
  assert(Math.hypot(...stationary)<1e-6)
  assert.deepEqual(stationary,drop([.2,1,0]))
})
test('fast throw bounces off thin wall then settles consistently at 30, 60 and 90 Hz',()=>{
  const results=[30,60,90].map(hz=>{
    const b=ball()
    b.release([30,0,0])
    b.advance(.05)
    assert(b.velocity[0]<0&&b.position[0]<.9)
    b.reset([0,1,0])
    b.release([0,0,1])
    for(let i=0;i<hz/2;i++)b.advance(1/hz)
    assert(b.velocity[1]>0)
    const midway=b.position
    for(let i=0;i<5*hz;i++)b.advance(1/hz)
    assert(Math.abs(b.position[1]-.1)<1e-6)
    assert(Math.hypot(...b.velocity)<1e-6)
    return midway
  })
  assert.deepEqual(results[0],results[1])
  assert.deepEqual(results[1],results[2])
})
test('closest visible surface blocks selection and rays above the head miss',()=>{
  const scene=new Scene(),ray=new Raycaster(new Vector3(),new Vector3(0,0,-1))
  const cube=z=>{
    const m=new Mesh(new BoxGeometry(),new MeshBasicMaterial())
    m.position.z=z
    scene.add(m)
    return m
  }
  cube(-4).userData.actorId='rear'
  cube(-2).userData.actorId='front'
  const wall=cube(-1)
  assert.equal(pickScene3D(ray,scene).actor,undefined)
  wall.visible=false
  assert.equal(pickScene3D(ray,scene).actor,'front')
  ray.ray.origin.y=.501
  assert.equal(pickScene3D(ray,scene),undefined)
})
