import test from 'node:test'
import assert from 'node:assert/strict'
import {assetHash,CastLibrary3D,createRoomCharacters3D,createRoomSimulation,starterRoom,validateRoom}
  from '@maverick/renderer-internal/production'
import {raycast3D} from '../dist/runtime-physics.js'
import {roomCharacterTrace} from './room-character-trace.mjs'

const tiers=['cinematic','gameplay','crowd','rts'].map((lod,i)=>({lod,from:[0,4,9,18][i]}))
const files=new Map()
const clips=[{name:'idle',duration:1}]
const entries=await Promise.all(tiers.map(async({lod})=>{
  const data=new TextEncoder().encode(lod).buffer
  const sha256=await assetHash(data)
  files.set(sha256,data)
  return {id:'lead',lod,file:lod+'.glb',bytes:data.byteLength,sha256,clips,rigProfile:'human',rigVersion:1}
}))

function scene(){
  const room=starterRoom()
  const identity={projectId:'demo',revision:'v1'}
  const manifest={...identity,version:1,rigProfile:'human',rigVersion:1,character:'hero',
    coverage:[],variants:[{member:'lead',tiers,layers:[]}]}
  const build={...identity,format:'avatarium.glb-build',formatVersion:1,entries}
  const {sha256,bytes}=entries.at(-1)
  room.assets=[{id:'same',sha256,bytes,tiers:{manifest,build,member:'lead'}}]
  room.actors=['a','b'].map((id,i)=>({id,asset:'same',position:[i?1:-1,0,2],
    idle:'idle',control:i?'static':'player',character:{priority:i?'interactive':'normal',
      bounds:{radius:.35,height:1.8},portrait:{version:1,materials:{[i?'skin':'face']:{
        role:'skin',scattering:i?.3:.9,detail:'detail'}}}}}))
  return structuredClone(room)
}
const views=distance=>[{width:1920,height:1080,camera:{kind:'perspective',fov:1.2,
  position:[0,.9,distance+2],target:[0,.9,2]}}]
function fixture(room){
  const loaded=new Set()
  const library=new CastLibrary3D({
    async loadGLB(id,data){
      loaded.add(id)
      const lod=new TextDecoder().decode(data)
      return {id,clips,joints:[],materials:state.bad===lod?['face']:['face','skin']}
    },
    unloadGLB(id){assert.ok(loaded.delete(id))}
  })
  const state={bad:null}
  const maps={detail:{isTexture:true,dispose(){assert.fail('Borrowed map disposed')},source:{}}}
  const presenter=createRoomCharacters3D(room,library,async hash=>files.get(hash),maps)
  return {library,loaded,presenter,state,maps}
}

test('shared cast preserves motion, controller, target and material identity through focus, tier cuts and view reconstruction',async()=>{
  const room=scene(),sim=createRoomSimulation(room),frame=sim.frame(),before=sim.snapshot()
  const targets=[{id:'a',position:[-1,.9,2],rotation:[0,0,0,1],geometry:{kind:'box',halfExtents:[.35,.9,.35]}},
    {id:'b',position:[1,.9,2],rotation:[0,0,0,1],geometry:{kind:'box',halfExtents:[.35,.9,.35]}}]
  for(let cycle=0;cycle<2;cycle++){
    const {library,loaded,presenter,maps}=fixture(room)
    for(const [i,{distance,lod,focus}] of roomCharacterTrace.entries()){
      const cameras=views(distance)
      const result=await presenter.present({...frame,camera:cameras[0].camera},cameras,i,{profile:'quality',maxHigh:1,focus})
      assert.deepEqual(result.frame.camera,cameras[0].camera)
      assert.deepEqual(result.tiers,[{id:'a',lod},{id:'b',lod}])
      assert.equal(result.decisions.find(d=>d.material==='quality').id,focus)
      assert.deepEqual(result.targets,targets)
      assert.equal(raycast3D(result.targets,[-1,.9,4],[-1,.9,0]).id,'a')
      assert.deepEqual(result.frame.actors.map(a=>a.id),['a','b'])
      const [a,b]=result.frame.actors
      assert.equal(a.asset,b.asset)
      assert.equal(a.portrait.materials.face.scattering,.9)
      assert.equal(b.portrait.materials.skin.scattering,.3)
      assert.equal(a.portrait.materials.face.detail,maps.detail)
      assert.equal(a.portrait.materials.skin,undefined)
      assert.deepEqual(a.motion,frame.actors[0].motion)
      assert.equal(a.motions,undefined)
      assert.equal(library.residency.references,2)
      assert.equal(loaded.size,1)
    }
    presenter.dispose()
    assert.equal(library.residency.references,0)
    assert.equal(loaded.size,0)
    library.dispose()
  }
  assert.deepEqual(sim.snapshot(),before)
  for(let i=0;i<180;i++)sim.step({x:-1,run:true})
  assert.ok(Math.abs(sim.frame().actors[0].position[0]+5.65)<1e-6)
})

test('missing tier or portrait rejects the entire replacement and releases staged actors',async()=>{
  const room=scene(),frame=createRoomSimulation(room).frame(),budget={profile:'quality',maxHigh:1}
  const {library,loaded,presenter,state}=fixture(room)
  const first=await presenter.present(frame,views(2),0,budget)
  assert.equal(first.decisions[1].material,'quality')
  const ids=[...loaded]
  state.bad='crowd'
  await assert.rejects(presenter.present(frame,views(12),1,budget),/portrait/)
  assert.deepEqual([...loaded],ids)
  assert.equal(library.residency.references,2)
  assert.throws(()=>createRoomCharacters3D(room,library,async()=>null,{}),/texture/)
  for(const damage of [r=>r.assets[0].tiers.build.entries.pop(),r=>r.actors[0].character.bounds.radius=-1,
    r=>r.actors[1].character.priority='high',r=>r.actors[0].character.portrait.materials.face.detail={} ]){
    const bad=scene()
    damage(bad)
    assert.throws(()=>validateRoom(bad))
  }
  assert.deepEqual((await presenter.present(frame,views(2),2,budget)).frame,first.frame)
  presenter.dispose()
  assert.equal(loaded.size,0)
})

test('legacy Rooms need no tiers, portraits or special simulation data',async()=>{
  const room=scene()
  delete room.assets[0].tiers
  room.actors.forEach(a=>delete a.character)
  const frame=createRoomSimulation(room).frame()
  const {presenter,library}=fixture(room)
  const result=await presenter.present(frame,views(6),0,{profile:'balanced'})
  assert.equal(result.frame.actors[0].portrait,undefined)
  assert.equal(result.frame.actors[0].asset,result.frame.actors[1].asset)
  presenter.dispose()
  assert.equal(library.residency.references,0)
})
