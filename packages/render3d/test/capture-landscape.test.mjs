import assert from 'node:assert/strict'
import test from 'node:test'
import {BoxGeometry,Color,InstancedBufferGeometry,InstancedMesh,MeshBasicMaterial,PerspectiveCamera,Scene,SkinnedMesh} from 'three'
import {captureMaterials} from '../dist/cinematic/capture.js'
import {snapshot,vectors} from '../dist/cinematic/motion.js'
import {starterRoom,createRoomSimulation,validateRoom} from '@maverick/renderer-internal/production'

const renderer={getClearAlpha:()=>1,getClearColor:c=>c,setClearColor(){}}
const lens=new PerspectiveCamera()

test('particle tint cannot change a captured ID and survives draw failures',()=>{
  const scene=new Scene(),capture=captureMaterials(renderer)
  const mesh=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),2)
  mesh.name='rain'
  mesh.setColorAt(0,new Color(0xff0000))
  mesh.setColorAt(1,new Color(0x00ff00))
  scene.add(mesh)
  const {instanceColor,material}=mesh
  const draw=()=>capture.draw('id',scene,lens,()=>{
    assert.equal(mesh.instanceColor,null)
    assert.equal(capture.labels.get(mesh.material.color.getHex()),'rain')
    throw Error('interrupted')
  })
  assert.throws(draw,/interrupted/)
  assert.equal(mesh.instanceColor,instanceColor)
  assert.equal(mesh.material,material)
  capture.dispose()
})

test('live crowd capture preserves its shader or reports an unsupported channel',()=>{
  const scene=new Scene(),capture=captureMaterials(renderer)
  const crowd=new SkinnedMesh(new InstancedBufferGeometry())
  scene.add(crowd)
  const {material}=crowd
  capture.draw('alpha',scene,lens,()=>assert.equal(crowd.material,material))
  for(const pass of ['id','normal','depth','shadow'])
    assert.throws(()=>capture.draw(pass,scene,lens,assert.fail),/Live crowd/)
  assert.throws(()=>snapshot(scene,lens),/Live crowd/)
  crowd.visible=false
  const previous=snapshot(scene,lens)
  crowd.visible=true
  assert.throws(()=>vectors(renderer,scene,lens,previous,assert.fail),/Live crowd/)
  capture.dispose()
})

test('landscape travel snaps edge waypoints to the nearest in-bounds centres',()=>{
  const room=starterRoom()
  room.bounds=[-5,-5,5,5]
  room.nodes=[]
  room.assets=[{id:'model',sha256:'a'.repeat(64),bytes:1}]
  room.landscape=[{x:0,z:0,y:0}]
  room.actors=[{id:'guard',asset:'model',control:'patrol',position:[4.75,0,-4.75],route:[[-4.75,0,4.75]]}]
  const simulation=createRoomSimulation(room)
  assert.deepEqual(simulation.frame().actors[0].position,[4,0,-4])
  for(let i=0;i<1000;i++)simulation.step()
  assert.deepEqual(simulation.frame().actors[0].position,[-4,0,4])
})

test('a bridge and painted ground cannot overwrite one another in the travel grid',()=>{
  const room=starterRoom()
  room.landscape=[{x:0,z:0,y:.2},{x:0,z:0,y:2,bridge:true}]
  validateRoom(room)
  room.landscape.reverse()
  validateRoom(room)
  room.landscape.push({x:0,z:0,y:3,deck:1})
  assert.throws(()=>validateRoom(room),/duplicate/)
  room.landscape.reverse()
  assert.throws(()=>validateRoom(room),/duplicate/)
})
