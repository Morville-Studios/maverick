import {BoxGeometry,Matrix4} from 'three'
// Reusable with either the published renderer or an isolated candidate archive.
export async function checkRenderParity({createViewport,createCameraBank,ParticleEmitter3D,shutterSamples},testGLB,{baseline=false}={}){
  const check=(ok,message)=>{if(!ok)throw Error(message)}
  const report={compared:0,diffs:[],inspection:[],particles:{created:0,disposed:0}}
  function compare(name,a,b){
    check(a.rgba.length===b.rgba.length,'Capture size changed')
    let channels=0,pixels=0,max=0,last=-1,x,y
    for(let i=0;i<a.rgba.length;i++){
      const error=Math.abs(a.rgba[i]-b.rgba[i])
      if(!error)continue
      channels++
      const p=i>>2
      if(p!==last){pixels++;last=p}
      if(error>max){max=error;x=p%a.width;y=Math.floor(p/a.width)}
    }
    report.compared++
    if(channels){
      const diff={name,pixels,channels,max,x,y}
      report.diffs.push(diff)
      check(baseline,JSON.stringify(diff))
    }
  }
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.8}
  const views=[{...camera,id:'panel',rect:[0,0,1,1]}]
  const frame={camera,nodes:[],ambient:1.5,sun:{position:[1,2,3],intensity:2,shadows:true}}
  const shutter={frame:61,rate:24,count:2,angle:180,seed:12}
  async function withView(shared,run,callback){
    const canvas=document.createElement('canvas')
    const view=createViewport(canvas,{studio:true,shareActorMaterials:shared})
    const bank=createCameraBank(view,callback)
    try {
      view.resize(640,360,1)
      return await run(view,bank,canvas.getContext('webgl2'))
    } finally {bank.dispose();view.dispose()}
  }
  const bytes=testGLB(.1,.95,{name:'bodySkin',doubleSided:true})
  report.asset=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
  const reference=[]
  for(const shared of [false,true])await withView(shared,async(view,bank)=>{
    await view.loadGLB('skin',bytes.slice(0))
    await view.loadGLB('veil',testGLB(0,0,{name:'veil',alphaMode:'BLEND',pbrMetallicRoughness:{baseColorFactor:[.3,.5,1,.25]}}))
    // The first two actors share a plane. A late tint allocation must not swap their draw order.
    const shot=(count,t)=>({...frame,actors:[...Array.from({length:count},(_,i)=>({
      id:'actor'+i,asset:'skin',position:[-.75+(i%4)*.2,-.8+Math.floor(i/4)*.08,0],
      colors:i%2?undefined:{bodySkin:i%4?0x00aa66:0xff0066},
      motion:{clip:'walk',seconds:t+i*.08,loop:true}
    })),{id:'layer',asset:'veil',position:[-.6,-.5,.01]}]})
    let index=0
    const sample=(name,image)=>{
      if(!shared)reference.push(image)
      else{
        compare(name,reference[index],image)
        check(JSON.stringify(reference[index].labels)===JSON.stringify(image.labels),'Pass labels changed')
      }
      index++
    }
    for(const n of [2,6,12,2]){
      const scene=shot(n,2.525)
      sample('beauty '+n,bank.capture(scene,views))
      sample('cel '+n,bank.capture(scene,[{...views[0],look:'cel'}]))
      sample('id '+n,bank.capture(scene,views,'id'))
    }
    for(const mark of shutterSamples(shutter).reverse())
      sample('sample '+mark.seconds,bank.capture(shot(2,mark.seconds),[{...views[0],jitter:mark.jitter}]))
    sample('exposure',await bank.expose(shutter,seconds=>({frame:shot(2,seconds),views})))
    view.render(frame)
    view.unloadGLB('veil');view.unloadGLB('skin')
  })
  let fail=false
  await withView(false,async(view,bank,gl)=>{
    const positions=new Float32Array([-.8,-.8,0,.8,-.8,0,0,.8,0])
    const part={positions,normals:new Float32Array([0,0,1,0,0,1,0,0,1]),indices:new Uint16Array([0,1,2]),
      joints:new Uint16Array(12),weights:new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),uvs:new Float32Array(6)}
    const parts=[{...part,color:[1,0,0],cutoff:.6},{...part,color:[0,1,0],positions:positions.map((v,i)=>i%3===2?-.2:v)}]
    const palette=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
    let programs=0
    const create=gl.createProgram.bind(gl)
    gl.createProgram=()=>{programs++;return create()}
    for(const style of ['material','cel','cameraCel']){
      const make=(alpha,changed=[])=>({...frame,live:{parts,palette,style:style==='cameraCel'?'material':style,changed,partOpacity:alpha===undefined?undefined:[alpha]}})
      const panels=style==='cameraCel'?[{...views[0],look:'cel'}]:views
      const image=alpha=>bank.capture(make(alpha),panels)
      const original=image(),quarter=image(.25),hidden=image(0)
      const center=(360/2*640+320)*4
      const reds=[original,quarter,hidden].map(p=>p.rgba[center])
      report.inspection.push({style,reds})
      check(baseline||reds[0]>reds[1]&&reds[1]>reds[2]&&quarter.rgba[center+1]>0,'Part blending '+reds)
      compare(style+' restored',original,image(1))
      fail=true
      try{image(.25);throw Error('Missing failed draw')}catch(e){if(e.message!=='injected')throw e}
      compare(style+' recovery',original,image())
      positions[0]=-.15
      bank.capture(make(.25,[0]),views)
      positions[0]=-.8
      compare(style+' dirty',original,bank.capture(make(1,[0]),panels))
      const stats=view.render(make(1)),warm=programs
      for(let i=0;i<4;i++)for(const a of [.25,0,1])view.render(make(a))
      const after=view.render(make(1))
      check(after.geometries===stats.geometries&&after.textures===stats.textures&&programs===warm,'Inspection resources grew')
      report.inspection.at(-1).resources={programs,geometries:stats.geometries,textures:stats.textures}
    }
  },()=>{if(fail){fail=false;throw Error('injected')}})
  await withView(false,async(view,bank)=>{
    const scene={camera,nodes:[]}
    const times=[0,.499,.5,.501,2.525,...shutterSamples(shutter).map(s=>s.seconds),3.125]
    const images=new Map()
    for(const order of [times,times.slice().reverse(),[2.525,2.525,.5,2.525]]){
      const layers=[0xff0000,0x00ff00].map((color,i)=>{
        report.particles.created++
        const e=new ParticleEmitter3D({preset:'smoke',size:.95,radius:.05,count:8,seed:12+i,
          speed:.05,lifetime:2,loop:true,color,endColor:color}).attach(view)
        e.restart(i*.5)
        return e
      })
      try{
        for(const t of order){
          layers[0].update(t,[0,0,Math.sin(t-1.5)*.3])
          layers[1].update(t,[0,0,0])
          check(layers[1].activeCount===(t<.5?0:8),'Early emission')
          const image=bank.capture(scene,views)
          if(images.has(t))compare('seek '+t,images.get(t),image)
          else images.set(t,image)
        }
      }finally{for(const layer of layers){layer.dispose();report.particles.disposed++}}
    }
    check(view.render(scene).geometries===0,'Particle geometries retained')
  })
  if(!baseline)checkShadowFocus(createViewport)
  return report
}


