import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assetHash,CastLibrary3D,CharacterStream3D,chooseCharacter3D,deviceCharacter3D,poseTime3D}
  from '@maverick/renderer-internal/production'
import {validatePhysics} from '../../physics-contract/index.mjs'

const read=f=>readFileSync(new URL('../../../docs/tutorial/town/tiers/'+f,import.meta.url))
const build=JSON.parse(read('manifest.json'))
const member='celia-leung'
const identify=b=>deviceCharacter3D(b,'town-celia-v21-pico4-v2',build.revision,member)
const pack=identify(build)
const budget={device:'pico4',visible:3,transferBytes:7*1024**2,residentBytes:40*1024**2,triangles:360000}
const choose=options=>chooseCharacter3D(pack,{...budget,...options})

test('Celia GLBs and physics bind to the same revision and seven clips',async()=>{
  for(const e of pack.costs){
    const data=read(e.file),physics=read(e.collision.physics.path)
    assert.equal(data.length,e.bytes)
    assert.equal(e.sourceSha256,build.revision)
    assert.equal(await assetHash(data),e.sha256)
    assert.equal(await assetHash(physics),e.collision.physics.sha256)
    validatePhysics(JSON.parse(physics),e.collision.binding)
    const gltf=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
    assert.deepEqual(gltf.animations.map(a=>a.name),e.clips.map(c=>c.name))
    assert.equal(e.clips.length,7)
    assert.equal(gltf.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0),e.triangles)
  }
  for(const change of [b=>b.entries.push(b.entries[0]),b=>b.entries[0].collision.binding.assetId='wrong',
    b=>b.entries[1].rigProfile='other',b=>b.entries[0].clips.pop(),b=>b.revision='other']){
    const bad=structuredClone(build)
    change(bad)
    assert.throws(()=>identify(bad))
  }
})

test('choose before fetching, including unsupported, missing and explicit levels',()=>{
  for(const visible of [1,3,6])assert.equal(choose({visible}).entry.lod,'crowd')
  assert.equal(choose({visible:9}).entry.lod,'rts')
  assert.equal(choose({device:'other'}).entry.lod,'rts')
  assert.equal(choose({visible:0}).reason,'hidden')
  assert.equal(choose({supported:['rts']}).entry.lod,'rts')
  assert.equal(choose({transferBytes:0}).reason,'budget exceeded')
  assert.equal(choose({transferBytes:0,current:'crowd'}).transferBytes,0)
  assert.equal(choose({current:'crowd',projected:'gameplay',residentBytes:24000000}).entry.lod,'crowd')
  assert.equal(choose({projected:'cinematic'}).entry.lod,'gameplay')
  assert.equal(choose({override:'cinematic'}).reason,'budget exceeded')
  assert.equal(choose({override:'cinematic',transferBytes:14e6,residentBytes:90e6,preference:'performance'}).entry.lod,'cinematic')
  for(const [preference,expected] of Object.entries({auto:'crowd',manual:'crowd',performance:'rts',quality:'gameplay',balanced:'crowd'}))
    assert.equal(choose({preference}).entry.lod,expected)
  const one=structuredClone(build)
  one.entries=one.entries.slice(-1)
  one.characters[0].variants[0].tiers=[{lod:'rts',from:0}]
  assert.equal(chooseCharacter3D(identify(one),budget).entry.lod,'rts')
  assert.equal(poseTime3D(1.11,10,'performance'),26/24)
  assert.equal(poseTime3D(1.11,10,'performance',true),1.11)
  assert.equal(poseTime3D(1.11,1,'performance'),1.11)
})

test('two eyes, camera cuts and repeated boundary crossings keep one active lease',async()=>{
  const {manifest}=pack
  const library=new CastLibrary3D({status:'ready',unloadGLB(){},async loadGLB(id){
    return {id,clips:pack.costs[0].clips,joints:Object.values(manifest.sockets),morphs:manifest.morphs,materials:manifest.variants[0].materials}
  }})
  const stream=new CharacterStream3D(library,manifest,build,async file=>read(file),'hero')
  const eye=d=>({camera:{kind:'perspective',position:[0,0,d],target:[0,0,0],fov:1},width:600,height:600})
  const detail=d=>stream.detailForViews(member,[0,0,0],.01,[eye(20),eye(d)],{below:[400,200,100],margin:10},.25)
  let previous
  for(let i=0;i<3;i++)for(const [distance,expected,boundary] of [[1,'cinematic',1.5],[2,'gameplay',5],[6,'crowd',12],[14,'rts',12],[8,'crowd',5],[3,'gameplay',1.5]]){
    assert.equal(detail(distance),expected)
    const pending=stream.switchTo(member,expected,()=>({motion:{clip:'walk',seconds:3.4}}))
    assert.equal(stream.lod,previous)
    const actor=await pending
    previous=expected
    assert.equal(actor.id,'hero')
    assert.equal(actor.motion.seconds,3.4)
    assert.equal(library.residency.entries,1)
    for(const delta of [-.1,.1,-.1,.1])assert.equal(detail(boundary+delta),expected)
  }
  stream.dispose()
  assert.equal(library.residency.entries,0)
  library.dispose()
})
