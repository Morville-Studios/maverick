import test from 'node:test'
import assert from 'node:assert/strict'
import {acquireDevice} from '../dist/gpu-device.js'

test('device negotiation distinguishes unavailable, incompatible and denied devices',async()=>{
  const adapter={features:new Set(), requestDevice(){throw Error('denied')}}
  const gpu={requestAdapter:async()=>adapter}
  await assert.rejects(acquireDevice([],undefined,false,gpu),/secure context/)
  await assert.rejects(acquireDevice([],undefined,true,null),/unavailable/)
  await assert.rejects(acquireDevice([],undefined,true,{requestAdapter:async()=>null}),/No WebGPU adapter/)
  await assert.rejects(acquireDevice(['timestamp-query'],undefined,true,gpu),/timestamp-query/)
  await assert.rejects(acquireDevice([],undefined,true,gpu),/denied/)
})

test('late cancellation releases the device once',async()=>{
  const controller=new AbortController()
  let releases=0
  const gpu={requestAdapter:async()=>({features:new Set(),requestDevice(){
    controller.abort()
    return {destroy(){releases++}}
  }})}
  await assert.rejects(acquireDevice([],controller.signal,true,gpu),{name:'AbortError'})
  assert.equal(releases,1)
})
