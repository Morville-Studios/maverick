import test from 'node:test'
import assert from 'node:assert/strict'
import {WorldStream3D} from '../dist/world-stream.js'

const region=(n,end=n)=>({min:[n,0,0],max:[end+.9,1,1]})
const chunks=[0,1,2,3].map(n=>({...region(n),bytes:100,id:String(n)}))
const next=()=>new Promise(resolve=>setImmediate(resolve))

test('prefetch is budgeted and reuse, eviction and disposal each consume one lease',async()=>{
  const acquired=[],released=[]
  const stream=new WorldStream3D({chunks,budgetBytes:200,load:async({id})=>{
    acquired.push(id)
    return {value:id,release:()=>released.push(id)}
  }})
  assert.deepEqual([...(await stream.update(region(0),region(0,3))).keys()],['0'])
  assert.deepEqual(acquired,['0','1'])
  assert.equal(stream.stats.bytes,200)
  await stream.update(region(1),region(2))
  assert.deepEqual(acquired,['0','1','2'])
  assert.deepEqual(released,['0'])
  await assert.rejects(stream.update(region(0,3)),/budget/)
  assert.deepEqual([...stream.current()], [['1','1']])
  stream.dispose();stream.dispose()
  assert.deepEqual(released,['0','1','2'])
  await assert.rejects(stream.update(region(0)),/disposed/)
})

test('failed load leaves old region playable and retry borrows fresh leases',async()=>{
  let fails=true
  const released=[]
  const stream=new WorldStream3D({chunks,budgetBytes:300,concurrency:1,load:async({id})=>{
    if(id==='2'&&fails)throw Error('decode failed')
    return {value:id,release:()=>released.push(id)}
  }})
  await stream.update(region(0))
  await assert.rejects(stream.update(region(1,2)),/decode failed/)
  assert.deepEqual([...stream.current().keys()],['0'])
  assert.deepEqual(released,['1'])
  fails=false
  await stream.update(region(1,2))
  assert.deepEqual([...stream.current().keys()],['1','2'])
  assert.deepEqual(released,['1','0'])
  stream.dispose()
})

test('cancellation releases late assets even when the loader ignores abort',async()=>{
  let finish
  const released=[]
  const stream=new WorldStream3D({chunks,budgetBytes:300,concurrency:1,load:async({id})=>{
    if(id==='0')await new Promise(resolve=>{finish=resolve})
    return {value:id,release:()=>released.push(id)}
  }})
  const first=stream.update(region(0))
  const second=stream.update(region(1))
  await assert.rejects(first,{name:'AbortError'})
  assert.equal(stream.stats.loading,1)
  assert.equal(stream.stats.queued,1)
  finish()
  await second
  assert.deepEqual(released,['0'])
  assert.deepEqual([...stream.current().keys()],['1'])
  const signal=new AbortController()
  const third=stream.update(region(0),region(0),signal.signal)
  signal.abort()
  await assert.rejects(third,{name:'AbortError'})
  finish()
  await next()
  assert.deepEqual(released,['0','0'])
  assert.equal(stream.stats.loading,0)
  stream.dispose()
})

test('a newer over-budget request supersedes pending work without evicting the active region',async()=>{
  const released=[]
  let finish
  const stream=new WorldStream3D({chunks,budgetBytes:100,load:async({id})=>{
    if(id==='1')await new Promise(resolve=>{finish=resolve})
    return {value:id,release:()=>released.push(id)}
  }})
  await stream.update(region(0))
  const stale=assert.rejects(stream.update(region(1)),{name:'AbortError'})
  await assert.rejects(stream.update(region(1,2)),/budget/)
  finish()
  await stale
  await next()
  assert.deepEqual([...stream.current().keys()],['0'])
  assert.deepEqual(released,['1'])
  stream.dispose()
})
