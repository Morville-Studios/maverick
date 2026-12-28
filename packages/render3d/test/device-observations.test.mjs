import test from 'node:test'
import assert from 'node:assert/strict'
import {gradeDevice,describeDevice,inspectDevice3D} from '../dist/production.js'
import {attachDeviceClock,decodeDeviceTimes,deviceClock} from '../dist/device-timestamps.js'

const profile={mode:'pc',width:1280,height:720,hz:60,backend:'webgpu'}
const times=Array(32).fill(16)

test('observations preserve grades, label the working set and never equate hints with measured use',async()=>{
  assert.deepEqual(await inspectDevice3D(),{})
  const score=gradeDevice(profile,[
    {resource:'cpu',grade:'F',framesMs:times,cpuMs:Array(32).fill(1)},
    {resource:'graphics',grade:'F',framesMs:times,gpuMs:Array(30).fill(2.125)},
    {resource:'memory',grade:'F',framesMs:times,bytes:2**20}
  ])
  const before=structuredClone(score)
  const display=describeDevice(score,undefined,{logicalProcessors:4,compression:['ASTC'],workers:true,
    webgl2:true,webgpu:true,simd:false,asset:{operation:'GLB validation',ms:4.5}})
  assert.deepEqual(score,before)
  const text=display.details.join('\n')
  for(const phrase of ['1280 × 720','60 Hz','Logical processors · 4','approximate','WebGL2 available',
    'WebGPU adapter available','ASTC','Worker API available','SIMD unavailable','p95 16.00 ms','p99 16.00 ms',
    '30 samples','GPU pass timestamps','4.50 ms','1 MiB','memory are unknown'])assert.ok(text.includes(phrase),phrase)
  assert.match(describeDevice(gradeDevice(profile,[])).details.join(' '),/Separate GPU timing unavailable/)
})

function fixture(){
  const values=new BigUint64Array(128),ranges=[]
  const base=2n**60n
  for(let i=0;i<32;i++){
    const t=base+BigInt(i)*2000000n
    values.set([t,t+375000n,t+500000n,t+1250000n],i*4)
    ranges.push([i*4,i*4+4])
  }
  return {values,ranges}
}

test('two actual GPU pass pairs per frame, 64-bit nanosecond conversion and thirty-sample floor',()=>{
  const {values,ranges}=fixture()
  assert.deepEqual(decodeDeviceTimes(values,ranges),Array(32).fill(1.125))
  values[0]=0n
  values[5]=values[4]-1n
  assert.equal(decodeDeviceTimes(values,ranges).length,30)
  values[8]=0n
  assert.deepEqual(decodeDeviceTimes(values,ranges),[])
})

test('denied support, failed readback and device loss never recycle a previous value',async t=>{
  const view={status:'ready'}
  attachDeviceClock(view,{features:new Set()}, {})
  assert.equal(deviceClock(view),undefined)
  const stubs={GPUBufferUsage:{QUERY_RESOLVE:512,COPY_SRC:4,COPY_DST:8,MAP_READ:1},GPUMapMode:{READ:1}}
  for(const [name,stub] of Object.entries(stubs))if(!(name in globalThis)){
    globalThis[name]=stub
    t.after(()=>{delete globalThis[name]})
  }
  const {values,ranges}=fixture()
  const pool={querySet:{count:2048},currentQueryIndex:0}
  const backend={trackTimestamp:false,timestampQueryPool:{render:pool}}
  let lose,mode='ready',destroyed=0
  const device={features:new Set(['timestamp-query']),lost:new Promise(done=>{lose=done}),
    createBuffer(){return {
      async mapAsync(){if(mode==='denied')throw Error('denied');if(mode==='lost')lose()},
      getMappedRange(){return values.buffer},destroy(){destroyed++}
    }},
    createCommandEncoder(){return {resolveQuerySet(){},copyBufferToBuffer(){},finish(){}}},
    queue:{submit(){}}
  }
  attachDeviceClock(view,device,backend)
  for(mode of ['ready','denied','lost']){
    const series=deviceClock(view)
    for(const [a,b] of ranges){pool.currentQueryIndex=b;series.record(a)}
    series.stop()
    assert.equal(backend.trackTimestamp,false)
    assert.deepEqual(await series.resolve(),mode==='ready'?Array(32).fill(1.125):[])
  }
  assert.equal(destroyed,6)
  assert.equal(deviceClock(view),undefined)
})
