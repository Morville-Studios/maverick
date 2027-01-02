import {integrate,exposureCache} from '../dist/cinematic/capture.js'
import test from 'node:test'
import assert from 'node:assert/strict'
const pair=exposureCache(2),regular=exposureCache()
const frame=(width,height)=>({width,height,rgba:new Uint8Array(4*width*height)})
test('all ordered byte pairs, all channels, mutable shared readback',async()=>{
 const data=frame(256,256)
 const draw=i=>{
  for(let j=0;j<65536;j++)data.rgba.fill(i?j&255:j>>8,j*4,j*4+4)
  return data
 }
 const ref=await integrate([0,1],draw)
 const cached=await integrate([0,1],draw,regular)
 const result=await integrate([0,1],draw,pair)
 assert.deepEqual(result,ref)
 assert.deepEqual(result,cached)
 assert.equal(pair.pair.byteLength,131072)
})
test('single and three sample cases and rejection during second sample',async()=>{
 for(const marks of [[0],[0,1,2]]){
   const draw=i=>{const f=frame(2,2);f.rgba.fill(i*6+101);return f}
   assert.deepEqual(await integrate(marks,draw,exposureCache(marks.length)),await integrate(marks,draw))
 }
 for(const control of [i=>frame(2+i,1),i=>{if(i)throw Error('cancel');return frame(2,1)}])
   await assert.rejects(integrate([0,1],control,pair),/cancel|dimensions/)
})
