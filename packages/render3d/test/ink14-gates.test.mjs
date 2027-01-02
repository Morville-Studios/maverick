import assert from 'node:assert/strict'
import test from 'node:test'
import {captureInkFrame,illustrate,inkPasses,inkPresets,inkTiles} from '../dist/ink14/index.js'

test('INK-09 reuse one camera capture across all styles, layer edits and tiles',()=>{
  const calls=[]
  const bank={capture(frame,views,pass){
    calls.push(pass)
    const rgba=Uint8Array.of(0,0,0,255,128,128,128,255)
    return {width:2,height:1,rgba}
  }}
  const frame={camera:{}},views=[{id:'view'}]
  const capture=signal=>captureInkFrame(bank,frame,views,'reusable',{},signal)
  const abort=new AbortController()
  abort.abort()
  assert.throws(()=>capture(abort.signal),{name:'AbortError'})
  assert.deepEqual(calls,[])
  const plates=capture()
  const expected=['beauty','alpha','id','depth','normal','shadow']
  assert.deepEqual(calls,expected)
  const frozen=structuredClone(plates)
  for(const preset of inkPresets){
    const request={settings:{preset},passes:inkPasses}
    const source=illustrate(plates,request)
    const tiles=Array.from(inkTiles(plates,request,1,1))
    assert.equal(tiles.length,2)
    for(const tile of tiles){
      const start=tile.x*4
      assert.deepEqual(tile.layers.final,source.layers.final.subarray(start,start+4))
    }
    source.layers.alpha.fill(0)
    source.layers.depth.fill(0)
  }
  assert.deepEqual(plates,frozen)
  assert.deepEqual(calls,expected)
})
