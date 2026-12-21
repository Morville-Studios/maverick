import * as T from 'three'

export const passes=['beauty','alpha','depth','normal','id','shadow','motion']

// WebGL readback is deliberately synchronous so a resolved frame owns its pixels.
export function readPixels(renderer,pass='beauty'){
  const gl=renderer.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const rgba=new Uint8Array(w*h*4)
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
  if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL capture failed')
  const row=w*4,tmp=new Uint8Array(row)
  for(let y=0;y<Math.floor(h/2);y++){
    const a=y*row,b=(h-1-y)*row
    tmp.set(rgba.subarray(a,a+row));rgba.copyWithin(a,b,b+row);rgba.set(tmp,b)
  }
  if(pass==='alpha'||pass==='shadow')for(let i=0;i<rgba.length;i+=4){
    rgba[i]=rgba[i+1]=rgba[i+2]=rgba[i+3];rgba[i+3]=255
  }
  return {width:w,height:h,rgba,pass}
}

export function captureMaterials(renderer){
  const shadow=new T.ShadowMaterial()
  const normal=new T.MeshNormalMaterial()
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  const ids=new Map(),labels=new Map()
  function objectMaterial(obj){
    const parts=[]
    for(let o=obj;o.parent;o=o.parent)parts.push(o.name||String(o.parent.children.indexOf(o)))
    const key=parts.reverse().join('/')
    let material=ids.get(key)
    if(!material){
      let id=2166136261
      for(const c of key)id=Math.imul(id^c.charCodeAt(0),16777619)>>>0
      id=(id&0xffffff)||1
      if(labels.has(id))throw Error('Object ID collision')
      labels.set(id,key)
      material=new T.MeshBasicMaterial({color:id,toneMapped:false})
      ids.set(key,material)
    }
    return material
  }
  return {
    labels,
    draw(pass,scene,lens,draw){
      if(!passes.includes(pass)||pass==='beauty')throw Error('Invalid data pass')
      const bg=scene.background,alpha=renderer.getClearAlpha(),color=renderer.getClearColor(new T.Color())
      const restored=[]
      try{
        scene.background=null
        renderer.setClearColor(pass==='depth'?0xffffff:0,pass==='alpha'||pass==='shadow'?0:1)
        if(pass!=='alpha')scene.traverse(o=>{
          if(!o.isMesh)return
          restored.push([o,o.material])
          o.material=pass==='shadow'?shadow:pass==='normal'?normal:pass==='depth'?depth:objectMaterial(o)
        })
        draw(lens)
      }finally{
        for(const [o,m] of restored)o.material=m
        scene.background=bg;renderer.setClearColor(color,alpha)
      }
    },
    dispose(){
      shadow.dispose();normal.dispose();depth.dispose()
      for(const m of ids.values())m.dispose()
      ids.clear();labels.clear()
    }
  }
}

// The host checkpoints next only after its sink has accepted the entire frame.
export async function captureRange({start,end,rate,sample,render,write,signal,channels=['beauty'],audioRate=48000}){
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||
     !Number.isFinite(rate)||rate<=0||!Number.isSafeInteger(audioRate)||audioRate<=0||
     !channels.length||new Set(channels).size!==channels.length||channels.some(p=>!passes.includes(p)))
    throw RangeError('Invalid capture request')
  let next=start
  for(;next<end;next++){
    if(signal?.aborted)break
    const state=await sample(next,next/rate)
    const images={}
    for(const channel of channels){
      if(signal?.aborted)break
      images[channel]=await render(state,channel)
    }
    if(signal?.aborted)break
    await write({index:next,seconds:next/rate,audioStart:Math.round(next*audioRate/rate),
      audioEnd:Math.round((next+1)*audioRate/rate),images})
  }
  return {next,complete:next===end}
}

export function playback({rate,end,restore,show,events=[]}){
  if(!(rate>0&&Number.isFinite(rate)&&Number.isSafeInteger(end)&&end>0))throw RangeError('Invalid take')
  let cursor=-1,closed=false
  function stop(){if(closed)return;closed=true;restore()}
  function seek(index,emit=false){
    if(closed)return
    if(!Number.isSafeInteger(index)||index<0)throw RangeError('Invalid time')
    try{
      if(emit)for(const event of events)if(event.frame>cursor&&event.frame<=index&&event.frame<end)event.fire()
      cursor=index
      if(index>=end)stop()
      else show(index,index/rate)
    }catch(e){stop();throw e}
  }
  return {seek,advance:index=>seek(index,true),skip:stop,dispose:stop}
}

// Stateless stratified sub-frame samples for a pure host sampler. Never sample
// outside this shot. Integrate scene-linear values before display conversion.
export function shutterSamples({frame,rate,start=0,end=Infinity,angle=180,count=4,seed=0}){
  if(!Number.isSafeInteger(frame)||!Number.isInteger(count)||count<1||count>64||
    !Number.isFinite(rate)||rate<=0||!Number.isFinite(angle)||angle<0||angle>360||
    !(start<=frame&&frame<end&&start>=0)||!Number.isSafeInteger(seed))throw RangeError('Invalid shutter')
  let x=(seed^Math.imul(frame+1,2654435761))>>>0
  const random=()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296)
  const lo=Math.max(start,frame-angle/720),hi=Math.min(end,frame+angle/720)
  return Array.from({length:count},(_,i)=>({
    seconds:(lo+(i+random())*(hi-lo)/count)/rate,
    jitter:[random()-.5,random()-.5]
  }))
}

export async function accumulate(samples,draw){
  if(!samples.length)throw Error('Empty exposure')
  let sum,w,h
  for(const mark of samples){
    const {rgba,width,height}=await draw(mark)
    if(!sum){w=width;h=height;sum=new Float32Array(4*w*h)}
    if(width!==w||height!==h||rgba.length!==sum.length)throw Error('Exposure dimensions changed')
    for(let i=0;i<sum.length;i++){
      const v=rgba[i]/255
      sum[i]+=i%4===3?v:v<=.04045?v/12.92:((v+.055)/1.055)**2.4
    }
  }
  const rgba=new Uint8ClampedArray(sum.length)
  for(let i=0;i<sum.length;i++){
    const v=sum[i]/samples.length
    rgba[i]=255*(i%4===3?v:v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)
  }
  return {rgba,width:w,height:h}
}
