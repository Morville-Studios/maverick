import assert from 'node:assert/strict'
import test from 'node:test'
import {captureTake,captureRange,playback,shutterSamples} from '@maverick/renderer-internal/cinematic'

const rate={numerator:30000,denominator:1001}

test('resumed motion rebuilds one previous sample, clears cuts, and keeps exact audio boundaries',async()=>{
  const sampled=[],drawn=[],audio=[]
  const bank={
    reference(frame,views){return new Map(views.map(({id})=>[id,frame]))},
    capture(frame,views,pass,{previous}){
      drawn.push([frame,pass,...previous.values()])
      return {width:1,height:1,rgba:new Uint8Array(4)}
    }
  }
  const signal=new AbortController()
  const plan={bank,rate,width:1,height:1,start:0,end:4,channels:['beauty','motion'],
    sample(frame,seconds){
      sampled.push(frame)
      assert.equal(seconds,frame*1001/30000)
      return {frame,views:frame<2?[{id:'A'}]:[{id:'A'},{id:'B'}],cut:frame===3}
    },
    async write({index,audioStart,audioEnd}){
      await Promise.resolve()
      audio.push([audioStart,audioEnd])
      if(index===1)signal.abort()
    }}
  const result=await captureTake({...plan,signal:signal.signal})
  assert.equal(result.next,2)
  assert.equal((await captureTake({...plan,start:result.next})).complete,true)
  assert.deepEqual(sampled,[0,1,1,2,3])
  assert.deepEqual(drawn.filter(v=>v[1]==='motion'),[[0,'motion',0],[1,'motion',0],[2,'motion',1,2],[3,'motion',3,3]])
  assert.deepEqual(audio,[[0,1602],[1602,3203],[3203,4805],[4805,6406]])
})

test('fractional timing agrees across playback, long recordings and shutter',async()=>{
  let t
  playback({rate,end:10,show:(_,seconds)=>t=seconds,restore(){}}).advance(3)
  assert.equal(t,shutterSamples({rate,frame:3,angle:0})[0].seconds)
  const start=5000000000002
  await captureRange({rate,start,end:start+1,sample(){},render(){},write({audioStart}){
    assert.equal(audioStart,8008000000003203)
  }})
  for(const invalid of [0,{numerator:3,denominator:0},{numerator:1.1,denominator:1}])
    await assert.rejects(captureRange({start:0,end:1,rate:invalid}),RangeError)
})
