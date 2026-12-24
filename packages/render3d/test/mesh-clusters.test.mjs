import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshClusters3D,WorldStream3D} from '../dist/production.js'
import {patches,patch,shot} from './cluster-probe.js'

function fixture(options={}){
  const acquired=[],released=[]
  const stream=new MeshClusters3D({
    clusters:patches,budgetBytes:504,
    load:async(c,l)=>{
      acquired.push(l.id)
      return {value:patch(l),release(){released.push(l.id)}}
    },...options
  })
  return {stream,acquired,released}
}

test('independent patch resolution, culling, tier pressure, eviction, reversal and cut',async()=>{
  const {stream,acquired,released}=fixture()
  const tiers=()=>stream.current().map(s=>s.level)
  await stream.update(shot(5,4,0))
  assert.deepEqual(tiers(),['full1','full2','base3','base4'])
  assert.equal(stream.stats.bytes,504)
  assert.equal(stream.current()[2].errorPixels,1.28)
  await stream.update(shot(5,4,0))
  assert.equal(acquired.length,4)
  await stream.update(shot(6,3))
  assert.deepEqual(tiers(),['full2','full3','full4'])
  assert.deepEqual(released,['full1','base3','base4'])
  await stream.update(shot(5))
  assert.deepEqual(tiers(),['base1','base2','base3','base4'])
  await stream.update(shot(120))
  assert.deepEqual(tiers(),['base59','base60','base61'])
  await assert.rejects(stream.update(shot(10,20)),/exceeds/)
  assert.deepEqual(tiers(),['base59','base60','base61'])
  await stream.update(shot(-20))
  assert.deepEqual(tiers(),[])
  assert.ok(stream.stats.peakReservedBytes<=1008)
  stream.dispose()
  assert.deepEqual(acquired.sort(),released.sort())
})

test('perspective depth and maximum error across views drive detail',async()=>{
  const {stream}=fixture({clusters:[patches[0]]})
  const view=z=>({camera:{kind:'perspective',position:[0,0,z],target:[0,0,0],fov:1},width:256,height:256})
  const evaluate=async(...views)=>(await stream.update({views,maxErrorPixels:1})).selection[0].level
  assert.equal(await evaluate(view(50)),'base0')
  assert.equal(await evaluate(view(50),view(3)),'full0')
  assert.equal(await evaluate(view(3),view(50)),'full0')
  stream.dispose()
})

test('missing refinement requests the same boundary at lower detail, missing base retains last good region',async()=>{
  const {stream}=fixture({load:async(c,l)=>{
    if(l.id==='full2'||c.id==='60')throw Error('missing '+l.id)
    return {value:patch(l),release(){}}
  }})
  const {selection,unavailable}=await stream.update(shot(4,3))
  assert.deepEqual(unavailable,['full2'])
  assert.deepEqual(selection.map(s=>s.level),['full1','base2','full3'])
  await assert.rejects(stream.update(shot(120)),/missing base60/)
  assert.deepEqual(stream.current(),selection)
  stream.dispose()
})

test('invalid topology or understated allocation does not replace a valid surface',async()=>{
  for(const defect of ['bounds','index','boundary','allocation']){
    let releases=0
    const {stream}=fixture({clusters:[patches[0]],load:async(c,l)=>{
      const value=patch(l)
      if(!l.error){
        if(defect==='bounds')value.positions[0]=-10
        if(defect==='index')value.indices[1]=20
        if(defect==='boundary')value.positions[0]=-.8
        if(defect==='allocation'){
          const storage=new Float32Array(500)
          storage.set(value.positions)
          value.positions=storage.subarray(0,value.positions.length)
        }
      }
      return {value,release(){releases++}}
    }})
    await stream.update(shot(0))
    await assert.rejects(stream.update(shot(0,3)),RangeError)
    assert.equal(stream.current()[0].level,'base0')
    assert.equal(releases,1)
    stream.dispose()
    assert.equal(releases,2)
  }
})

test('a cancelled decoder cannot exhaust the next two reservations',async()=>{
  let resume
  const chunks=['a','b','c'].map(id=>({id,bytes:10,min:[0,0,0],max:[0,0,0]}))
  const stream=new WorldStream3D({chunks,budgetBytes:10,load:async({id})=>{
    if(id==='b')await new Promise(r=>{resume=r})
    return {value:id,release(){}}
  }})
  await stream.select(['a'])
  const old=assert.rejects(stream.select(['b']),{name:'AbortError'})
  const next=stream.select(['c'])
  await old
  assert.equal(stream.stats.queued,1)
  assert.equal(stream.current().get('a'),'a')
  resume()
  await next
  assert.equal(stream.current().get('c'),'c')
  assert.equal(stream.peakReservedBytes,20)
  await assert.rejects(stream.select(['a','a']),/Duplicate/)
  await assert.rejects(stream.select(['d']),/Unknown/)
  stream.dispose()
})
