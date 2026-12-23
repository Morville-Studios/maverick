import {colorVariant} from './glb-probe.js'
import * as T from 'three'
import {GLTFLoader} from './loaders/GLTFLoader.js'

const now=()=>performance.now()
const read=async name=>(await fetch(name)).arrayBuffer()
function compare(a,b){
  if(!a.length||a.length!==b.length)throw Error('Invalid comparison')
  let max=0,sum=0,different=0
  for(let i=0;i<a.length;i++){
    const d=Math.abs(a[i]-b[i])
    sum+=d
    max=Math.max(max,d)
    if(d)different++
  }
  return {max,mean:sum/a.length,different}
}
function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d',{willReadFrequently:true})
}
function capture(renderer){
  const ctx=canvas(320,180)
  ctx.drawImage(renderer.domElement,0,0)
  return ctx.getImageData(0,0,320,180).data
}
async function textures(renderer,original,policy){
  const encoded=new Map()
  const data=new DataView(original),len=data.getUint32(12,true)
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(original,20,len)))
  const report={png:0,webp:0,pngMs:0,webpMs:0,sum:0,max:0,alpha:0,channels:0,heap:0}
  for(const image of meta.images){
    const v=meta.bufferViews[image.bufferView]
    const source=new Blob([new Uint8Array(original,28+len+v.byteOffset,v.byteLength)],{type:image.mimeType})
    report.png+=source.size
    const start=now(),bitmap=await createImageBitmap(source)
    report.pngMs+=now()-start
    const {width,height}=bitmap,c=canvas(width,height)
    c.drawImage(bitmap,0,0)
    bitmap.close()
    const a=c.getImageData(0,0,width,height).data
    const blob=await new Promise(resolve=>c.canvas.toBlob(resolve,'image/webp',.9))
    if(blob?.type!=='image/webp')throw Error('WebP unavailable')
    encoded.set(image.bufferView,new Uint8Array(await blob.arrayBuffer()))
    report.webp+=blob.size
    const t=now(),web=await createImageBitmap(blob)
    report.webpMs+=now()-t
    c.clearRect(0,0,width,height)
    c.drawImage(web,0,0)
    web.close()
    const b=c.getImageData(0,0,width,height).data
    const diff=compare(a,b)
    report.channels+=a.length
    report.sum+=diff.mean*a.length
    report.max=Math.max(report.max,diff.max)
    for(let i=3;i<a.length;i+=4)if(a[i]!==b[i])report.alpha++
    report.heap=Math.max(report.heap,performance.memory?.usedJSHeapSize??0)
    c.canvas.width=0
  }
  report.mean=report.sum/report.channels
  const {count,data:variant}=colorVariant(meta,new Uint8Array(original,28+len),encoded)
  report.policy=await (await fetch(policy,{method:'POST',body:variant})).json()
  report.colorModels={count,bytes:variant.byteLength,...await modelRuns(renderer,original,variant)}
  return report
}
async function models(renderer,original){
  const compressed=await read('/compressed')
  let unsupported
  try{await new GLTFLoader().parseAsync(compressed,'')}catch(e){unsupported=e.message}
  const start=now()
  const {MeshoptDecoder}=await import('./decoder.js')
  await MeshoptDecoder.ready
  const setup=now()-start
  return {unsupported,setup,...await modelRuns(renderer,original,compressed,MeshoptDecoder)}
}
function modelScene(scene){
  const materials=new Set(),geometry=new Set(),textures=new Set()
  scene.traverse(o=>{
    if(!o.isMesh)return
    geometry.add(o.geometry)
    materials.add(o.material)
    for(const v of Object.values(o.material))if(v?.isTexture)textures.add(v)
  })
  const bounds=new T.Box3().setFromObject(scene),center=bounds.getCenter(new T.Vector3())
  const camera=new T.PerspectiveCamera(40,320/180,.001,10000)
  camera.position.copy(center)
  camera.position.z+=bounds.getSize(new T.Vector3()).length()*1.6
  camera.lookAt(center)
  scene.add(new T.HemisphereLight(0xffffff,0xcccccc,3))
  scene.background=new T.Color(0x202030)
  return {camera,materials,textures,dispose(){
    for(const item of [...geometry,...materials,...textures])item.dispose()
    scene.traverse(o=>o.skeleton?.dispose())
    for(const bitmap of new Set([...textures].map(t=>t.image)))bitmap?.close?.()
  }}
}

