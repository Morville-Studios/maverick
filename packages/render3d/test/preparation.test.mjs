import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {prepareGLB,prepareFrame} from '../dist/index.js'

const source = 'data:application/octet-stream;base64,AQID'
test('static gzip GLBs decode exactly before registration and reject corrupt transfers',async()=>{
  const data=gzipSync(Buffer.from([1,2,3]))
  const url=b=>'data:application/gzip;base64,'+b.toString('base64')
  let loads=0
  const view={loadGLB:async(id,bytes)=>{
    loads++
    assert.deepEqual([...new Uint8Array(bytes)],[1,2,3])
    return {id,clips:[]}
  },unloadGLB(){}}
  const lease=await prepareGLB(view,'actor',url(data),{progress(){}})
  lease.release()
  await assert.rejects(prepareGLB(view,'broken',url(data.subarray(0,-5))))
  assert.equal(loads,1)
})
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

test('shader readiness yields, checks link errors and stops polling after cancellation',async()=>{
  const {preparePrograms}=await import('../dist/shader-ready.js')
  let checks=0,linked=true,parallel=true
  const gl={
    LINK_STATUS:1,flush(){},isContextLost:()=>false,
    getExtension:()=>parallel?{COMPLETION_STATUS_KHR:2}:null,
    getProgramParameter:(_,key)=>key===1?linked:++checks>1,
    getProgramInfoLog:()=>'invalid link',getAttachedShaders:()=>[{}],getShaderInfoLog:()=>'vertex problem'
  }
  const renderer={shadowMap:{enabled:false},compile(){},getContext:()=>gl,info:{programs:[{program:{}}]}}
  const run=(check=()=>{})=>preparePrograms(renderer,{}, {},check)
  const preparing=run()
  assert.equal(checks,0)
  await preparing
  assert.equal(checks,2)
  await assert.rejects(run(()=>{throw Error('cancelled')}),/cancelled/)
  assert.equal(checks,2)
  parallel=false
  await run()
  linked=false
  await assert.rejects(run(),/invalid link\nvertex problem/)
  gl.isContextLost=()=>true
  await assert.rejects(run(),/Context lost/)
})

test('transfer cancellation normalizes custom abort reasons without swallowing unrelated errors',async()=>{
  const controller=new AbortController()
  const view={loadGLB:async()=>assert.fail('Cancelled download reached registration')}
  await assert.rejects(prepareGLB(view,'rig',source,{signal:controller.signal,
    progress:()=>controller.abort('stop')}),{name:'AbortError'})
  await assert.rejects(prepareGLB(view,'rig',source,{signal:controller.signal}),{name:'AbortError'})
  await assert.rejects(prepareGLB(view,'rig','invalid URL'),{name:'TypeError'})
  await assert.rejects(prepareGLB(view,'rig',source,{progress:()=>{throw Error('Transfer observer')}}),/Transfer observer/)
})
