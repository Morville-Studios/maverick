import assert from 'node:assert/strict'
import test from 'node:test'
import {studio} from '../dist/cinematic/lighting.js'
import {Scene,Mesh,MeshStandardMaterial,Texture,PerspectiveCamera} from 'three'
import {playback,shutterSamples,captureRange,accumulate} from '@maverick/renderer-internal/cinematic'
import {frameSeconds,validateViews} from '@maverick/renderer-internal/cinematic'
import {parseCube,scopes,safeAreas} from '@maverick/renderer-internal/cinematic'
import {projection} from '../dist/cinematic/optics.js'

test('anime panels accept bounded paint controls and reject invalid values before drawing',()=>{
  const panel={position:[0,0,2],target:[0,0,0],id:'art',fov:.7,rect:[0,0,1,1],look:'anime'}
  validateViews([panel])
  validateViews([{...panel,settings:{bands:2,ink:0,brush:1,inkWidth:5,inkColor:0,shadowTint:0xffffff}}])
  for(const [key,value] of Object.entries({bands:3.2,ink:1.1,brush:NaN,inkWidth:-1,inkColor:-1,shadowTint:0x1000000})){
    const settings={look:'anime',[key]:value}
    assert.throws(()=>validateViews([{...panel,settings}]),new RegExp('Invalid anime '+key))
    assert.throws(()=>validateViews([{...panel,look:undefined,settings}]),new RegExp('Invalid anime '+key))
    validateViews([{...panel,look:'realistic',settings}])
  }
  for(const bands of [1,9])assert.throws(()=>validateViews([{...panel,settings:{bands}}]),/bands/)
})

test('sensor fit, roll and shifts reset across aspect ratios',()=>{
  const lens=new PerspectiveCamera()
  const view={position:[0,0,1],target:[0,0,0],fov:1}
  for(const [w,h] of [[1600,900],[2390,1000],[900,1600]]){
    projection(lens,{...view,settings:{sensorWidth:36,focalLength:50,fit:'horizontal',roll:18,shift:.1}},w,h)
    assert.ok(Math.abs(lens.projectionMatrix.elements[0]-100/36)<1e-6)
    assert.equal(lens.projectionMatrix.elements[8],.2)
    projection(lens,view,w,h)
    assert.equal(lens.projectionMatrix.elements[8],0)
    assert.ok(Math.abs(lens.rotation.z)<1e-6)
  }
  assert.throws(()=>validateViews([{...view,id:'a',rect:[.9,0,.2,1]}]))
  assert.equal(frameSeconds(120,{numerator:24,denominator:1}),5)
})

test('no sampling across edits, reproducible jitter and linear exposure',async()=>{
 const args={frame:120,start:120,rate:24,count:8}
 const marks=shutterSamples(args)
 assert.deepEqual(marks,shutterSamples(args))
 assert.ok(marks.every(m=>m.seconds>=5&&m.seconds<=5+.25/24))
 const {rgba}=await accumulate([0,255],v=>({width:1,height:1,rgba:[v,v,v,255]}))
 assert.deepEqual([...rgba],[188,188,188,255])
})

test('skip during dialogue restores controls once and seeking does not fire cues',()=>{
 let restored=0,spoken=0
 const player=playback({rate:24,end:240,restore(){restored++},show(){},events:[{frame:42,fire(){spoken++}}]})
 player.seek(40);player.advance(45);player.advance(45);player.skip();player.dispose();player.advance(60)
 assert.deepEqual([restored,spoken],[1,1])
})

test('consumer backpressure, resume, cancellation and preflight',async()=>{
 const controller=new AbortController(),log=[]
 const opts={start:0,end:3,rate:24,channels:['beauty','depth'],sample:i=>{log.push(i);return i},
 render:(n,c)=>c+n,write:async f=>{await Promise.resolve();log.push(f.images.depth);if(!f.index)controller.abort()}}
 await assert.rejects(captureRange({...opts,channels:['bad']}))
 const first=await captureRange({...opts,signal:controller.signal})
 assert.deepEqual(first,{complete:false,next:1})
 await captureRange({...opts,start:first.next})
 assert.deepEqual(log,[0,'depth0',1,'depth1',2,'depth2'])
})

