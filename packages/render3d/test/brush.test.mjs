import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferAttribute,BufferGeometry} from 'three'
import {Encoder2D} from '../dist/native2d.js'
import {BrushAssets} from '../dist/brush-assets.js'
import {writeBrush} from '../dist/brush-shader.js'
import {validateScreen} from '../dist/scene.js'
import {ScreenShadowFields} from '../dist/screen-shadows.js'
import {captureSnapshot,createShaderImage,createScreenImage,disposeSnapshots,shaderTexture} from '../dist/shader-image.js'
import {snapshotSize} from '../dist/screen-snapshot.js'
import {ScreenPasses,surfaces} from '../dist/passes.js'
import {shaderInputs} from '../dist/shader-inputs.js'

const sprite={width:16,height:32}
test('a fully clipped first sprite and a clipped reused batch draw no stale geometry',()=>{
  const draws=[]
  const passes=new ScreenPasses({
    info:{autoReset:false},clearDepth(){},setRenderTarget(){},getRenderTarget(){return null},
    render(scene){draws.push(scene.children.filter(mesh=>mesh.visible).map(mesh=>mesh.geometry.drawRange.count))}
  })
  const draw=clip=>passes.overlay([{width:64,height:64,items:[{x:0,y:0,width:8,height:8,clip}]}])
  try{
    draw([32,32,8,8])
    draw([0,0,8,8])
    draw([4,4,0,0])
    draw([2,2,4,4])
    assert.deepEqual(draws,[[],[6],[],[6]])
  }finally{passes.dispose()}
})

test('shader inputs reuse only validated rows and release references on shrink, failure and disposal',()=>{
  const inputs=shaderInputs({capabilities:{maxTextureSize:128,maxTextures:4}}, {},'sheet',assert.fail)
  const entry=(source,uniforms)=>({source,uniforms})
  const first=entry(sprite,{offset:[0,1],light:1})
  const extra=entry({width:64,height:64},{light:2,offset:[2,3]})
  const rows=inputs.prepare([first,extra])
  const row=rows[0],texture=rows[1].sheet
  let released=0
  texture.addEventListener('dispose',()=>released++)
  const next=Object.assign(Object.create({unused:true}),{light:0,offset:new Float32Array([4,5])})
  assert.equal(inputs.prepare([entry(sprite,next)])[0],row)
  assert.equal(rows.length,1)
  assert.equal(released,1)
  assert.equal(row.offset,next.offset)
  assert.equal(row.light,0)
  const hidden=Object.defineProperty({offset:[0,1],other:2},'light',{value:1})
  assert.throws(()=>inputs.prepare([entry(sprite,hidden)]),/names/)
  assert.throws(()=>inputs.prepare([first,entry(sprite,{light:1,offset:Array(2)})]),/uniform/)
  assert.equal(rows.length,0)
  assert.deepEqual(inputs.prepare([extra,first]).map(x=>x.light),[2,1])
  inputs.dispose()
  assert.equal(rows.length,0)
})

function brush(){
  const draw=new Encoder2D({
    color(css){return css==='#f00'?0xff0000ff:0xffffffff},
    ramp(){return {width:1024,height:1}}
  },()=>draw.release())
  draw.width=draw.height=128
  draw.dpr=2
  return draw
}
const check=draw=>validateScreen({width:128,height:128,items:draw.items},1024)

test('procedural triangles use finite draw ranges and typed matrix and vector values',()=>{
  const owners=new Set()
  const values={placement:new Float32Array([1,0,0,0,1,0,0,0,1]),lens:[1,2,3,4]}
  const renderer={
    capabilities:{maxTextureSize:2048,maxSamples:4},
    getContext:()=>({isContextLost:()=>false}),
    getRenderTarget:()=>null,setRenderTarget(){},getClearColor(){},getClearAlpha(){return 1},
    setClearColor(){},clear(){},
    render({children:[mesh]}){
      assert.equal(mesh.geometry.drawRange.count,6)
      assert.equal(mesh.frustumCulled,false)
      assert.equal(mesh.material.uniforms.placement.value,values.placement)
      assert.deepEqual(mesh.material.uniforms.lens.value,[1,2,3,4])
      assert.equal(mesh.material.vertexShader,'void main(){}')
    }
  }
  const options={vertex:'#version 300 es\nvoid main(){}',fragment:'',count:6,width:128,height:64}
  assert.throws(()=>createShaderImage(renderer,{...options,count:5},owners),RangeError)
  assert.throws(()=>createShaderImage(renderer,{...options,mipmaps:true,nearest:true},owners),RangeError)
  const source=createShaderImage(renderer,options,owners)
  assert.throws(()=>source.render(sprite,{bad:[0,NaN]}),RangeError)
  assert.throws(()=>source.render(sprite,{sheet:2}),/Reserved/)
  const image=source.render(sprite,values)
  assert.equal(shaderTexture(image,renderer).isRenderTargetTexture,true)
  assert.equal(shaderTexture(image,renderer).generateMipmaps,false)
  const alternate=createShaderImage(renderer,{...options,mipmaps:true},owners)
  const second=alternate.render(image,values)
  assert.equal(shaderTexture(second,renderer).generateMipmaps,true)
  assert.throws(()=>alternate.render(second,values),/own target/)
  alternate.dispose()
  assert.ok(shaderTexture(image,renderer))
  source.dispose()
  assert.equal(owners.size,0)
  assert.throws(()=>shaderTexture(image,renderer),/disposed/)
})

