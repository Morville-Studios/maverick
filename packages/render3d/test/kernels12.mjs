// Fixture construction uses existing test helpers. All timed entry points resolve
// from the installed archive. No game asset is written or modified.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {MeshoptEncoder} from 'meshoptimizer'
import {testGLB,encodeGLB} from './glb-fixture.js'
import {readGLBContainer} from '../dist/preflight.js'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const root=resolve(process.argv[2]),req=createRequire(resolve(root,'package.json'))
const entry=req.resolve('@morvillestudios/maverick/production')
assert(entry.startsWith(resolve(root,'node_modules')))
const engine=await import(pathToFileURL(entry))
const names=Array.from({length:100},(_,i)=>'joint-'+i)
const pose=phase=>({joints:names,translations:Float32Array.from({length:300},(_,i)=>Math.sin(i+phase)),
  rotations:Float32Array.from(names.flatMap((_,i)=>[0,Math.sin(i+phase),0,Math.cos(i+phase)]))})
const a=pose(0),b=pose(.1),out=pose(1)
const binding=engine.bindPoseBlend3D(names,names,names)
const bodies=Array.from({length:100},(_,i)=>({id:'b'+i,position:[i,0,0],rotation:[0,0,0,1],
  geometry:{kind:'sphere',radius:.2},mass:1}))
const world=new engine.PhysicsWorld3D({gravity:[0,0,0],bodies})
const chains=bodies.slice(0,12).map(({id})=>({id,joints:[[0,0,0],[0,1,0],[0,2,0]],target:[1,1,0],pole:[0,0,1]}))
const cube=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,i>>2])
await MeshoptEncoder.ready
const bytes=testGLB(),{bin,doc}=readGLBContainer(bytes)
const encoded=MeshoptEncoder.encodeGltfBuffer(new Uint8Array(bytes,bin,36),3,12,'ATTRIBUTES')
const packed=new Uint8Array(Math.ceil(encoded.length/4)*4)
packed.set(encoded)
const key='EXT_meshopt_compression'
doc.extensionsRequired=doc.extensionsUsed=[key]
doc.buffers=[{byteLength:encoded.length},{byteLength:36}]
doc.bufferViews[0]={buffer:1,byteLength:36,extensions:{[key]:{buffer:0,byteLength:encoded.length,count:3,byteStride:12,mode:'ATTRIBUTES'}}}
const compressed=encodeGLB(doc,packed)
const tasks={
  collision:()=>engine.raycast3D(bodies,[-1,0,0],[101,0,0]).id,
  physics:()=>{world.step();return world.state('b1').position[0]},
  ik:()=>engine.solveEffectors3D(chains)[0].error,
  blending:()=>binding.blendInto(a,b,.35,out).rotations[1],
  geometry:()=>engine.convexGeometry3D(cube).center[0],
  decompression:async()=>(await engine.decodeMeshoptGLB3D(compressed)).byteLength
}
const results=[]
for(const [name,run] of Object.entries(tasks)){
  const start=performance.now(),value=await run(),firstMs=performance.now()-start
  assert(value!==undefined)
  for(let i=0;i<20;i++)assert.equal(await run(),value)
  const samples=[]
  for(let round=0;round<31;round++){
    const begin=performance.now()
    for(let i=0;i<20;i++)await run()
    samples.push((performance.now()-begin)/20)
  }
  const sorted=[...samples].sort((a,b)=>a-b)
  results.push({name,firstMs,value,medianMs:sorted[15],p95Ms:sorted[29],samples})
}
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
console.log(JSON.stringify({node:process.version,script:hash(import.meta.filename),entry:hash(entry),
  scope:'Node screening only, different workloads per call',results:results.sort((a,b)=>b.medianMs-a.medianMs)}))