// Studio light, 38 mm orthographic framing and 4 mm receiver-to-occluder separation.

export function shadowBox(w,h,d,x,y,z){
 const g=new BoxGeometry(w,h,d)
 g.translate(x,y,z)
 const n=g.attributes.position.count
 return {positions:g.attributes.position.array,normals:g.attributes.normal.array,uvs:g.attributes.uv.array,indices:g.index.array,
  weights:Float32Array.from({length:n*4},(_,i)=>+(i%4===0)),joints:new Uint16Array(n*4),surface:'eye',color:[.75,.74,.72]}
}
export function checkShadowFocus(createViewport){
 const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true})
 try{
 view.resize(400,400,1)
 const gl=canvas.getContext('webgl2')
 const center=[.03,1.61,.09],light=[3.3,4.2,5.4],reverse=[-3.3,-4.2,5.4]
 const camera={kind:'orthographic',height:.038,target:center,position:[.03,1.61,1.09]}
 const palette=new Float32Array(new Matrix4().makeTranslation(...center).elements)
 const receiver=shadowBox(.05,.05,.001,0,0,-.0005)
 const blocker=shadowBox(.003,.002,.00035,.00995,.00436,.004)
 const shifted=shadowBox(.003,.002,.00035,-.00995,.00436,.004)
 const focus={center,size:.05}
 function render(shadows,shadowFocus,position=light,lid=blocker){
  const live={parts:lid?[receiver,lid]:[receiver],palette}
  view.render({camera,nodes:[],live,sun:{position,intensity:2,shadows,shadowSize:2048,shadowFocus},ambient:.45})
  const pixels=new Uint8Array(400*400*4)
  gl.readPixels(0,0,400,400,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  return pixels
 }
 function diff(a,b){
  let changed=0,darker=0,peak=0
  for(let y=174;y<202;y++)for(let x=266;x<288;x++){
   const i=4*((399-y)*400+x)
   const d=a[i]-b[i]
   if(d)changed++
   if(d>0)darker++
   peak=Math.max(Math.abs(d),peak)
  }
  return {changed,darker,peak}
 }
 const base=render(false),legacy=render(true),on=render(true,focus)
 const result={legacy:diff(base,legacy),focused:diff(base,on),reverse:diff(render(false,focus,reverse),render(true,focus,reverse)),
  shifted:diff(base,render(true,focus,light,shifted)),absent:diff(base,render(true,focus,light,null)),
  returned:diff(on,render(true,focus)),reset:diff(legacy,render(true)),highBias:diff(base,render(true,{...focus,normalBias:.006}))}
 if(result.legacy.peak||result.focused.darker<450||result.focused.peak<35||
   ['reverse','absent','shifted','returned','reset','highBias'].some(k=>result[k].peak>1)||
   gl.getError()!==gl.NO_ERROR)throw Error('Live shadow coverage '+JSON.stringify(result))
 return result
 }finally{view.dispose()}
}