test('depth groups reuse immutable uploads and bind independent auxiliary samplers across passes',()=>{
  const owners=new Set(),frames=[]
  let clears=0
  const renderer={
    capabilities:{maxTextureSize:2048,maxSamples:4,maxTextures:3},
    getContext:()=>({isContextLost:()=>false}),getRenderTarget:()=>null,
    setRenderTarget(){},getClearColor(){},getClearAlpha(){return 1},setClearColor(){},
    clear(){clears++},
    render({children}){
      frames.push(children.map(mesh=>{
        mesh.onBeforeRender()
        const {sheet,mask,light}=mesh.material.uniforms
        return {source:sheet.value,mask:mask.value,light:light.value,order:mesh.renderOrder}
      }))
    }
  }
  const options={vertex:'',fragment:'',count:3,width:64,height:64,samples:4,composite:true}
  const a=createShaderImage(renderer,options,owners),b=createShaderImage(renderer,options,owners)
  const second={width:4,height:8}
  const entries=[{source:sprite,uniforms:{mask:second,light:1}},{source:second,uniforms:{mask:sprite,light:2}}]
  const output=a.renderGroup(entries)
  const [one,two]=frames[0]
  assert.equal(one.source,two.mask)
  assert.equal(one.mask,two.source)
  assert.deepEqual(frames[0].map(t=>[t.light,t.order]),[[1,0],[2,1]])
  assert.equal(clears,1)
  assert.ok(shaderTexture(output,renderer).userData.screenLayer)
  b.render(sprite,{light:3,mask:output})
  assert.equal(frames[1][0].source,one.source)
  assert.equal(frames[1][0].mask,shaderTexture(output,renderer))
  const version=one.source.version
  b.invalidate(sprite)
  assert.equal(one.source.version,version+1)
  let releases=0
  one.source.addEventListener('dispose',()=>releases++)
  a.dispose()
  assert.equal(releases,0)
  assert.throws(()=>a.invalidate(sprite),/unavailable/)
  assert.throws(()=>b.renderGroup([{source:second,uniforms:{mask:second,light:1}},
    {source:sprite,uniforms:{mask:second}}]),/names/)
  assert.equal(releases,0)
  b.render(sprite,{mask:second,light:4})
  assert.equal(frames.at(-1)[0].source,one.source)
  b.dispose()
  assert.equal(releases,1)
  assert.equal(owners.size,0)
  const c=createShaderImage(renderer,options,owners)
  assert.throws(()=>c.renderGroup([]),RangeError)
  assert.throws(()=>c.renderGroup([entries[0],{source:second,uniforms:{}}]),/names/)
  assert.throws(()=>c.render(sprite,{mask:second,other:second,third:sprite}),/textures/)
  assert.throws(()=>c.render(sprite,{mask:output}),/disposed/)
  c.dispose()
})

