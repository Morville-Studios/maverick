import test from 'node:test'
import assert from 'node:assert/strict'
import {Texture} from 'three'
import {resolvePortrait3D,validatePortrait3D} from '../dist/portrait.js'

const surface=fields=>({version:1,materials:{skin:{role:'skin',...fields}}})
test('portrait v1 resolves borrowed maps by exact ID without editing the document',()=>{
  const detail=new Texture(),mask=new Texture(),normal=new Texture()
  const input=surface({detail:'d',layers:[{color:0x987654,mask:'m',normal:'n'}]})
  const text=JSON.stringify(input)
  const bound=resolvePortrait3D(JSON.parse(text),{d:detail,m:mask,n:normal},['skin'])
  assert.equal(bound.materials.skin.detail,detail)
  assert.equal(bound.materials.skin.layers[0].normal,normal)
  assert.equal(bound.materials.skin.layers[0].mask,mask)
  assert.equal(JSON.stringify(input),text)
  assert.throws(()=>resolvePortrait3D(input,{d:detail,m:mask}),/texture/)
  assert.throws(()=>resolvePortrait3D(surface({detail:'constructor'}),{}),/texture/)
  assert.throws(()=>validatePortrait3D(bound,['shirt']),/surface/)
})
test('reject invalid inputs before changing a working actor',()=>{
  const tex=new Texture()
  for(const bad of [
    {version:2,materials:{}},{version:1,materials:{},quality:'unknown'},
    surface({unrecognized:true}),surface({gloss:1.1}),surface({role:'cosmetic'}),
    surface({expression:NaN}),surface({layers:[{strength:-1}]}),
    surface({detail:{isTexture:true}}),surface({layers:Array(5).fill({})}),
    surface({detail:tex,layers:Array(4).fill({mask:tex,normal:tex})})
  ])assert.throws(()=>validatePortrait3D(bad))
  tex.colorSpace='srgb'
  assert.throws(()=>validatePortrait3D(surface({poreNormal:tex})),/poreNormal/)
  tex.colorSpace=''
  tex.channel=1
  assert.throws(()=>validatePortrait3D(surface({detail:tex})),/detail/)
})
test('legacy hair keeps authored material when direction or coverage is absent',()=>{
  const hair={role:'hair',flow:new Texture()}
  assert.deepEqual(validatePortrait3D(surface(hair)),['skin: missing hair coverage or flow'])
  assert.deepEqual(validatePortrait3D(surface({...hair,coverage:new Texture()})),[])
})
