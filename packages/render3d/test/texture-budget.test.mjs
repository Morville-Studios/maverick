import test from 'node:test'
import assert from 'node:assert/strict'
import {selectTexture3D} from '../dist/compression.js'

test('texture limits account for tiny mips and unsupported decoders before fetching',()=>{
  const base={width:8,height:8,mipmaps:true,format:'rgba8',id:'full'}
  const variants=[{...base,format:'bc3',id:'blocks'},base,{...base,width:3,height:2,id:'small'}]
  const limits={maxTextureSize:8,availableBytes:340}
  assert.deepEqual(selectTexture3D(variants,limits),{variant:base,levels:4,bytes:340})
  assert.equal(selectTexture3D(variants,{...limits,formats:['bc3']}).bytes,112)
  assert.equal(selectTexture3D(variants,{...limits,maxTextureSize:4}).bytes,28)
  assert.equal(selectTexture3D(variants,{...limits,availableBytes:27}),undefined)
  assert.equal(selectTexture3D([{...base,mipmaps:false}],{...limits,requireMipmaps:true}),undefined)
  assert.throws(()=>selectTexture3D(variants,{...limits,availableBytes:NaN}))
})