test('composited images own one independent layer and reject direct and masked feedback',()=>{
  const owners=new Set(),events=[]
  const renderer={capabilities:{maxTextureSize:512},getContext:()=>({isContextLost:()=>false})}
  const passes={layer(pass,target){events.push([target.width,target.height,pass.width,pass.height])},
    dispose(){events.push('release')}}
  assert.throws(()=>createScreenImage(renderer,513,100,passes,owners),RangeError)
  const layer=createScreenImage(renderer,400,200,passes,owners)
  const pass={width:200,height:100,items:[]}
  const image=layer.render(pass)
  assert.equal(layer.render(pass),image)
  assert.ok(shaderTexture(image,renderer).userData.screenLayer)
  for(const item of [{image},{masks:[{image}]}])
    assert.throws(()=>layer.render({...pass,items:[item]}),/own target/)
  layer.dispose()
  layer.dispose()
  assert.equal(owners.size,0)
  assert.deepEqual(events,[[400,200,200,100],[400,200,200,100],'release'])
  assert.throws(()=>layer.render(pass),/unavailable/)
  assert.throws(()=>shaderTexture(image,renderer),/disposed/)
})

test('transparent command layers isolate state, clipping, nested controls and exceptions',()=>{
  const owners=new Set(),view={},records=[]
  let lost=false
  const renderer={capabilities:{maxTextureSize:512},getContext:()=>({isContextLost:()=>lost})}
  surfaces.set(view,renderer)
  const passes={layer({width,height,items}){
    records.push({width,height,items:structuredClone(items)})
  },dispose(){}}
  const panel=createScreenImage(renderer,400,200,passes,owners)
  const icon=createScreenImage(renderer,32,32,passes,owners)
  const draw=new Encoder2D({color(){return 0xffffffff}},()=>assert.fail(),()=>assert.fail(),view)
  draw.width=draw.height=512
  draw.translate(5,8)
  draw.globalAlpha=.5
  draw.fillRect(0,0,10,10)
  const original=structuredClone(draw.items)
  const image=draw.paintLayer(panel,p=>{
    assert.equal(p.dpr,2)
    assert.equal(p.globalAlpha,1)
    assert.throws(()=>p.paintLayer(panel,()=>{}),/recursively/)
    assert.throws(()=>draw.paintLayer(icon,()=>{}),/supplied brush/)
    const symbol=p.paintLayer(icon,s=>{
      s.fillRect(0,0,32,32);s.clear()
      s.beginPath();s.arc(16,16,15,0,2*Math.PI);s.clip()
      s.fillRect(0,0,32,32)
    })
    p.drawImage(symbol,3,4)
    p.save();p.translate(17,20);p.globalAlpha=.1
  },200,100)
  assert.deepEqual(draw.items,original)
  assert.equal(records[0].items.length,1)
  assert.equal(records[0].items[0].masks[0].shape,'ellipse')
  assert.equal(records[1].width,200)
  assert.equal(records[1].items[0].masks,undefined)
  assert.equal(records[1].items[0].image.width,32)
  assert.throws(()=>draw.paintLayer(panel,p=>p.snapshot()),/visible surface/)
  assert.throws(()=>draw.paintLayer(panel,p=>p.drawImage(image,0,0)),/own target/)
  assert.throws(()=>draw.paintLayer(panel,p=>{p.save();p.translate(5,5);throw Error('abort')}),/abort/)
  assert.equal(draw.paintLayer(panel,p=>p.fillRect(0,0,12,12)),image)
  assert.equal(records[2].width,400)
  assert.equal(records[2].items[0].transform,undefined)
  assert.equal(records[2].items[0].opacity,1)
  assert.throws(()=>draw.paintLayer(panel,()=>{},0),RangeError)
  lost=true
  assert.throws(()=>draw.paintLayer(panel,()=>assert.fail()),/unavailable/)
  lost=false
  assert.throws(()=>brush().paintLayer(icon,()=>assert.fail()),/Foreign/)
  panel.dispose();icon.dispose()
  assert.equal(owners.size,0)
  assert.throws(()=>draw.paintLayer(panel,()=>assert.fail()),/unavailable/)
})

