import test from 'node:test'
import assert from 'node:assert/strict'
import {TexturePages3D,validateMaterial3D,visibleObjects3D} from '../dist/production.js'
import {textureHandles} from '../dist/material-program.js'

test('G029 16k page traversal with 10 reversals, exact UV fallback, cancellation and stale transfer',async()=>{
  const rgba=new Uint8Array(128*128*4).fill(177)
  const availableBytes=64*1024*1024
  const pages=new TexturePages3D({root:rgba,size:16384,tileSize:128,availableBytes})
  let peak=0,cancelled=0
  for(let i=0;i<1100;i++){
    const tile={level:7,x:Math.floor(i/100)%2?99-i%100:i%100,y:Math.floor(i/100)}
    const controller=new AbortController()
    const arriving=pages.request(tile,async()=>rgba,controller.signal)
    if(!(i%10)){
      controller.abort()
      await assert.rejects(arriving,{name:'AbortError'})
      cancelled++
    }else assert.equal(await arriving,true)
    const {level,texture}=pages.resolve(tile)
    assert.equal(level,i%10?7:0)
    const page=textureHandles.get(texture)
    assert.equal(page.image.data[0],177)
    assert.equal(page.offset.x,level?0:tile.x/128)
    assert.equal(page.repeat.y,level?1:1/128)
    peak=Math.max(peak,pages.residentBytes)
  }
  assert.equal(cancelled,110)
  for(let i=0;i<180;i++)await pages.request({level:7,x:i%128,y:40+Math.floor(i/128)},async()=>rgba)
  assert.ok(peak<=availableBytes)
  assert.equal(pages.residentBytes,availableBytes)
  const tile={level:7,x:0,y:0},fallback=pages.resolve(tile)
  assert.equal(fallback.level,0)
  const late=pages.request(tile,async()=>rgba)
  pages.dispose()
  await assert.rejects(late,{name:'AbortError'})
  assert.equal(pages.residentBytes+pages.pending,0)
  assert.throws(()=>validateMaterial3D({layers:[],texture:fallback.texture}),/disposed/)
  assert.throws(()=>pages.resolve(tile),/unloaded/)
})

test('G030 ten rooms, 1000 objects, 120 cuts and door views',()=>{
  const objects=Array.from({length:1000},(_,id)=>({id,radius:.02,center:[id%10-4.5,Math.floor(id%100/10)-4.5,-10*Math.floor(id/100)]}))
  const panel=(x0,x1,z)=>({vertices:[[x0,-6,z],[x1,-6,z],[x1,6,z],[x0,6,z]]})
  let hidden=0,submitted=0
  for(let i=0;i<120;i++){
    const room=(i*7)%10,z=4-room*10,open=i%3===0
    const view={width:512,height:512,camera:{kind:'orthographic',position:[0,0,z],target:[0,0,z-1],height:10}}
    const blockers=[]
    for(let j=1;j<10;j++){
      const depth=5-j*10
      if(open&&j===room+1)blockers.push(panel(-6,-1,depth),panel(1,6,depth))
      else blockers.push(panel(-6,6,depth))
    }
    const expected=objects.filter(o=>Math.floor(o.id/100)===room||
      open&&Math.floor(o.id/100)===room+1&&Math.abs(o.center[0])<1)
    const actual=visibleObjects3D(view,objects,blockers)
    assert.deepEqual(actual,expected)
    hidden+=visibleObjects3D(view,objects,[]).length-expected.length
    submitted+=actual.filter(o=>!expected.includes(o)).length
  }
  assert.ok(hidden>0&&submitted/hidden<=.2)
  const camera={kind:'perspective',position:[0,0,5],target:[0,0,0],fov:1}
  const target={center:[0,0,-5],radius:.01}
  assert.deepEqual(visibleObjects3D({width:20,height:20,camera},[target],[panel(-1,1,0)]),[])
  assert.deepEqual(visibleObjects3D({width:20,height:20,camera},[target],[panel(-1,0,0)]),[target])
})
