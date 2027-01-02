import {createViewport,mountViewport,createNative2D} from '/dist/index.js'
import {sceneAt} from '/stage.js'
const assert=(pass,message)=>{if(!pass)throw Error(message)}
export async function verify(){
  const c=document.createElement('canvas')
  const view=createViewport(c)
  const gl=c.getContext('webgl2')
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  const busy=document.createElement('canvas')
  busy.getContext('2d')
  for(const [canvas,code] of [[busy,'webgl2-unavailable'],[c,'surface-busy']]){
    let error
    try{createViewport(canvas)}catch(e){error=e.code}
    assert(error===code,code)
  }
  view.resize(0,120)
  assert(view.sample(1,()=>{throw Error('sampled hidden frame')}).status==='suspended','zero')
  view.resize(128,128,2)
  assert(c.width===256&&c.height===256,'DPR')
  const pixels=new Uint8Array(256*256*4)
  function capture(frame){
    const stats=view.render(frame)
    gl.readPixels(0,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    assert(gl.getError()===0&&stats.triangles>0,'draw')
    return pixels.slice()
  }
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:1}
  const red={id:'near',parent:'pivot',shape:'box',position:[-1,0,1],color:0xff0000}
  const green={id:'far',shape:'box',color:0x00ff00}
  const pivot={id:'pivot',shape:'group',position:[1,0,0]}
  const frame={camera,nodes:[red,pivot,green],ambient:3}
  const i=4*(128*256+128)
  const front=capture(frame)
  assert(front[i]>200&&front[i+1]<10,'depth')
  const moved=capture({...frame,nodes:[{...pivot,position:[0,0,0]},red,green]})
  assert(moved[i+1]>200&&moved[i]<10,'parent motion')
  const identical=(a,b)=>a.every((n,i)=>b[i]===n)
  // A single triangle with final skin matrices. Moving it should leave the
  // center uncovered. Verify in-place edits and a topology change as well.
  const palette = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])
  const part = { positions:new Float32Array([-1,-1,0,1,-1,0,0,1,0]),
    normals:new Float32Array([0,0,1,0,0,1,0,0,1]), uvs:new Float32Array(6),
    weights:new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),joints:new Uint16Array(12),
    indices:new Uint32Array([0,1,2]),color:[1,0,0] }
  const live={parts:[part],palette}
  const skin=()=>capture({camera,nodes:[],live,ambient:3})
  assert(skin()[i]>200,'live skin')
  const noLines=skin()
  live.segments=new Float32Array([-1,0,0,1,0,0])
  const finger=skin()
  assert(!identical(noLines,finger),'inspection lines visible')
  live.segments=new Float32Array([...live.segments,0,-1,0,0,1,0])
  assert(!identical(finger,skin()),'expand inspection without replacing rig')
  live.segments=live.segments.subarray(0,6)
  assert(identical(finger,skin()),'shorter selection removes stale segments')
  live.segments=new Float32Array()
  assert(identical(noLines,skin()),'empty inspection')
  delete live.segments
  palette[12]=1.25
  assert(skin()[i]<100,'live palette')
  palette[12]=0
  part.positions[7]=-.5
  live.changed=[]
  assert(skin()[i]>200,'no geometry upload for an empty selection')
  live.changed=[1]
  assert(skin()[i]>200,'unselected geometry stays resident')
  live.changed=[0,0]
  assert(skin()[i]<100,'live vertex')
  delete live.changed
  part.positions[7]=1
  live.parts=[{...part,indices:new Uint16Array([0,1,2]),color:[0,1,0]}]
  assert(skin()[i+1]>200,'live replacement')
  const field = new Float32Array(120)
  for(let j=0;j<120;j+=40){
    field[j]=1.25
    field[j+7]=1.25
    field[j+36]=1
  }
  live.parts=[{...part,fitField:field}]
  const baseline=skin()
  assert(baseline[i]>200,'neutral field')
  live.fitWeights=new Float32Array([1,0,0,0,0,0,0,0,0,1])
  live.changed=[]
  assert(skin()[i]<100,'live shape displacement')
  live.fitWeights[0]=0
  live.fitWeights[1]=1
  assert(skin()[i]<100,'live support projection')
  assert(capture({camera,nodes:[],live,ambient:3,sun:{position:[2,4,5],intensity:1,shadows:true}})[i]<100,'fit shadow pass')
  delete live.fitWeights
  assert(identical(baseline,skin()),'clearing shape controls restores geometry')
  assert(gl.getError()===gl.NO_ERROR,'fit WebGL error')
  // Three independent bind-space layers travel under a common joint. The CPU
  // reference bakes an exactly representable translation and support correction.
  // A reused or doubly fitted vertex changes the silhouette on the next seek.
  const panels=['skin','fabric','standard'].map((surface,index)=>{
    const positions=part.positions.map((value,k)=>k%3===0?value*.25+(index-1)*.75:value)
    const fitField=new Float32Array(120)
    for(let v=0;v<3;v++){
      fitField[v*40]=.125
      fitField[v*40+3]=.25
      fitField[v*40+37]=1
    }
    return {...part,positions,fitField,surface,metallic:index===2?.8:0,roughness:.4,
      color:[[1,.25,.25],[.25,1,.25],[.25,.25,1]][index]}
  })
  for(const style of ['material','cel'])for(const weight of [1,0,.5,1]){
    const translation=.125*weight
    const posed=palette.slice()
    posed[12]=translation
    const bake=panels.map(({fitField,...p})=>({...p,
      positions:p.positions.map((v,k)=>v+(k%3===0?translation:k%3===1?.25*weight:0))}))
    const sample=layers=>capture({camera,nodes:[],ambient:3,live:{palette:posed,style,...layers}})
    const expected=sample({parts:bake})
    const actual=sample({parts:panels,fitWeights:new Float32Array([weight,0,0,0,0,0,0,0,0,1])})
    assert(actual.every((n,i)=>Math.abs(n-expected[i])<=1),'CPU and GPU posed layers '+style+' '+weight)
  }
  const matrix=x=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,0,0,1])
  live.parts=[part]
  live.instances=[{model:matrix(-1),palette:matrix(0)},{model:matrix(0),palette:matrix(1)}]
  const both=skin(), left=i-58*4, right=i+58*4
  assert(both[left]>200&&both[right]>200&&both[i]<100,'independent live transforms')
  live.instances[1].palette[12]=4
  const single=skin()
  assert(single[left]>200&&single[right]<100,'independent live palette change')
  live.style='clay'
  const clay=skin()
  assert(clay[left+1]>80,'clay shading')
  live.grayscale=true
  const gray=skin()
  assert(gray[left]===gray[left+1]&&gray[left]===gray[left+2],'grayscale')
  live.grayscale=false
  live.style='cel'
  assert(!identical(single,skin()),'cel shading')
  live.style='material'
  assert(identical(single,skin()),'style reset')
  const second={parts:[{...part,color:[0,1,0]}],palette,instances:[{model:matrix(1),palette}]}
  const mixed=capture({camera,nodes:[],liveGroups:[live,second],ambient:3})
  assert(mixed[left]>200&&mixed[right+1]>200,'mixed wardrobe groups')
  let rejected=false
  try{view.render({camera,nodes:[],live:{...live,instances:[{model:matrix(0),palette:new Float32Array(3)}]}})}
  catch(error){rejected=error instanceof RangeError}
  assert(rejected&&identical(single,skin()),'bad palette recovery')
  live.instances=Array.from({length:200},()=>({model:matrix(0),palette:matrix(0)}))
  const crowd=view.render({camera,nodes:[],live,ambient:3})
  assert(crowd.draws===1&&crowd.triangles===200,'one draw per part')
  live.instances=[]
  assert(view.render({camera,nodes:[],live}).draws===0,'empty live cast')
  delete live.instances
  assert(skin()[i]>200,'solo after crowd')
  // The same WebGL surface renders a tile atlas, a 3D screen and a HUD.
  const tile=document.createElement('canvas')
  tile.width=4;tile.height=2
  const paint=tile.getContext('2d')
  paint.fillStyle='#ff0000';paint.fillRect(0,0,2,2)
  paint.fillStyle='#00ff00';paint.fillRect(2,0,2,2)
  const sprite={x:0,y:0,width:64,height:64,image:tile,crop:[2,0,2,2]}
  const flat={width:64,height:64,items:[sprite]}
  const pixel=(x=128,y=128)=>{
    const data=new Uint8Array(4)
    gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  view.render2D(flat)
  assert(pixel()[1]>245&&pixel()[0]<5,'orthographic atlas')
  // Alternate texture formats in the same batch slot. Half-transparent
  // sRGB paint should composite once, including after a source change.
  const upload=document.createElement('canvas')
  upload.width=upload.height=8
  const pen=upload.getContext('2d')
  const present=()=>view.render2D({...flat,items:[{...sprite,image:upload,dynamic:true}]})
  for (const channel of [0,2]) {
    pen.clearRect(0,0,8,8)
    pen.fillStyle=channel?'rgba(0,0,128,.5)':'rgba(128,0,0,.5)'
    pen.fillRect(0,0,8,8)
    present()
    assert(Math.abs(pixel()[channel]-64)<3&&pixel()[2-channel]<3,'canvas upload alpha '+pixel())
    view.render2D(flat)
    assert(pixel()[1]>245,'static atlas after dynamic upload')
  }
  pen.clearRect(0,0,8,8)
  present()
  assert(pixel()[0]+pixel()[1]+pixel()[2]===0,'transparent upload')
  const terrain=Array.from({length:64},(_,n)=>({
    ...sprite,x:28+(n%8-(n>>3))*4,y:16+(n%8+(n>>3))*2,width:8,height:4
  }))
  const iso=view.render2D({...flat,items:terrain})
  assert(iso.draws===1&&pixel()[1]>245,'isometric tile batch')
  const hud={width:64,height:64,capture:false,items:[{x:0,y:0,width:64,height:64,color:0xff0000,clip:[0,0,40,64]}]}
  const screenFrame={camera,nodes:[green],screens:[{...flat,node:'far'}],overlays:[hud]}
  const resources=new Set()
  for(let cycle=0;cycle<100;cycle++){
    const stats=view.render(screenFrame)
    assert(pixel()[0]>245&&pixel()[1]<5&&pixel(220)[0]<100,'HUD order and clipping')
    const hit=view.pickScreen(.5,.5)
    assert(hit?.node==='far'&&Math.abs(hit.x-32)<.1&&Math.abs(hit.y-32)<.1,'screen picking')
    view.render(screenFrame,{capture:true})
    assert(pixel()[1]>245&&pixel()[0]<10,'clean capture')
    view.render({camera,nodes:[]})
    assert(!view.pickScreen(.5,.5),'removed screen')
    resources.add([stats.geometries,stats.textures,stats.draws].join('/'))
  }
  assert(resources.size===1&&gl.getError()===0,'screen lifecycle '+[...resources])
  const effects={width:256,height:256,items:[{x:0,y:0,width:256,height:256,color:0x806040}],
    effects:{ambient:0,darkness:1,lights:[{x:128,y:128,radius:60,intensity:1,color:0xff0000}]}}
  view.render2D({...effects})
  const issue=gl.getError()
  const lit=view.render2D(effects)
  assert(pixel()[0]>175&&pixel(8,8)[0]<5,'GPU point light and additive core '+pixel()+' error '+issue+' '+gl.getError())
  assert(pixel(158)[1]>38&&pixel(158)[1]<56,'light falloff '+pixel(158))
  const fx={...effects,effects:{tint:0xff00ff,glow:.5,vignette:1}}
  view.render2D(fx)
  assert(Math.abs(pixel()[0]-192)<3&&pixel()[1]<3&&pixel(0,0)[0]<38,'post effects '+pixel())
  view.render2D({width:256,height:256,items:[
    {x:0,y:0,width:256,height:256,color:0x404040},
    {x:0,y:0,width:256,height:256,color:0x800000,opacity:.5,blend:'additive'},
    {x:0,y:0,width:256,height:256,color:0x0080ff,blend:'multiply'}]})
  assert(pixel()[0]<3&&Math.abs(pixel()[1]-32)<3&&Math.abs(pixel()[2]-64)<3,'blend ordering '+pixel())
  view.render2D({width:256,height:256,items:[
    {x:0,y:0,width:40,height:40,color:0x00ff00,transform:[-1,0,0,1,148,108],circle:[20,20,20,0]}]})
  assert(pixel()[1]>245&&pixel(110,110)[1]<4,'transformed disk '+pixel())
  const err=gl.getError(),relit=view.render2D(effects),err2=gl.getError()
  assert(relit.textures===lit.textures&&!issue&&!err&&!err2,'effect resources '+JSON.stringify({issue,err,err2,lit,relit}))
  const reference=capture(sceneAt(.5))
  const changes=f=>reference.reduce((n,v,i)=>n+(Math.abs(v-f[i])>4?1:0),0)
  const shadows=changes(capture(sceneAt(.5,false,false)))
  const projection=changes(capture(sceneAt(.5,true)))
  const light=changes(capture({...sceneAt(.5),sun:undefined}))
  assert(shadows>100&&projection>100&&light>100,'shadow, projection and light')
  view.sample(9,sceneAt)
  assert(identical(reference,capture(sceneAt(.5))),'seek')
  const original=view.sample(.5,sceneAt)
  assert(original.geometries===2,'shared geometry')
  const ext=gl.getExtension('WEBGL_lose_context')
  assert(ext,'context loss extension')
  const event=name=>new Promise(resolve=>c.addEventListener(name,resolve,{once:true}))
  view.render(screenFrame)
  const lost=event('webglcontextlost')
  ext.loseContext()
  await lost
  assert(view.render(frame).status==='lost'&&!view.pickScreen(.5,.5),'lost')
  view.resize(64,64,2)
  const restored=event('webglcontextrestored')
  await new Promise(r=>setTimeout(r,100))
  ext.restoreContext()
  await restored
  assert(c.width===128&&c.height===128,'pending resize')
  view.resize(128,128,2)
  view.render(screenFrame,{capture:true})
  assert(view.pickScreen(.5,.5)?.node==='far'&&pixel()[1]>245,'restored interactive pass')
  const changing={...sprite,dynamic:true}
  view.render2D({...flat,items:[changing]})
  tile.width=8
  paint.fillStyle='blue';paint.fillRect(0,0,8,2)
  view.render2D({...flat,items:[changing]})
  assert(pixel()[2]>245&&pixel()[1]<5&&!gl.getError(),'resized mutable artwork')
  assert(view.status==='ready'&&identical(reference,capture(sceneAt(.5))),'recovery')
  view.dispose()
  view.dispose()
  assert(view.status==='disposed','disposed')
  assert(!gl.getError(),'dispose after restore')
  const native=createNative2D(c)
  native.resize(128,128,2)
  const brush=native.draw
  brush.fillStyle='#808080';brush.fillRect(0,0,128,128)
  native.lighting('#000',1,[{x:64,y:64,radius:30,color:'#000',intensity:1}])
  brush.fillStyle='#00ff00';brush.fillRect(0,0,10,10)
  native.flush({vignette:0,tint:'#fff',glow:0})
  assert(pixel()[0]>120&&pixel(8,248)[1]>245&&pixel(8,8)[0]<3,'unlit HUD '+pixel())
  const neutral={vignette:0,tint:'#fff',glow:0}
  brush.clear()
  brush.fillStyle='#fff'
  brush.fillRect(0,0,128,128)
  native.lighting('#000',1,[{x:32,y:64,radius:128,height:128,color:'#000',intensity:1}],{
    blockers:[[{x:48,y:0},{x:48,y:128}]],normalAt:()=>[0,0,1]
  })
  native.flush(neutral)
  assert(pixel(64,128)[0]>245&&pixel(128,128)[0]<3,'GPU blocker and normal field '+pixel())
  brush.clear()
  const ramp=brush.createLinearGradient(0,0,128,0)
  ramp.addColorStop(0,'#f00')
  ramp.addColorStop(1,'#00f')
  brush.fillStyle=ramp
  brush.fillRect(0,0,128,128)
  const halo=brush.createRadialGradient(64,64,0,64,64,40)
  halo.addColorStop(0,'#0f0')
  halo.addColorStop(1,'#000')
  brush.save()
  brush.beginPath()
  brush.roundRect(24,24,80,80,20)
  brush.clip()
  brush.fillStyle=halo
  brush.fillRect(0,0,128,128)
  brush.restore()
  native.flush(neutral)
  assert(pixel()[1]>240&&pixel(2,128)[0]>245&&pixel(252,128)[2]>245&&
    pixel(50,204)[0]>180,'color ramps and rounded clipping '+pixel())
  brush.clear()
  brush.save()
  brush.fillStyle='#000'
  brush.fillRect(0,0,128,128)
  brush.fillStyle='#fff'
  brush.shadowBlur=8
  brush.shadowColor='#f00'
  brush.beginPath()
  brush.roundRect(32,32,64,64,16)
  brush.fill()
  brush.restore()
  native.flush(neutral)
  assert(pixel()[1]>245&&pixel(60,128)[0]>20&&pixel(60,128)[1]<4,'shape shadow')
  brush.clear()
  brush.save()
  brush.fillStyle='#000'
  brush.fillRect(0,0,128,128)
  brush.strokeStyle='#fff'
  brush.lineWidth=1
  brush.shadowColor='#f00'
  brush.shadowBlur=12
  brush.strokeRect(32,32,64,64)
  brush.restore()
  native.flush(neutral)
  const edgeGlow=pixel(58,128)
  assert(edgeGlow[0]>6&&edgeGlow[0]<23&&edgeGlow[1]<4,'bounded thin stroke shadow '+edgeGlow)
  brush.clear()
  brush.save()
  brush.fillStyle='#000'
  brush.fillRect(0,0,128,128)
  brush.beginPath()
  brush.moveTo(0,0);brush.lineTo(128,0);brush.lineTo(0,128);brush.closePath()
  brush.clip()
  brush.transform(16,0,0,64,0,0)
  brush.filter='grayscale(100%)'
  brush.drawImage(tile,0,0)
  brush.restore()
  native.flush(neutral)
  assert(pixel(16,240)[0]>5&&Math.abs(pixel(16,240)[0]-pixel(16,240)[2])<3&&
    pixel(230,30)[2]<4&&!gl.getError(),'sprite skin triangle clip and grayscale')
  paint.fillStyle='#00ff00';paint.fillRect(2,0,2,2)
  brush.clear()
  const idleTextures=native.flush(neutral).textures
  for(let frame=0;frame<4;frame++){
    brush.clear()
    brush.save()
    brush.translate(40,40)
    brush.drawImage(tile,2,0,2,2,0,0,48,48)
    brush.restore()
    brush.beginPath()
    brush.moveTo(0,0);brush.lineTo(30,0);brush.lineTo(0,30)
    brush.fillStyle='#ff0000';brush.fill()
    native.flush(neutral)
    assert(pixel()[1]>245&&pixel(8,248)[0]>245,'saved transform and triangle')
    brush.clear()
    brush.fillStyle='#0000ff'
    for(let n=0;n<4100;n++)brush.fillRect(0,0,1,1)
    brush.fillRect(0,0,128,128)
    const reused=native.flush(neutral)
    assert(pixel()[2]>245&&pixel(8,248)[2]>245&&!gl.getError(),'command overflow and recycling')
    assert(reused.textures===idleTextures,'pooled commands released image')
  }
  brush.clear()
  brush.fillStyle='#f00';brush.fillRect(0,0,128,64)
  brush.fillStyle='#000';brush.fillRect(0,64,128,64)
  const frozen=brush.snapshot({width:43,height:43,grayscale:true,blur:1.2})
  brush.clear()
  brush.drawImage(frozen,0,0,128,128)
  native.flush(neutral)
  const upper=pixel(128,200)
  assert(frozen.valid&&Math.abs(upper[0]-76)<4&&Math.abs(upper[0]-upper[2])<2&&
    pixel(128,16)[0]<3&&pixel()[0]>10&&pixel()[0]<70,'same-context grayscale snapshot '+upper+' '+pixel())
  frozen.dispose()
  assert(!frozen.valid,'disposed snapshot')
  const generated=native.view.createShaderImage({
    width:32,height:32,count:3,nearest:true,
    vertex:`#version 300 es
      uniform mat3 placement;
      void main(){
        vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        gl_Position=vec4((placement*vec3(p*2.-1.,1.)).xy,0.,1.);
      }`,
    fragment:`#version 300 es
      precision highp float;
      uniform sampler2D sheet;
      uniform vec4 tint;
      out vec4 color;
      void main(){
        color=gl_FragCoord.y>16.?texture(sheet,vec2(.4,.5)):tint;
      }`
  })
  const generatedImage=generated.render(tile,{placement:[1,0,0,0,1,0,0,0,1],tint:[.5,0,0,1]})
  brush.clear()
  brush.drawImage(generatedImage,0,0,128,128)
  native.flush(neutral)
  assert(pixel(128,200)[1]>240&&Math.abs(pixel(128,48)[0]-128)<3&&!gl.getError(),
    'GPU procedural source '+pixel(128,200)+' '+pixel(128,48))
  const layer=native.view.createScreenImage(256,256)
  const layerImage=layer.render({width:128,height:128,items:[
    {image:generatedImage,x:0,y:0,width:64,height:128,opacity:.5},
    {x:64,y:0,width:64,height:128,color:0x5588aa,opacity:.5}
  ]})
  brush.clear()
  brush.fillStyle='#000'
  brush.fillRect(0,0,128,128)
  brush.drawImage(layerImage,0,0,128,128)
  native.flush(neutral)
  assert(Math.abs(pixel(32,8)[0]-64)<3&&Math.abs(pixel(32,192)[1]-128)<3&&
    Math.abs(pixel(202,128)[2]-85)<3&&!gl.getError(),
    'screen layer opacity and orientation '+pixel(32,8)+' '+pixel(32,192)+' '+pixel(202,128))
  let feedbackRejected=false
  try{layer.render({width:128,height:128,items:[{image:layerImage,x:0,y:0,width:64,height:64}]})}
  catch(error){feedbackRejected=/own target/.test(error.message)}
  assert(feedbackRejected,'screen layer feedback rejected')
  layer.dispose()
  generated.dispose()
  const noGLError=label=>{const code=gl.getError();assert(!code,label+' '+code)}
  noGLError('procedural disposal')
  const ownedSnapshot=brush.snapshot()
  noGLError('snapshot at original resolution')
  native.dispose()
  noGLError('snapshot ownership disposal')
  assert(!ownedSnapshot.valid,'snapshot released by owner')
  const counts=new Set()
  for(let n=0;n<50;n++){
    if(n===1){
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
    }
    const temp=createViewport(c)
    noGLError('create '+n)
    const s=temp.sample(n/24,sceneAt)
    counts.add([s.geometries,s.textures,s.draws].join('/'))
    const code=gl.getError()
    assert(!code,'GL '+code+' at '+n+' '+[...counts])
    temp.dispose()
  }
  assert(counts.size===1&&gl.getError()===0,'resource counts '+[...counts])
  const host=document.createElement('div')
  host.style.cssText='width:64px;height:32px'
  const sibling=host.appendChild(document.createElement('span'))
  document.body.appendChild(host)
  for(let n=0;n<50;n++){
    const mounted=mountViewport(host,{studio:true})
    assert(host.childElementCount===2&&mounted.canvas.parentNode===host,'owned surface')
    let duplicate
    try{mountViewport(host)}catch(error){duplicate=error.code}
    assert(duplicate==='surface-busy','duplicate mount')
    mounted.resize(0,32)
    assert(mounted.status==='suspended','hidden stage')
    mounted.resize(64,32,2)
    assert(mounted.canvas.width===128&&mounted.canvas.height===64,'mounted DPR')
    if(!n){
      live.instances=[{model:matrix(0),palette:matrix(0)}]
      live.parts=[{...part,fitField:field,surface:'skin'}]
      let input=0
      mounted.canvas.addEventListener('pointerdown',()=>input++,{once:true})
      mounted.canvas.dispatchEvent(new PointerEvent('pointerdown'))
      assert(input===1,'mounted camera input')
      const studioFrame={camera,nodes:[],live,sun:{position:[2,4,5],intensity:1,shadows:true}}
      const context=mounted.canvas.getContext('webgl2')
      const lose=context.getExtension('WEBGL_lose_context')
      const waitFor=name=>new Promise(resolve=>mounted.canvas.addEventListener(name,resolve,{once:true}))
      assert(mounted.render(studioFrame).triangles>0&&context.getError()===0,'studio cast')
      const interrupted=waitFor('webglcontextlost')
      lose.loseContext()
      await interrupted
      assert(mounted.status==='lost','mounted context loss')
      mounted.resize(48,32,2)
      await new Promise(r=>setTimeout(r,100))
      const resumed=waitFor('webglcontextrestored')
      lose.restoreContext()
      await resumed
      assert(mounted.canvas.width===96&&mounted.render(studioFrame).triangles>0&&context.getError()===0,'mounted recovery')
    }
    mounted.dispose()
    mounted.dispose()
    assert(host.childElementCount===1&&host.firstChild===sibling,'mount cleanup')
  }
  host.remove()
  return {screenCycles:100,mountedCycles:50,crowd:crowd.triangles,gpu,shadows,projection,light,cycles:50,counts:[...counts]}
}
