import test from 'node:test'
import assert from 'node:assert/strict'
import {validateScreen} from '../dist/scene.js'
import {ScreenMaskStack} from '../dist/screen-masks.js'

const rect={x:0,y:0,width:10,height:8}
const validate=masks=>validateScreen({...rect,items:[{...rect,masks}]},256)
test('nested screen masks validate before any GPU submission',()=>{
  validate(undefined)
  validate([])
  validate(Array(8).fill({...rect,shape:'ellipse',inverted:true}))
  for(const masks of [Array(9).fill(rect),null,[null],[{...rect,width:0}],[{...rect,x:Infinity}],
    [{...rect,inverted:1}],[{...rect,shape:'unknown'}],[{...rect,image:{displayWidth:0,displayHeight:0}}],
    [{...rect,image:{width:257,height:10}}]])assert.throws(()=>validate(masks),/mask/)
})

test('a retained mask stack releases image references and updates parent and inverted child together',()=>{
  const stack=new ScreenMaskStack(),image={},texture={}
  stack.set([{...rect,radius:2},{...rect,image,inverted:true,shape:'ellipse'}],mask=>{
    assert.equal(mask.image,image)
    return texture
  })
  const {maskCount,maskImages,maskModes}=stack.uniforms
  assert.equal(maskCount.value,2)
  assert.equal(maskImages.value[1],texture)
  assert.deepEqual([...maskModes.value.slice(0,8)],[0,0,0,2,1,1,1,0])
  stack.set([rect],()=>assert.fail('solid clip requested a texture'))
  assert.equal(maskCount.value,1)
  assert.ok(maskImages.value.every(t=>t===null))
})
