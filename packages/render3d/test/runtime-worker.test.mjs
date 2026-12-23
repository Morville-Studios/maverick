import {isMainThread,parentPort,Worker} from 'node:worker_threads'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as runtime from '../dist/runtime-physics.js'

function numerical(ContactSurface3D){
  const surface=new ContactSurface3D({left:0,top:1,pitch:.01,rows:100,columns:100})
  // Round on the source grid, not after conversion to metres.
  const points=Float64Array.from(new Float32Array([11,1,1,12,2,1,12,1,1]),n=>n/100)
  surface.update(points,[0,1,2],[0,1,0,0,-1,0,0,0,0,0,1,0,1,2,3,1])
  const result=surface.project([.985,2.115,3.25])
  assert.ok(Math.abs(result[2]-3.01)<1e-8)
  surface.dispose()
  assert.throws(()=>surface.project([0,0,0]))
  return result
}

if(!isMainThread){
  assert.equal(globalThis.document,undefined)
  assert.equal(globalThis.WebGL2RenderingContext,undefined)
  assert.equal(globalThis.__THREE__,undefined)
  parentPort.postMessage(numerical(runtime.ContactSurface3D))
}else test('worker and production share identical contact results and class identities',async()=>{
  const worker=new Worker(new URL(import.meta.url))
  const result=await new Promise((resolve,reject)=>{
    worker.once('message',resolve)
    worker.once('error',reject)
    worker.once('exit',code=>reject(Error('Worker exited before reporting '+code)))
  })
  const production=await import('../dist/production.js')
  for(const [key,value] of Object.entries(runtime))assert.equal(production[key],value,key)
  assert.deepEqual(result,numerical(production.ContactSurface3D))
})
