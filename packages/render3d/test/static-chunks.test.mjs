import {test} from 'node:test'
import assert from 'node:assert/strict'
import {StaticChunks3D,occludedBounds3D} from '../dist/static-chunks.js'
import {canSeeCharacter3D} from '../dist/character.js'

const camera={kind:'perspective',position:[0,0,0],target:[0,0,-8],fov:1}
const target={min:[-1,-1,-9],max:[1,1,-8]}
const wall={solidOpaque:true,min:[-2,-2,-4],max:[2,2,-3]}
test('open ground, glass, thin walls, moving doors and auxiliary passes stay drawable',()=>{
  const behind=(blockers,pass)=>occludedBounds3D(camera,target,blockers,pass)
  assert.equal(behind([]),false)
  assert.equal(behind([wall]),true)
  for(const override of [{moving:true},{solidOpaque:false},{max:[2,2,-3.99]},{min:[-.1,-2,-4]}])
    assert.equal(behind([{...wall,...override}]),false)
  for(const pass of ['shadow','reflection','xr'])assert.equal(behind([wall],pass),false)
  assert.equal(occludedBounds3D({...camera,near:3.5},target,[wall]),false)
  assert.equal(occludedBounds3D({...camera,kind:'orthographic'},target,[wall]),false)
  assert.equal(behind([wall]),true)
  assert.equal(behind([{...wall,min:[3,-2,-4],max:[7,2,-3]}]),false)
})

test('dense rooms and fast turns never reject an exposed sample',()=>{
  const walls=Array.from({length:12},(_,i)=>({...wall,min:[i*5-2,-2,-4],max:[i*5+2,2,-3]}))
  let rejected=0,visible=0
  for(let i=0;i<100;i++){
    const x=(i*17)%43
    const current={...camera,position:[x,0,0]}
    if(!occludedBounds3D(current,target,walls)){visible++;continue}
    rejected++
    for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-9,-8]){
      assert.equal(canSeeCharacter3D({x,y:0,z:0,heading:0},{x:a,y:b,z:c},100,2*Math.PI,walls),false)
    }
  }
  assert.ok(visible&&rejected)
})

test('chunk schedule covers future crossings, teleports, vertical separation and oversized fallback',()=>{
  const entries=[wall,target,{min:[-2,10,-4],max:[2,11,-3]},{min:[-1e6,-1e6,-1e6],max:[1e6,1e6,1e6]}]
  const chunks=new StaticChunks3D([...entries,wall],2)
  assert.equal(chunks.stats.oversized,1)
  const {visible,prefetch}=chunks.schedule(wall,target)
  assert.deepEqual(visible,[wall,entries[3]])
  assert.deepEqual(prefetch,[target])
  assert.deepEqual(chunks.query(entries[3]),entries)
  assert.deepEqual(chunks.query({min:[-4,-4,-10],max:[4,12,1]}),entries)
  assert.throws(()=>chunks.query({min:[NaN,0,0],max:[0,1,2]}))
  assert.throws(()=>new StaticChunks3D(entries,0))
})