async function modelRuns(renderer,original,compressed,decoder){
  const rows=[]
  let reference,baseline,different=0
  for(const packed of [false,true,true,false,false,true]){
    const loader=new GLTFLoader()
    if(packed&&decoder)loader.setMeshoptDecoder(decoder)
    const heap=()=>performance.memory?.usedJSHeapSize??0
    const initial=heap(),t=now()
    const {scene,animations}=await loader.parseAsync(packed?compressed:original,'')
    const decoded=now(),loaded=heap()
    const {camera,materials,textures,dispose}=modelScene(scene)
    renderer.render(scene,camera)
    const frames=[capture(renderer)]
    const startup=now()-t
    const mixer=new T.AnimationMixer(scene)
    for(const clip of animations){
      mixer.clipAction(clip).play()
      mixer.setTime(clip.duration*.37)
      renderer.render(scene,camera)
      frames.push(capture(renderer))
      mixer.stopAllAction()
    }
    const signature=JSON.stringify([...materials].map(m=>[m.name,m.color,m.opacity,m.metalness,m.roughness,m.transparent]))
    reference??=frames
    baseline??=signature
    if(signature!==baseline||frames.length!==reference.length)throw Error('Material or frame mismatch')
    const errors=frames.map((frame,i)=>compare(reference[i],frame))
    const pixels=errors.map(e=>e.different)
    different+=pixels.reduce((a,b)=>a+b,0)
    rows.push({packed,errors,decode:decoded-t,startup,initial,heap:Math.max(loaded,heap()),pixels,materials:materials.size,textures:textures.size})
    dispose()
  }
  return {rows,different}
}

// Keep the same loaded meshes, textures, camera and animation mixer through
// device destruction. A new renderer must upload the resources again.
async function animatedProbe(original,renderer){
  const {scene:root,animations}=await new GLTFLoader().parseAsync(original,'')
  // GLTFLoader supplies a Group. A real Scene gives both backends the same
  // opaque background and keeps the clip bindings relative to the model.
  const scene=new T.Scene()
  scene.add(root)
  const {camera,materials,textures,dispose}=modelScene(scene)
  const mixer=new T.AnimationMixer(root)
  const bones=[],morphs=[]
  root.traverse(o=>{
    if(o.isBone)bones.push(o)
    if(o.morphTargetInfluences?.length)morphs.push(o.morphTargetInfluences)
  })
  if(!bones.length)throw Error('Missing actor joints')
  let reference
  function sample(r){
    r.setSize(320,180)
    const frames=[],times=[],poses=[],redraw=[],weights=[],neutral=[]
    for(const clip of [null,...animations]){
      if(clip){
        mixer.clipAction(clip).play()
        mixer.setTime(clip.duration*.37)
      }
      const start=now()
      r.render(scene,camera)
      const frame=capture(r)
      times.push(now()-start)
      if(frame[3]!==255)throw Error('Unexpected transparent background')
      if(!frame.some((x,i)=>i%4===0&&x>100))throw Error('Empty actor '+(clip?.name??'rest'))
      frames.push(frame)
      poses.push(bones.flatMap(bone=>bone.matrixWorld.elements))
      r.render(scene,camera)
      redraw.push(compare(frame,capture(r)).different)
      // Diagnostic only. Restore all authored weights before the next sample.
      const values=morphs.map(group=>group.slice())
      weights.push(values.flat())
      try{
        for(const group of morphs)group.fill(0)
        r.render(scene,camera)
        neutral.push(capture(r))
      }finally{
        values.forEach((row,i)=>row.forEach((v,j)=>{morphs[i][j]=v}))
      }
      mixer.stopAllAction()
    }
    return {frames,times,poses,redraw,weights,neutral}
  }
  try{reference=sample(renderer)}catch(error){dispose();throw error}
  return {
    pause(r){
      const clip=animations.find(c=>c.name==='walk')
      const at=clip.duration*.37
      mixer.clipAction(clip).play()
      const draw=target=>{target.render(scene,camera);return capture(target)}
      mixer.setTime(at)
      const paused=draw(r)
      mixer.update(1/24)
      const following=draw(r)
      if(!compare(paused,following).different)throw Error('Static motion control')
      mixer.setTime(at)
      return next=>{
        next.setSize(320,180)
        const held=compare(paused,draw(next))
        mixer.update(1/24)
        const advanced=compare(following,draw(next))
        mixer.stopAllAction()
        return {clip:clip.name,at,held,advanced}
      }
    },
    reset:()=>mixer.stopAllAction(),
    info:{morphs:morphs.length,active:reference.weights.map(row=>row.filter(Boolean).length),bones:bones.length,redraw:reference.redraw,clips:animations.map(clip=>clip.name),materials:materials.size,textures:textures.size,times:reference.times},
    draw(r,previous){
      const {frames,times,poses,redraw,weights,neutral}=sample(r)
      const noMorph=neutral.map((frame,i)=>compare(frame,reference.neutral[i]))
      const weightError=weights.map((row,i)=>compare(row,reference.weights[i]).max)
      if(weightError.some(e=>!Number.isFinite(e)||e>1e-10))throw Error('Actor weight mismatch '+weightError)
      const jointError=poses.map((pose,i)=>compare(pose,reference.poses[i]).max)
      if(jointError.some(e=>!Number.isFinite(e)||e>1e-10))throw Error('Actor pose mismatch '+jointError)
      const errors=frames.map((frame,i)=>compare(frame,reference.frames[i]))
      const repeat=previous&&frames.map((frame,i)=>compare(frame,previous[i]))
      return {frames,report:{errors,repeat,times,redraw,jointError,noMorph,weightError}}
    },
    dispose
  }
}