test('snapshot lifetime, GPU pass count and failure cleanup',()=>{
  const events=[]
  let lost=false,interrupted=false
  const renderer={
    autoClear:true,capabilities:{maxTextureSize:8192},
    getContext:()=>({drawingBufferWidth:768,drawingBufferHeight:512,isContextLost:()=>lost}),
    state:{activeTexture(){}},
    getRenderTarget:()=>null,
    setRenderTarget(target){
      events.push(target?'target':'restore')
      target?.addEventListener('dispose',()=>events.push('release'))
    },
    copyFramebufferToTexture(source){
      events.push('copy')
      source.addEventListener('dispose',()=>events.push('source'))
    },
    render(){
      events.push('draw')
      if(interrupted)throw Error('interrupted')
    }
  }
  const image=captureSnapshot(renderer,{width:256,height:170,blur:1.2,grayscale:true,mipmaps:true})
  assert.equal(image.width,256)
  assert.equal(image.height,170)
  assert.equal(image.valid,true)
  assert.equal(renderer.autoClear,true)
  assert.deepEqual(events,['copy','target','draw','target','draw','restore','release','source'])
  assert.ok(shaderTexture(image,renderer).isTexture)
  assert.ok(shaderTexture(image,renderer).generateMipmaps)
  assert.throws(()=>shaderTexture(image,{}),/Foreign/)
  lost=true
  assert.equal(image.valid,false)
  disposeSnapshots(renderer)
  lost=false
  assert.equal(image.valid,false)
  image.dispose()
  assert.equal(events.filter(e=>e==='release').length,2)
  assert.throws(()=>shaderTexture(image,renderer),/disposed/)
  events.length=0
  interrupted=true
  assert.throws(()=>captureSnapshot(renderer,{}),/interrupted/)
  assert.deepEqual(events,['copy','target','draw','release','restore','source'])
  assert.equal(renderer.autoClear,true)
  for(const bad of [{width:0},{width:513},{height:1.3},{blur:Infinity},{blur:-1},{grayscale:1}])
    assert.throws(()=>snapshotSize(bad,64,64,512),RangeError)
})

test('unfiltered display copies reuse one texture without an intermediate program or target',()=>{
  const gl={drawingBufferWidth:512,drawingBufferHeight:224,isContextLost:()=>false}
  const copied=[]
  const renderer={
    capabilities:{maxTextureSize:4096},getContext:()=>gl,getRenderTarget:()=>null,
    state:{activeTexture(){}},copyFramebufferToTexture(texture){copied.push(texture)}
  }
  for(const extra of [{blur:1},{mipmaps:true},{width:128},{grayscale:true}])
    assert.throws(()=>captureSnapshot(renderer,{premultiplied:true,...extra}),RangeError)
  const image=captureSnapshot(renderer,{premultiplied:true})
  const texture=shaderTexture(image,renderer)
  assert.ok(texture.isFramebufferTexture)
  let disposed=0
  texture.addEventListener('dispose',()=>disposed++)
  for(let frame=0;frame<60;frame++)assert.equal(captureSnapshot(renderer,image),image)
  assert.equal(copied.length,61)
  assert.equal(new Set(copied).size,1)
  assert.throws(()=>captureSnapshot({},image),/Foreign/)
  gl.drawingBufferWidth++
  assert.throws(()=>captureSnapshot(renderer,image),/size changed/)
  image.dispose();image.dispose()
  assert.equal(disposed,1)
  assert.throws(()=>captureSnapshot(renderer,image),/disposed/)
})

test('lighting uses closed screen-space edges and centered optional normal samples',()=>{
  const fields=new ScreenShadowFields()
  const points=[]
  fields.set({blockers:[[{x:1,y:0},{x:2,y:3}]],normalAt:(x,y)=>{
    points.push([x,y])
    return [x,y,1]
  }},2,1,256)
  const {blockers,normals,edgeCount,shadowed,hasNormals}=fields.uniforms
  assert.deepEqual(points,[[.5,.5],[1.5,.5]])
  assert.deepEqual([...blockers.value.image.data],[1,0,1,3,2,3,-1,-3])
  assert.deepEqual([...normals.value.image.data],[.5,.5,1,0,1.5,.5,1,0])
  assert.equal(edgeCount.value,2)
  fields.set(undefined,2,1,256)
  assert.equal(edgeCount.value,0)
  assert.equal(shadowed.value,false)
  assert.equal(hasNormals.value,false)
  fields.dispose()
  assert.equal(normals.value,null)
  assert.equal(blockers.value,null)
})

test('skin triangle clip is fixed to the transformed geometry before mapping a sprite',()=>{
  const d=brush()
  d.save()
  d.translate(2,3)
  d.beginPath()
  d.moveTo(0,0);d.lineTo(10,0);d.lineTo(0,10);d.closePath()
  d.clip()
  d.transform(-2,0,0,2,10,0)
  d.imageTint='#f00'
  d.globalAlpha=.5
  d.globalCompositeOperation='multiply'
  d.drawImage(sprite,0,0,8,8,2,2,16,16)
  d.restore()
  d.drawImage(sprite,0,0)
  check(d)
  const [a,b]=d.items
  assert.deepEqual(a.polygon,[2,3,12,3,2,13,2,13])
  assert.deepEqual(a.transform,[-2,0,0,2,12,3])
  assert.deepEqual(a.crop,[0,0,8,8])
  assert.equal(a.opacity,.5)
  assert.equal(a.blend,'multiply')
  assert.equal(a.color,0xff0000)
  assert.equal(b.color,0xffffff)
  assert.equal(b.transform,undefined)
  assert.equal(b.polygon,undefined)
  assert.equal(b.blend,'normal')
})

