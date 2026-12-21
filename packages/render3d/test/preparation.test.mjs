import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareGLB,prepareFrame} from '../dist/index.js'

const source = 'data:application/octet-stream;base64,AQID'
test('GLB registration signals real transfer progress and relinquishes its slot once',async()=>{
  let progress=0, dropped=[]
  const view={loadGLB:async(id,bytes)=>{
    assert.deepEqual([...new Uint8Array(bytes)],[1,2,3])
    return {id,clips:[{name:'walk'}]}
  },unloadGLB:id=>dropped.push(id)}
  const lease=await prepareGLB(view,'actor',source,{progress:()=>progress++,clips:['walk']})
  assert.ok(progress>0)
  lease.release();lease.release()
  await assert.rejects(prepareGLB(view,'other',source,{clips:['jump']}),/Missing clip other/)
  assert.deepEqual(dropped,['actor','other'])
})
test('cancellation while parsing cleans owned assets only', async()=>{
  const controller=new AbortController(),dropped=[]
  const view={loadGLB:async()=>{controller.abort();return {}},unloadGLB:id=>dropped.push(id)}
  await assert.rejects(prepareGLB(view,'late',source,{signal:controller.signal}),{name:'AbortError'})
  await assert.rejects(prepareGLB(view,'early',source,{signal:controller.signal}),{name:'AbortError'})
  view.loadGLB=async()=>{throw Error('duplicate')}
  await assert.rejects(prepareGLB(view,'existing',source),/duplicate/)
  assert.deepEqual(dropped,['late'])
})
test('covered draw checks viewport readiness',()=>{
  const view={render:frame=>({status:'ready',frame}),render2D:()=>({status:'lost'})}
  const frame={camera:{}}
  assert.equal(prepareFrame(view,frame).frame,frame)
  assert.throws(()=>prepareFrame(view,{items:[]}),/lost/)
})
