// Installed A is the correctness oracle. No production runtime imports this experiment.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'

const dir=resolve(process.argv[2])
const req=createRequire(resolve(dir,'original/package.json'))
const entry=req.resolve('@morvillestudios/maverick/pose')
assert(entry.startsWith(resolve(dir,'original/node_modules')))
const {bindPoseBlend3D}=await import(pathToFileURL(entry))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const cap=30000,clock=()=>performance.now()
function native(name){
  const t=clock()
  const bytes=readFileSync(resolve(dir,name+'.wasm')),loaded=clock()
  const module=new WebAssembly.Module(bytes),compiled=clock()
  const {memory,start,blend}=new WebAssembly.Instance(module).exports
  const buffers=[0,1,2].map(i=>new Float32Array(memory.buffer,start()+4*i*cap,cap))
  const ready=clock()
  assert.equal(blend(cap+1,.1),0)
  assert.equal(blend(1,NaN),0)
  return {buffers,blend,info:{name,bytes:bytes.length,sha256:sha(bytes),readMs:loaded-t,compileMs:compiled-loaded,initMs:ready-compiled,memory:memory.buffer.byteLength}}
}
const scalar=native('scalar'),simd=native('simd')
function direct(a,b,out,t){
  const left=1-t
  for(let i=0;i<a.length;i++)out[i]=a[i]*left+b[i]*t
}
function fixture(joints,actors){
  const names=Array.from({length:joints},(_,i)=>'bone'+i)
  const binding=bindPoseBlend3D(names,names,names)
  const n=joints*actors*3
  const input=phase=>Float32Array.from({length:n},(_,i)=>Math.sin(i+phase))
  const a=input(0),b=input(1),out=new Float32Array(n),expected=new Float32Array(n)
  function pose(v,index,phase){
    return {joints:names,translations:v.subarray(index*joints*3,(index+1)*joints*3),
      rotations:Float32Array.from(names.flatMap((_,i)=>[0,Math.sin(i+phase),0,Math.cos(i+phase)]))}
  }
  const rows=Array.from({length:actors},(_,i)=>[pose(a,i,0),pose(b,i,.1),pose(expected,i,0)])
  const reference=t=>{for(const [x,y,z] of rows)binding.blendInto(x,y,t,z)}
  const wasm=({buffers:[x,y,z],blend})=>{
    const view=z.subarray(0,n)
    return t=>{x.set(a);y.set(b);blend(n,t);out.set(view)}
  }
  const arms={direct:t=>direct(a,b,out,t),scalar:wasm(scalar),simd:wasm(simd)}
  for(const t of [0,.01,.35,.5,.999999,1]){
    reference(t)
    for(const run of Object.values(arms)){
      out.fill(NaN)
      run(t)
      assert.deepEqual(out,expected)
    }
  }
  return {arms,n,out}
}
const controls=[]
for(const joints of [99,100])for(const actors of [1,12,100]){
  const {n}=fixture(joints,actors)
  controls.push({joints,actors,values:n*6})
}
const report={controls,node:process.version,entry:sha(readFileSync(entry)),runner:sha(readFileSync(import.meta.filename)),
  builds:[scalar.info,simd.info]}
const arm=process.argv[3]
if(arm){
  const {arms,n,out}=fixture(100,100)
  assert(Object.hasOwn(arms,arm))
  const run=arms[arm]
  const batch=()=>{
    for(let i=0;i<64;i++)run((i+1)/65)
    return out[0]
  }
  for(let i=0;i<100;i++)batch()
  const start=clock(),samples=[]
  let checksum=0
  do{
    const t=clock()
    checksum+=batch()
    samples.push((clock()-t)/64)
  }while(clock()-start<60000)
  Object.assign(report,{arm,checksum,durationMs:clock()-start,samples,valuesPerCall:n,
    copyBytesPerCall:arm==='direct'?0:n*12})
}
console.log(JSON.stringify(report))
