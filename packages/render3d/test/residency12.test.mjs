import test from 'node:test'
import assert from 'node:assert/strict'
import {WorldStream3D,TexturePages3D} from '../dist/production.js'
import {textureHandles} from '../dist/material-program.js'

test('RENDER12-03 shared page retention, far fallback and ten returns to the near mip',async()=>{
  const bytes=4*4*4
  const pages=new TexturePages3D({size:16,tileSize:4,availableBytes:bytes*2,root:new Uint8Array(bytes)})
  const near={level:2,x:2,y:1},other={...near,x:3}
  try{
    for(let i=1;i<=10;i++){
      const load=async()=>new Uint8Array(bytes).fill(i)
      assert(await pages.request(near,load))
      const a=pages.retain(near),b=pages.retain(near)
      assert.equal(a.level,near.level)
      assert.equal(a.texture,b.texture)
      assert.equal(textureHandles.get(b.texture).image.data[0],i)
      a.release()
      a.release()
      assert.equal(await pages.request(other,load),false)
      assert.deepEqual(pages.trim(bytes),{bytes:bytes*2,unmetBytes:bytes})
      assert.equal(pages.resolve(near).texture,b.texture)
      b.release()
      assert.deepEqual(pages.trim(bytes),{bytes,unmetBytes:0})
      assert.equal(textureHandles.has(b.texture),false)
      assert.equal(pages.resolve(near).level,0)
      assert.equal(pages.trim(0).unmetBytes,bytes)
    }
    const pending=pages.request(near,async()=>new Uint8Array(bytes))
    pages.trim(bytes)
    await assert.rejects(pending,{name:'AbortError'})
    assert.equal(pages.pending,0)
    assert.equal(pages.resolve(near).level,0)
  }finally{pages.dispose()}
  assert.equal(pages.residentBytes,0)
})

const region=(i,j=i)=>({min:[i,0,0],max:[j+.8,1,1]})
const chunks=Array.from({length:60},(_,i)=>({id:String(i),bytes:10,...region(i)}))
function stream(){
  const held=new Set(),stats={loads:0,releases:0,aborted:0}
  const world=new WorldStream3D({chunks,budgetBytes:90,load:async({id},signal)=>{
    stats.loads++
    await Promise.resolve()
    if(signal.aborted){stats.aborted++;signal.throwIfAborted()}
    assert(!held.has(id))
    held.add(id)
    return {value:{id,state:42},release(){stats.releases++;assert(held.delete(id))}}
  }})
  return {world,stats,held}
}
test('LIFE12-02 pressure keeps visible state, releases speculation, reports unavoidable residency',async()=>{
  const {world,held}=stream()
  try{
    for(let i=0;i<3;i++){
      await world.update(region(0),region(1,8))
      const object=world.current().get('0')
      assert.equal(world.stats.resident,9)
      assert.deepEqual(world.trim(10),{bytes:10,unmetBytes:0})
      assert.deepEqual(world.trim(0),{bytes:10,unmetBytes:10})
      assert.equal(world.current().get('0'),object)
      assert.equal(object.state,42)
      const inflight=world.update(region(30))
      world.trim(10)
      await assert.rejects(inflight,{name:'AbortError'})
      assert.deepEqual(world.trim(10),{bytes:10,unmetBytes:0})
      assert.equal(world.current().get('0'),object)
    }
  }finally{world.dispose()}
  assert.equal(held.size,0)
})
test('WORLD12-02 count demand misses after background preparation and cancel a wrong prediction',async()=>{
  async function travel(predict){
    const {world,stats,held}=stream()
    let misses=0
    try{
      for(let cycle=0;cycle<10;cycle++){
        for(const i of [0,1,2,3,4,3,2,1,51,0]){
          if(!held.has(String(i)))misses++
          await world.update(region(i),region(predict?i+1:i))
          assert.deepEqual([...world.current().keys()],[String(i)])
          assert(world.stats.resident<=9)
        }
        const stale=world.update(region(2),region(3))
        const route=world.update(region(56))
        await assert.rejects(stale,{name:'AbortError'})
        assert.deepEqual([...(await route).keys()],['56'])
      }
    }finally{world.dispose()}
    assert(stats.aborted>=10)
    assert.equal(held.size,0)
    assert.equal(stats.loads,stats.releases+stats.aborted)
    return misses
  }
  assert.deepEqual([await travel(false),await travel(true)],[100,60])
})
