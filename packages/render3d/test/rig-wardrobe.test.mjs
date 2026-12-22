import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {validatePhysics} from '../../physics-contract/index.mjs'
import {Cast} from '../dist/actors.js'
import {testGLB} from './glb-fixture.js'
import {assetHash, CastLibrary3D, CharacterStream3D, CharacterPhysics3D, queryRigHits3D} from '@maverick/renderer-internal/production'

const fixture=name=>JSON.parse(readFileSync(new URL('../../physics-contract/fixtures/rig.'+name+'.json',import.meta.url)))
const tiers=['cinematic','gameplay','crowd','rts'].map((lod,i)=>({lod,from:10*i}))
const variants=['coat','vest'].map(member=>({member,tiers,layers:[
  {id:member,layer:0,slot:'body',covers:['shell']},
  {id:'helmet',layer:0,slot:'head',socket:'hat',covers:[]}
]}))
const rig={rigProfile:'creature',rigVersion:1}
const manifest={version:1,projectId:'wardrobe',revision:'1',character:'fish',coverage:['shell'],
  sockets:{hat:'fin'},variants,...rig}
const pose={root:{position:[0,0,0]},clip:{id:'strike',frame:6},anchors:{
  spine:{position:[0,1,0]},hand:{position:[.3,1.1,0]},
  blade:{position:[.4,1.1,0]},braid:{position:[0,1.28,-.12]}}}

test('four actual GLB detail tiers and mid-walk clothing swaps leave the fixed-tick hit state alone',async()=>{
  const scene=new Scene(),cast=new Cast(scene,false)
  const unloaded=[]
  const library=new CastLibrary3D({loadGLB:(...args)=>cast.load(...args),
    unloadGLB:id=>{cast.unload(id); unloaded.push(id)}})
  const files=new Map()
  const build={format:'avatarium.glb-build',formatVersion:1,projectId:'wardrobe',revision:'1',entries:[]}
  for(const {member:id} of variants)for(const [index,{lod}] of tiers.entries()){
    const file=id+'.'+lod+'.glb'
    const data=testGLB(1,(id==='coat'?2:1)+index/10)
    files.set(file,data)
    build.entries.push({id,file,lod,bytes:data.byteLength,sha256:await assetHash(data),
      clips:[{name:'walk',duration:1}],...rig})
  }
  const open=file=>files.get(file)
  const stream=new CharacterStream3D(library,manifest,build,open,'fish')
  const helmet=await library.acquireGLB(testGLB())
  const snapshot=validatePhysics(fixture('physics'),fixture('binding'),'combat')
  const actor=new CharacterPhysics3D(snapshot,pose)
  const defender=new CharacterPhysics3D(snapshot,{...pose,root:{position:[.3,0,0]}})
  const saved=actor.checkpoint(), hits=queryRigHits3D(actor.frame,defender.frame)
  assert.equal(hits.length,2)
  try{
    const hat={id:'hat',asset:helmet.asset.id,attachedTo:{actor:'fish',joint:'fin'},position:[0,.125,0]}
    const sample=()=>({motion:{clip:'walk',seconds:.375}})
    for(const [i,{lod,from}] of tiers.entries()){
      const member=i%2?'vest':'coat'
      const next=await stream.switchTo(member,stream.detail(member,from),sample)
      assert.equal(stream.lod,lod)
      cast.sync([hat,next])
      const body=cast.current('fish')
      assert.equal(body.readPose().translations[1],1.375)
      assert.equal(body.readGeometry(0).positions[3],Math.fround((member==='coat'?2:1)+i/10))
      assert.equal(cast.current('hat').readGeometry(0).positions[1],1.5)
      assert.deepEqual(actor.checkpoint(),saved)
      assert.deepEqual(queryRigHits3D(actor.frame,defender.frame),hits)
    }
    const current=stream.asset
    const incomplete={...build,entries:build.entries.slice(1)}
    assert.throws(()=>new CharacterStream3D(library,manifest,incomplete,open,'missing'),/cast member/)
    files.delete('coat.cinematic.glb')
    await assert.rejects(stream.switchTo('coat','cinematic',sample),/Missing GLB coat.cinematic.glb/)
    assert.equal(stream.asset,current)
    assert.equal(cast.current('fish').readPose().translations[1],1.375)
    cast.sync([])
  }finally{
    actor.dispose()
    defender.dispose()
    helmet.release()
    stream.dispose()
    library.dispose()
    cast.reset(true)
  }
  assert.equal(scene.children.length,0)
  assert.equal(unloaded.length,5)
  assert.equal(new Set(unloaded).size,5)
})
