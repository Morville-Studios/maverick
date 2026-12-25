import test from 'node:test'
import assert from 'node:assert/strict'
import {createCompute3D,headsetQuality3D} from '../dist/production.js'

test('headset Auto keeps full resolution through sustained overload and recovery',()=>{
  const profile=headsetQuality3D(72)
  for(const interval of [30,30,10,10]){
    for(let frame=0;frame<300;frame++){
      profile.observe(interval)
      assert.equal(profile.settings.scale,1)
    }
    if(interval===30)assert.equal(profile.settings.level,'performance')
  }
  assert.equal(profile.settings.level,'quality')
})

test('compute fallback snapshots storage and enforces limits, dependencies and disposal',async()=>{
  const device=await createCompute3D({backend:'cpu',maxBytes:16})
  const data=new Int32Array([1,2])
  const pass={id:'a',bindings:['data'],shader:'',groups:1,cpu:({data})=>{data[0]++}}
  const plan={passes:[pass],storage:{data},read:['data']}
  assert.deepEqual((await device.run(plan)).output.data,new Int32Array([2,2]))
  assert.equal(data[0],1)
  await assert.rejects(device.run({...plan,storage:{data:new Int32Array(3)}}),/budget/)
  for(const patch of [{after:['a']},{after:['absent']},{groups:65536},{bindings:['absent']},{cpu:undefined}]){
    await assert.rejects(device.run({...plan,passes:[{...pass,...patch}]}))
  }
  device.dispose()
  await assert.rejects(device.run(plan),/disposed/)
})
