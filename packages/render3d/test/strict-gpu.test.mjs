import assert from 'node:assert/strict'
import test from 'node:test'
import {BrushAssets} from '../dist/brush-assets.js'
import {Encoder2D} from '../dist/native2d.js'
import {atlasItems} from '../dist/glyph-atlas.js'
import {rampPixels,rgba} from '../dist/strict-paint.js'

const chars=['A','あ','한','汉','漢','e\u0301']
const atlas={
  image:{width:128,height:16},size:16,ascent:12,descent:4,
  glyphs:{...Object.fromEntries(chars.map((c,i)=>[c,{advance:16,crop:[i*16,0,16,16]}])),
    ' ':{advance:8},'AV':{advance:22,crop:[96,0,22,16]}}
}
const options={strictGPU:true,glyphs:()=>atlas}
function brush(settings=options){
  const assets=new BrushAssets(()=>assert.fail('Unexpected raster surface'),settings)
  const draw=new Encoder2D(assets,()=>draw.release())
  draw.width=draw.height=512
  draw.font='bold 32px UI'
  draw.fillStyle='rgba(100%,0%,0%,0.5)'
  return draw
}

test('strict text consumes measured graphemes and pre-shaped runs without creating a canvas',()=>{
  const draw=brush(),text=chars.join('')
  draw.textAlign='center'
  draw.textBaseline='middle'
  const m=draw.measureText(text)
  assert.equal(m.width,192)
  assert.equal(m.actualBoundingBoxLeft,96)
  assert.equal(m.actualBoundingBoxAscent,16)
  assert.equal(draw.measureText('AV').width,44)
  draw.beginPath();draw.arc(128,80,112,0,Math.PI*2);draw.clip()
  draw.fillText(text,128,80)
  assert.equal(draw.items.length,6)
  for(const [i,item] of draw.items.entries()){
    assert.equal(item.image,atlas.image)
    assert.equal(item.crop[0],16*i)
    assert.equal(item.x,32+32*i)
    assert.equal(item.y,64)
    assert.equal(item.masks[0].shape,'ellipse')
    assert.equal(item.opacity,128/255)
    assert.equal(item.color,0xff0000)
  }
  draw.fillText('A A',128,80,40)
  assert.equal(draw.items.at(-1).x,132)
  assert.equal(draw.items.at(-1).width,16)
})

test('missing font, missing artwork and invalid metrics reject before enqueuing partial text',()=>{
  assert.throws(()=>brush({strictGPU:true}).measureText('A'),/atlas/)
  const draw=brush({...options,glyphs:(_,stroke)=>stroke?undefined:atlas})
  assert.throws(()=>draw.strokeText('A',0,0),/atlas/)
  assert.throws(()=>draw.fillText('AX',0,0),/Missing atlas glyph/)
  assert.equal(draw.items.length,0)
  const broken=brush({glyphs:()=>({...atlas,glyphs:{A:{advance:10,crop:[120,0,10,16]}}})})
  assert.throws(()=>broken.fillText('A',0,0),/crop/)
  draw.direction='rtl'
  assert.throws(()=>draw.fillText('AA',0,0),/shaped/)
  draw.fillText('AV',100,40)
  assert.equal(draw.items[0].x,56)
})

test('world and HUD text use identical atlas metrics and layout with bounded clips',()=>{
  const item={text:'漢汉',x:4,y:20,width:24,height:40,clip:[8,0,12,100],textStyle:{lineHeight:20}}
  const entries=atlasItems(options,[item])
  assert.equal(entries.length,2)
  assert.deepEqual(entries.map(v=>v.y),[22,42])
  assert.deepEqual(entries[0].clip,[8,20,12,40])
  assert.equal(entries[0].text,undefined)
  assert.equal(entries[0].image,atlas.image)
  assert.throws(()=>atlasItems({},[item]),/atlas/)
})

test('strict colors and one-row ramps do not need a DOM, readback or a raster context',()=>{
  for(const color of ['#f00','#ff0000','red','hsl(0,100%,50%)','rgb(255 0 0)'])
    assert.equal(rgba(color),0xff0000ff)
  assert.equal(rgba('#abcd'),0xaabbccdd)
  assert.equal(rgba('rgb(0 255 0 / 50%)'),0x00ff0080)
  assert.equal(rgba('transparent'),0)
  assert.throws(()=>rgba('currentColor'),/Unsupported/)
  const gradient=brush().createRadialGradient(0,0,2,0,0,6)
  gradient.addColorStop(1,'#0000ff')
  gradient.addColorStop(0,'#ff000000')
  const pixels=rampPixels(gradient)
  assert.deepEqual([...pixels.slice(0,4)],[255,0,0,0])
  assert.deepEqual([...pixels.slice(2048,2052)],[127,0,128,128])
  assert.deepEqual([...pixels.slice(-4)],[0,0,255,255])
})