async function scenes(renderer,ref){
  renderer.setSize(320,180)
  const output={}
  for(const kind of ['2D','iso','3D','mixed']){
    const flat=kind==='2D',ortho=flat||kind==='iso'
    const camera=ortho?new T.OrthographicCamera(-3.2,3.2,1.8,-1.8,.1,50):new T.PerspectiveCamera(48,320/180,.1,50)
    camera.position.set(0,0,5)
    if(!flat)camera.position.set(3,3,3)
    camera.lookAt(0,0,0)
    const scene=new T.Scene()
    scene.background=new T.Color(0x102434)
    const geometry=flat?new T.PlaneGeometry(.38,.38):new T.BoxGeometry(.38,.38,.38)
    const material=flat?new T.MeshBasicMaterial({color:0xf3c660}):new T.MeshStandardMaterial({color:0xf3c660})
    scene.add(new T.HemisphereLight(0xffffff,0x888888,3))
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const mesh=new T.Mesh(geometry,material)
      mesh.position.set(i*.55,flat?j*.55:0,flat?0:j*.55)
      scene.add(mesh)
    }
    const sprite=new T.Sprite(new T.SpriteMaterial({color:0x4ae0c1}))
    if(kind==='mixed'){sprite.position.y=1;scene.add(sprite)}
    const times=[]
    let frame
    for(let i=0;i<23;i++){
      const t=now()
      renderer.render(scene,camera)
      frame=capture(renderer)
      if(i>=3)times.push(now()-t)
    }
    times.sort((a,b)=>a-b)
    ref[kind]??=frame
    if(!frame.some((x,i)=>i%4===0&&x>100))throw Error('Empty '+kind)
    output[kind]={median:times[9],p95:times[18],...compare(frame,ref[kind])}
    material.dispose();geometry.dispose();sprite.material.dispose()
  }
  return output
}
function post(r){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=2
  const target=new T.RenderTarget(320,180)
  const material=new T.ShaderMaterial({
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(0.,1.,0.,1.);}'
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
  scene.add(quad)
  const copy=new T.MeshBasicMaterial({map:target.texture})
  try{
    r.setRenderTarget(target)
    r.render(scene,camera)
    r.setRenderTarget(null)
    quad.material=copy
    r.render(scene,camera)
    return Array.from(capture(r).slice(0,4))
  }catch(e){return String(e)}
  finally{r.setRenderTarget(null);target.dispose();material.dispose();copy.dispose();quad.geometry.dispose()}
}
export async function probe(policy){
  const renderer=new T.WebGLRenderer()
  const gl=renderer.getContext()
  const dbg=gl.getExtension('WEBGL_debug_renderer_info')
  const ref={},result={browser:navigator.userAgent,device:dbg&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)}
  result.gl=await scenes(renderer,ref)
  result.post=post(renderer)
  const original=await read('/original')
  result.models=await models(renderer,original).catch(e=>({error:e.stack}))
  result.textures=await textures(renderer,original,policy).catch(e=>({error:e.stack}))
  result.xr=await navigator.xr?.isSessionSupported('immersive-vr')
  const {WebGPURenderer}=await import('./three.webgpu.js')
  const actor=await animatedProbe(original,renderer)
  const renderers=[renderer]
  result.actor=actor.info
  for(const forceWebGL of [false,true]){
    const branch=result[forceWebGL?'fallback':'gpu']={}
    const r=new WebGPURenderer({forceWebGL})
    try{
      await r.init()
      renderers.push(r)
      branch.native=!!r.backend.isWebGPUBackend
      branch.xr=typeof r.xr?.setSession
      branch.scenes=await scenes(r,ref)
      const before=actor.draw(r)
      branch.actor=before.report
      branch.post=post(r)
      if(branch.native){
        const resume=actor.pause(r)
        const start=now()
        let timer
        const loss=new Promise(resolve=>{
          timer=setTimeout(()=>resolve(false),3000)
          r.onDeviceLost=()=>resolve(true)
        })
        r.backend.device.destroy()
        branch.loss=await loss
        clearTimeout(timer)
        if(!branch.loss)throw Error('Missing device loss callback')
        const next=new WebGPURenderer()
        await next.init()
        renderers.push(next)
        const recovery=branch.recovery={native:!!next.backend.isWebGPUBackend}
        recovery.motion=resume(next)
        recovery.elapsed=now()-start
        recovery.actor=actor.draw(next,before.frames).report
        recovery.scenes=await scenes(next,ref)
        recovery.post=post(next)
      }
    }catch(e){branch.error=e.stack}
    finally{actor.reset()}
  }
  // Shared materials notify every renderer when disposed. Release them first.
  try{actor.dispose()}finally{for(const r of renderers)r.dispose()}
  return result
}