test('3D LUT domain, half floats and malformed input',()=>{
 const cube=['TITLE "Chart"','LUT_3D_SIZE 2','DOMAIN_MIN -1 0 0',...Array(8).fill('1 0 .5')].join('\n')
 const lut=parseCube(cube)
 assert.deepEqual(lut.lo,[-1,0,0])
 assert.deepEqual([...lut.texture.image.data.slice(0,4)],[15360,0,14336,15360])
 lut.dispose()
 for(const source of [cube+'\n1 0 0',cube.slice(0,-7),cube.replace('-1','1'),cube.replace('.5','NaN'),cube.replace('SIZE 2','SIZE 66')])
   assert.throws(()=>parseCube(source))
})

test('scopes exclude transparent pixels and framing guides respect letterboxing',()=>{
 const image={width:3,height:1,rgba:new Uint8Array([0,0,0,255,255,255,255,255,255,0,0,0])}
 const a=scopes(image,3)
 assert.equal(a.highlights,1)
 assert.equal(a.shadows,1)
 assert.equal(a.histogram.reduce((a,b)=>a+b),2)
 assert.equal(a.waveform[1],1)
 assert.equal(a.waveform[3*255],1)
 assert.equal(a.falseColor[11],0)
 assert.deepEqual(safeAreas(100,100,2).title,[10,30,80,40])
 assert.throws(()=>safeAreas(100,0))
 assert.throws(()=>scopes(image,0))
})

test('skin layers and shadow flags are scoped to a panel even after a failed draw',()=>{
 const stage=new Scene(),skin=new MeshStandardMaterial(),face=new Mesh(undefined,skin)
 skin.name='Skin'
 stage.add(face)
 const lights=studio({shadowMap:{enabled:false}})
 const texture=new Texture(),panel={settings:{detail:true},flags:[{position:[1,0,0],size:[1,2,1]}],
   surfaces:{Skin:{cosmetics:texture,wrinkles:texture,crease:.3,lightMap:texture}}}
 assert.throws(()=>lights.apply(stage,null,panel,()=>{
   assert.notEqual(face.material,skin)
   assert.equal(stage.children.length,2)
   assert.equal(face.material.userData.layers.cosmetics.value,texture)
   assert.equal(face.material.userData.layers.crease.value,.3)
   assert.equal(face.material.lightMap,texture)
   throw Error('interrupted')
 }),/interrupted/)
 assert.equal(face.material,skin)
 assert.equal(stage.children.length,1)
 lights.apply(stage,null,{settings:{detail:true}},()=>{
   assert.equal(face.material.userData.layers.crease.value,0)
   assert.equal(face.material.userData.layers.cosmetics.value,null)
   assert.equal(face.material.lightMap,null)
 })
 lights.dispose();texture.dispose();skin.dispose();face.geometry.dispose()
})

test('camera and offline exposures preserve byte pairs across shutter counts and cache collisions',async()=>{
 const {exposureCache,integrate}=await import('../dist/cinematic/capture.js')
 const cache=exposureCache()
 const pixels=Array.from({length:4},(_,sample)=>{
   const rgba=new Uint8ClampedArray(256*256*4)
   for(let p=0;p<65536;p++){
     const x=p&255,y=p>>>8
     rgba.set([sample%2?x:y,[x,y,0,255][sample],sample===0?x:y,sample<2?y:x],4*p)
   }
   return {rgba,width:256,height:256}
 })
 for(const order of [[0],[0,1],[0,1,2],[0,1,2,3],[3,2,1,0],[0,1,2,3]]){
   const draw=i=>pixels[i]
   const reference=await accumulate(order,draw)
   assert.deepEqual(await integrate(order,draw,cache),reference)
 }
})