test('DPR independent rounded clips, nested circular masks, glow and filters survive state changes',()=>{
  const d=brush()
  d.save()
  d.setTransform(2,0,0,2,10,20)
  d.beginPath();d.roundRect(0,0,44,44,8);d.clip()
  d.beginPath();d.arc(18,22,10,0,Math.PI*2);d.clip()
  d.globalCompositeOperation='lighter'
  d.filter='grayscale(55%) brightness(90%)'
  d.shadowBlur=6
  d.shadowColor='#f00'
  d.fillRect(8,10,5,4)
  d.restore()
  check(d)
  const [shadow,box]=d.items
  assert.equal(shadow.blur,6)
  assert.equal(shadow.color,0xff0000)
  assert.equal(box.blend,'additive')
  assert.deepEqual(box.adjust,[.55,.9])
  assert.equal(box.masks[0].radius,8)
  assert.equal(box.masks[1].shape,'ellipse')
  assert.deepEqual(box.masks[0].inverse.map(n=>n||0),[.5,0,0,.5,-5,-10])
  d.clear()
  d.fillRect(0,0,10,10)
  assert.equal(d.items.length,1)
  for(const k of ['box','blur','masks','adjust','transform'])assert.equal(d.items[0][k],undefined)
})

test('nested scrolling clips retain earlier triangles and rotated ellipses for a polygon fill',()=>{
  const d=brush()
  d.save()
  d.beginPath();d.ellipse(24,36,6,10,Math.PI/2,0,Math.PI*2);d.clip()
  d.beginPath();d.moveTo(2,3);d.lineTo(50,3);d.lineTo(2,64);d.clip()
  d.translate(2,4)
  d.beginPath();d.moveTo(0,0);d.lineTo(48,0);d.lineTo(48,55);d.lineTo(0,55);d.clip()
  d.beginPath();d.moveTo(1,2);d.lineTo(20,3);d.lineTo(30,40);d.fill()
  d.restore()
  d.fillRect(0,0,4,4)
  const [a,b]=d.items
  assert.deepEqual(a.polygon,[3,6,22,7,32,44,32,44])
  assert.equal(a.masks.length,3)
  assert.equal(a.masks[0].shape,'ellipse')
  assert.ok(Math.abs(a.masks[0].inverse[4]+36)<1e-9)
  assert.deepEqual(a.masks[1].polygon,[2,3,50,3,2,64,2,64])
  assert.deepEqual(a.masks[2].polygon,[2,4,50,4,50,59,2,59])
  assert.equal(b.masks,undefined)
  assert.equal(b.polygon,undefined)
  check(d)
  d.beginPath();d.moveTo(0,0);d.lineTo(4,0);d.lineTo(0,4);d.lineTo(4,4)
  assert.throws(()=>d.clip(),/convex/)
  d.beginPath();d.rect(0,0,20,20);d.arc(10,10,6,0,Math.PI*2,true);d.clip()
  assert.equal(d.masks[1].inverted,true)
})

test('chamfered outlines produce one continuous shadow rather than overlapping triangle shadows',()=>{
  const d=brush()
  d.beginPath()
  for(const [x,y] of [[4,0],[28,0],[32,4],[32,12],[28,16],[4,16],[0,12],[0,4]])d.lineTo(x,y)
  d.closePath()
  d.shadowColor='#f00';d.shadowBlur=12
  d.fill()
  d.stroke()
  check(d)
  assert.equal(d.items.length,4)
  assert.deepEqual(d.items[0].box,[16,8,16,8,-4,0])
  assert.deepEqual(d.items[2].box,d.items[3].box)
})

