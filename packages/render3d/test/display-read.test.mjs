import assert from 'node:assert/strict'
import test from 'node:test'
import {readDisplayBytes,straightAlpha,unpackDisplay,readGPUDisplay} from '../dist/display-read.js'

test('WebGL display flips rows, respects subarray boundaries and preserves camera channels',()=>{
  const gl={
    drawingBufferWidth:1,drawingBufferHeight:3,
    NO_ERROR:0, getError:()=>0,isContextLost:()=>false,
    readPixels(x,y,w,h,f,t,out){out.set([0,255,0,255,10,10,10,0,64,32,0,128])}
  }
  const bytes=new Uint8ClampedArray(14).fill(11)
  readDisplayBytes(gl,bytes.subarray(1,13))
  assert.deepEqual([...bytes],[11,64,32,0,128,10,10,10,0,0,255,0,255,11])
  straightAlpha(bytes.subarray(1,13))
  assert.deepEqual([...bytes],[11,128,64,0,128,0,0,0,0,0,255,0,255,11])
  gl.getError=()=>1
  assert.throws(()=>readDisplayBytes(gl,bytes.subarray(1,13)),/failed/)
  gl.isContextLost=()=>true
  assert.throws(()=>readDisplayBytes(gl,bytes.subarray(1,13)),/lost/)
})

test('WebGPU display drops row padding, normalizes alpha, swizzles BGRA and retains top row',()=>{
  const raw=new Uint8Array(512).fill(77)
  raw.set([0,32,64,128],0)
  raw.set([255,0,0,255],256)
  const rgba=new Uint8ClampedArray(8)
  unpackDisplay(raw,rgba,4,256,true)
  assert.deepEqual([...rgba],[128,64,0,128,0,0,255,255])
  unpackDisplay(raw,rgba,4,256,false)
  assert.deepEqual([...rgba],[0,64,128,128,255,0,0,255])
})

test('WebGPU copies before first yield and releases staging on failed map',async()=>{
  const events=[]
  const context={getCurrentTexture:()=>({width:161,height:123,format:'bgra8unorm'})}
  const device={
    limits:{maxBufferSize:123*768},
    createBuffer({size}){
      assert.equal(size,123*768)
      return {async mapAsync(){throw Error('device lost')},destroy(){events.push('destroy')}}
    },
    createCommandEncoder:()=>({
      copyTextureToBuffer(source,{bytesPerRow},size){
        assert.equal(bytesPerRow,768)
        assert.equal(size.width,161)
        events.push('copy')
      },
      finish(){}
    }),
    queue:{submit(){events.push('submit')}}
  }
  const original=[globalThis.GPUBufferUsage,globalThis.GPUMapMode]
  try{
    globalThis.GPUBufferUsage??={COPY_DST:8,MAP_READ:1}
    globalThis.GPUMapMode??={READ:1}
    const result=readGPUDisplay(device,context)
    assert.deepEqual(events,['copy','submit'])
    await assert.rejects(result,/device lost/)
    assert.deepEqual(events,['copy','submit','destroy'])
    device.limits.maxBufferSize=100
    await assert.rejects(readGPUDisplay(device,context),/buffer size/)
  }finally{
    if(!original[0])delete globalThis.GPUBufferUsage
    if(!original[1])delete globalThis.GPUMapMode
  }
})
