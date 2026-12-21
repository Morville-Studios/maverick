import test from 'node:test'
import assert from 'node:assert/strict'
import {captureSequence,validateViews} from '@morvillestudios/maverick-render3d/cinematic'
import {studio} from '../dist/cinematic/lighting.js'
import {DirectionalLight,Scene,PerspectiveCamera} from 'three'

const pixels={width:2,height:2,rgba:new Uint8Array(16)}
const job={width:2,height:2,start:0,end:4,rate:24,sample:i=>i,render:()=>pixels,write(){}}

test('long sequences await writes and retain audio continuity across cancellation and resume',async()=>{
  const controller=new AbortController()
  let next=0,audio=0,writing=false
  const take={...job,end:2400,rate:24000/1001,yieldEvery:120,channels:['beauty','alpha'],
    sample(i){assert.equal(writing,false);assert.equal(i,next);return i},
    async write({index,audioStart,audioEnd,images}){
      assert.equal(audioStart,audio)
      assert.equal(index,next)
      assert.deepEqual(Object.keys(images),['beauty','alpha'])
      writing=true
      await Promise.resolve()
      audio=audioEnd
      writing=false
    },
    progress(checkpoint){
      assert.equal(writing,false)
      assert.equal(checkpoint.next,++next)
      if(next===77)controller.abort()
    }}
  const paused=await captureSequence({...take,signal:controller.signal})
  assert.equal(paused.next,77)
  assert.equal(paused.complete,false)
  const done=await captureSequence({...take,start:paused.next})
  assert.equal(done.complete,true)
  assert.equal(done.frames,2400-77)
  assert.equal(done.bytes+paused.bytes,2400*32)
  assert.equal(audio,4804800)
  assert.ok(done.fps>0&&done.slowestMs>=0)
})

test('failed render and write never advance progress',async()=>{
  let next=0
  const progress=checkpoint=>{next=checkpoint.next}
  await assert.rejects(captureSequence({...job,progress,write({index}){if(index===1)throw Error('disk')}}),/disk/)
  assert.equal(next,1)
  await assert.rejects(captureSequence({...job,progress,start:1,render:()=>({...pixels,rgba:new Uint8Array(4)})}),/dimensions/)
  assert.equal(next,1)
  await assert.rejects(captureSequence({...job,yieldEvery:0}),/cadence/)
  await assert.rejects(captureSequence({...job,end:Number.MAX_SAFE_INTEGER}),/audio/)
})
test('anime rim and shadow tuning reject invalid values',()=>{
  const panel={position:[1,1,1],target:[0,0,0],id:'shot',fov:.8,rect:[0,0,1,1],look:'anime'}
  validateViews([{...panel,settings:{rim:1,rimColor:0xba956a,shadowStrength:.9,shadowBias:.002,normalBias:.04}}])
  for(const [key,value] of Object.entries({rim:-1,rimColor:.5,shadowStrength:2,shadowBias:NaN,normalBias:.2}))
    assert.throws(()=>validateViews([{...panel,settings:{[key]:value}}]),new RegExp(key))
})
test('sun controls survive failed paint without leaking to the next camera',()=>{
  const scene=new Scene(),sun=new DirectionalLight(),camera=new PerspectiveCamera()
  scene.add(sun)
  const renderer={shadowMap:{enabled:false}},fx=studio(renderer)
  const read=()=>[sun.shadow.intensity,sun.shadow.bias,sun.shadow.normalBias]
  const initial=read()
  const settings={shadowStrength:.6,shadowBias:.001,normalBias:.01,cascades:true}
  try{
    assert.throws(()=>fx.apply(scene,camera,{settings},()=>{
      assert.deepEqual(read(),[.6,.001,.01])
      assert.equal(renderer.shadowMap.enabled,false)
      throw Error('paint')
    }),/paint/)
    assert.deepEqual(read(),initial)
  }finally{fx.dispose()}
})