test('concave contour tessellation, transformed dashes, iris cutouts and rounded outlines',()=>{
  const d=brush()
  d.beginPath()
  d.moveTo(0,0);d.lineTo(10,0);d.lineTo(5,5);d.lineTo(10,10);d.lineTo(0,10);d.closePath()
  d.fill()
  assert.equal(d.items.length,3)
  assert.equal(d.items.reduce((sum,{polygon:p})=>sum+
    Math.abs((p[2]-p[0])*(p[5]-p[1])-(p[3]-p[1])*(p[4]-p[0]))/2,0),75)
  d.setLineDash([4,2])
  d.beginPath();d.moveTo(4,2);d.lineTo(4,14);d.stroke()
  assert.equal(d.items.length,5)
  assert.equal(d.items[4].width,4)
  d.beginPath();d.rect(0,0,128,128);d.arc(64,64,22,0,Math.PI*2,true);d.fill()
  assert.deepEqual(d.items.at(-1).circle,[64,64,-22,0])
  d.beginPath();d.roundRect(20,40,24,12,4);d.stroke()
  assert.ok(d.items.length>12)
  d.setLineDash([])
  d.stroke()
  assert.deepEqual(d.items.at(-1).box,[32,46,12.5,6.5,4.5,1])
  const start=d.items.length
  d.beginPath();d.moveTo(0,0);d.quadraticCurveTo(8,32,16,0);d.stroke()
  assert.equal(d.items.length-start,8)
  const last=d.items.at(-1),[a,b,,,x,y]=last.transform
  assert.ok(Math.abs(a*last.width+x-16)<1e-9)
  assert.ok(Math.abs(b*last.width+y)<1e-9)
  check(d)
})

test('static images select mipmaps only for full-source high quality minification',()=>{
  const d=brush()
  d.imageSmoothingQuality='high'
  d.invalidateImage(sprite)
  d.drawImage(sprite,0,0,6,8)
  d.drawImage(sprite,0,0,4,4,0,0,2,2)
  assert.equal(d.items[0].mipmaps,true)
  assert.equal(d.items[1].mipmaps,false)
  assert.ok(d.items.every(item=>item.dynamic))
  d.clear()
  d.drawImage(sprite,0,0,6,8)
  assert.ok(!d.items[0].dynamic)
})

test('gradients send local coordinates to GPU independent of world position and screen size',()=>{
  const d=brush()
  const g=new BufferGeometry()
  for(const [key,size] of Object.entries({position:3,uv:2,brushBox:4,brushShape:4,brushFx:4}))
    g.setAttribute(key,new BufferAttribute(new Float32Array(4*size),size))
  g.attributes.position.setXYZ(0,12,12,0)
  d.translate(50,20)
  for(const gradient of [d.createLinearGradient(2,2,22,22),d.createRadialGradient(4,5,2,4,5,12)]){
    gradient.addColorStop(0,'#fff')
    gradient.addColorStop(1,'#000')
    d.fillStyle=gradient
    d.fillRect(0,0,100,100)
  }
  check(d)
  writeBrush(g,0,d.items[0])
  assert.equal(g.attributes.uv.getX(0),.5)
  writeBrush(g,0,d.items[1])
  assert.equal(g.attributes.uv.getX(0),8)
  assert.equal(g.attributes.uv.getY(0),7)
  assert.equal(g.attributes.brushFx.getZ(0),2)
  assert.equal(g.attributes.brushFx.getW(0),10)
  g.dispose()
})

test('glyph runs and single-row ramps are reused and released independently',()=>{
  const made=[]
  const pen={
    measureText(){return {width:24,actualBoundingBoxLeft:1,actualBoundingBoxRight:23,actualBoundingBoxAscent:10,actualBoundingBoxDescent:2}},
    scale(){},fillText(){},fillRect(){},createLinearGradient(){return {addColorStop(){}}}
  }
  const assets=new BrushAssets(()=>{
    const tile={getContext:()=>pen}
    made.push(tile)
    return tile
  })
  const d=new Encoder2D(assets,()=>d.release())
  d.width=500;d.height=300;d.dpr=2
  d.font='12px serif'
  d.fillText('猫',20,30)
  d.fillText('猫',40,40)
  assert.equal(d.items[0].image,d.items[1].image)
  assert.equal(d.measureText('猫').width,24)
  assert.deepEqual(made.map(o=>[o.width,o.height]),[[1,1],[60,36]])
  const ramp=d.createLinearGradient(10,20,500,300)
  ramp.addColorStop(0,'red')
  ramp.addColorStop(1,'blue')
  assert.equal(assets.ramp(ramp).height,1)
  assert.equal(made.length,3)
  assets.sweep();assets.sweep()
  d.fillText('猫',20,30)
  assert.notEqual(d.items[2].image,d.items[0].image)
})
