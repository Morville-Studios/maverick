import {crowdPass,requireCrowdData} from './crowd.js'
import {readDisplayBytes} from '../display-read.js'
import * as T from 'three'
import {portraitPass} from '../portrait-binding.js'

export const passes=['beauty','alpha','depth','normal','id','shadow','motion']

// WebGL readback is deliberately synchronous so a resolved frame owns its pixels.
export function readPixels(renderer,pass='beauty',target,transfer){
  const gl=renderer.getContext()
  if(gl.isContextLost())throw Error('WebGL context lost during capture')
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  if(target&&(target.width!==w||target.height!==h||target.rgba.length!==w*h*4))
    throw RangeError('Invalid capture target')
  const rgba=target?.rgba??new Uint8Array(w*h*4)
  if(transfer)transfer.read(gl,rgba)
  else readDisplayBytes(gl,rgba)
  if(pass==='alpha'||pass==='shadow')for(let i=0;i<rgba.length;i+=4){
    rgba[i]=rgba[i+1]=rgba[i+2]=rgba[i+3];rgba[i+3]=255
  }
  return target??{width:w,height:h,rgba,pass}
}

export function captureMaterials(renderer){
  const shadow=new T.ShadowMaterial()
  const normal=new T.MeshNormalMaterial()
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  const ids=new Map(),labels=new Map(),objects=new Map()
  const particleMaterial=new T.MeshBasicMaterial({toneMapped:false})
  function label(key){
    let id=2166136261
    for(const c of key)id=Math.imul(id^c.charCodeAt(0),16777619)>>>0
    id=(id&0xffffff)||1
    while(labels.has(id)&&labels.get(id)!==key){
      if(labels.size>=0xffffff)throw Error('Object ID space exhausted')
      id=(id+1)&0xffffff||1
    }
    labels.set(id,key)
    return id
  }
  function objectMaterial(obj){
    const parts=[]
    let owner
    for(let o=obj;o.parent;o=o.parent){
      parts.push(o.name||String(o.parent.children.indexOf(o)))
      if(!owner&&o.userData.frameNodeId)owner={kind:'node',id:o.userData.frameNodeId}
      if(!owner&&o.userData.actorId)owner={kind:'actor',id:o.userData.actorId}
    }
    // Retain existing label bytes. Two identically named subtrees may share
    // a path, so disambiguate different authored owners within this capture.
    const path=parts.reverse().join('/')
    let key=path
    for(let suffix=1;;suffix++){
      let entry=ids.get(key)
      if(!entry){
        const id=label(key)
        entry={id,material:new T.MeshBasicMaterial({color:id,toneMapped:false})}
        ids.set(key,entry)
      }
      const other=objects.get(entry.id)
      if(!owner||!other||other.kind===owner.kind&&other.id===owner.id){
        if(owner)objects.set(entry.id,owner)
        return entry.material
      }
      key=path+'#'+suffix
    }
  }
  return {
    labels,objects,
    draw(pass,scene,lens,draw){
      if(!passes.includes(pass)||pass==='beauty')throw Error('Invalid data pass')
      const bg=scene.background,alpha=renderer.getClearAlpha(),color=renderer.getClearColor(new T.Color())
      const restored=[]
      const temporary=[]
      const matrices=new Map()
      const emitters=new Set()
      try{
        scene.background=null
        renderer.setClearColor(pass==='depth'?0xffffff:0,pass==='alpha'||pass==='shadow'?0:1)
        if(pass!=='alpha')scene.traverseVisible(o=>{
          if(!o.isMesh)return
          requireCrowdData(o,'bindDataPass')
          // Live crowds decode transforms in their own vertex shader.
          if(o.geometry.isInstancedBufferGeometry&&o.userData.bindDataPass){
            restored.push([o,o.material])
            const base=pass==='shadow'?shadow:pass==='normal'?normal:pass==='depth'?depth:particleMaterial
            o.material=crowdPass(o,pass,base,label)
            temporary.push(o.material)
            return
          }
          if(o.userData.particleReference){
            matrices.set(o,o.instanceMatrix)
            o.instanceMatrix=o.userData.particleReference().instanceMatrix
          }
          restored.push([o,o.material,o.instanceColor])
          if(pass==='id'&&o.isInstancedMesh&&o.userData.particleId){
            const name=o.userData.particleId
            if(emitters.has(name))throw Error('Duplicate particle capture ID '+name)
            emitters.add(name)
            const tint=new T.Color()
            restored.at(-1).push(o.instanceColor.array.slice())
            for(let i=0;i<o.count;i++)o.setColorAt(i,tint.setHex(label(name+'-'+i)))
            o.instanceColor.needsUpdate=true
            o.material=particleMaterial
            return
          }
          // Three multiplies the ID by each particle's tint even on a basic material.
          if(pass==='id'&&o.isInstancedMesh)o.instanceColor=null
          const data=pass==='shadow'?shadow:pass==='normal'?normal:pass==='depth'?depth:objectMaterial(o)
          o.material=portraitPass(o.material,data)
          if(o.material!==data)temporary.push(o.material)
        })
        draw(lens)
      }finally{
        for(const material of temporary)material.dispose()
        for(const [mesh,matrix] of matrices)mesh.instanceMatrix=matrix
        for(const [o,m,tint,colors] of restored){
          o.material=m
          if(colors){tint.array.set(colors);tint.needsUpdate=true}
          if(pass==='id'&&o.isInstancedMesh)o.instanceColor=tint
        }
        scene.background=bg;renderer.setClearColor(color,alpha)
      }
    },
    dispose(){
      shadow.dispose();normal.dispose();depth.dispose();particleMaterial.dispose()
      for(const entry of ids.values())entry.material.dispose()
      ids.clear();labels.clear();objects.clear()
    }
  }
}

function clock(rate){
  const numeric=typeof rate==='number'
  const n=numeric?rate:rate?.numerator,d=numeric?1:rate?.denominator
  if(!(n>0&&Number.isFinite(n)&&Number.isSafeInteger(d)&&d>0&&(numeric||Number.isSafeInteger(n))))
    throw RangeError('Invalid frame rate')
  return {
    seconds:index=>index*d/n,
    audio(index,hz){
      // Round integer ratios exactly, including half-sample boundaries.
      if(!Number.isSafeInteger(n))return Math.round(index*hz/n)
      return Number((BigInt(index)*BigInt(hz)*BigInt(d)+BigInt(n)/2n)/BigInt(n))
    }
  }
}

// The host checkpoints next only after its sink has accepted the entire frame.
export async function captureRange({start,end,rate,sample,render,write,signal,channels=['beauty'],audioRate=48000}){
  const t=clock(rate)
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||
     !Number.isSafeInteger(audioRate)||audioRate<=0||
     !channels.length||new Set(channels).size!==channels.length||channels.some(p=>!passes.includes(p)))
    throw RangeError('Invalid capture request')
  if(!Number.isSafeInteger(t.audio(end,audioRate)))throw RangeError('Invalid audio range')
  let next=start
  for(;next<end;next++){
    if(signal?.aborted)break
    const state=await sample(next,t.seconds(next))
    const images={}
    for(const channel of channels){
      if(signal?.aborted)break
      images[channel]=await render(state,channel)
    }
    if(signal?.aborted)break
    await write({index:next,seconds:t.seconds(next),audioStart:t.audio(next,audioRate),
      audioEnd:t.audio(next+1,audioRate),images})
  }
  return {next,complete:next===end}
}

// One frame in flight. Progress is reported only after the writer confirms
// ownership, so a failed or cancelled write never advances the checkpoint.
export async function captureSequence({width,height,progress,yieldEvery=8,...plan}){
  if(![width,height,yieldEvery].every(n=>Number.isSafeInteger(n)&&n>0)||
    !Number.isSafeInteger(width*height*4))
    throw RangeError('Invalid sequence dimensions, cadence or audio range')
  const started=performance.now()
  let frames=0,bytes=0,slowestMs=0,frameStart=started
  const report=next=>{
    const elapsedMs=performance.now()-started
    return {next,complete:next===plan.end,frames,bytes,elapsedMs,slowestMs,
      fps:elapsedMs===0?0:frames*1000/elapsedMs}
  }
  const result=await captureRange({...plan,
    sample(frame,seconds){
      frameStart=performance.now()
      return plan.sample(frame,seconds)
    },
    async render(state,pass){
      const pixels=await plan.render(state,pass)
      if(pixels.width!==width||pixels.height!==height||
         !(pixels.rgba instanceof Uint8Array||pixels.rgba instanceof Uint8ClampedArray)||
         pixels.rgba.length!==width*height*4)
        throw RangeError('Unexpected '+pass+' frame dimensions or pixel format')
      return pixels
    },
    async write(frame){
      await plan.write(frame)
      frames++
      bytes+=width*height*4*Object.keys(frame.images).length
      slowestMs=Math.max(slowestMs,performance.now()-frameStart)
      await progress?.(report(frame.index+1))
      // Let cancellation, paints and other browser input through even with a synchronous sink.
      if(frames%yieldEvery===0&&frame.index+1<plan.end&&!plan.signal?.aborted)
        await new Promise(resolve=>setTimeout(resolve,0))
    }
  })
  return report(result.next)
}

/** Camera samples are immutable. On resume, rebuild one preceding reference
 * for motion only. A cut or a newly visible view starts with zero motion. */
export async function captureTake({bank,sample,...plan}){
  const motion=plan.channels?.includes('motion')
  let previous
  const timeline=clock(plan.rate)
  return captureSequence({...plan,
    async sample(index,seconds){
      if(motion&&index===plan.start&&index>0){
        const prior=await sample(index-1,timeline.seconds(index-1))
        if(plan.signal?.aborted)return
        previous=bank.reference(prior.frame,prior.views,prior.options)
      }
      const state=await sample(index,seconds)
      if(!motion||plan.signal?.aborted)return state
      const current=bank.reference(state.frame,state.views,state.options)
      const from=new Map(current)
      if(!state.cut&&previous)for(const id of current.keys()){
        if(previous.has(id))from.set(id,previous.get(id))
      }
      previous=current
      return {...state,options:{...state.options,previous:from}}
    },
    render({frame,views,options},pass){return bank.capture(frame,views,pass,options)}
  })
}

export function playback({rate,end,restore,show,events=[]}){
  const t=clock(rate)
  if(!(Number.isSafeInteger(end)&&end>0))throw RangeError('Invalid take')
  const ordered=[...events].sort((a,b)=>a.frame-b.frame)
  if(ordered.some(e=>!Number.isSafeInteger(e.frame)||e.frame<0||typeof e.fire!=='function'))
    throw RangeError('Invalid take event')
  const fired=new Set()
  let cursor=-1,closed=false
  function stop(){if(closed)return;closed=true;restore()}
  function seek(index,emit=false){
    if(closed)return
    if(!Number.isSafeInteger(index)||index<0)throw RangeError('Invalid time')
    try{
      if(emit)for(const event of ordered){
        if(event.frame>index||event.frame>=end)break
        if(event.frame<=cursor||fired.has(event))continue
        fired.add(event)
        event.fire()
        if(closed)return
      }
      cursor=index
      if(index>=end)stop()
      else show(index,t.seconds(index))
    }catch(e){stop();throw e}
  }
  return {seek,advance:index=>seek(index,true),skip:stop,dispose:stop}
}

// Stateless stratified sub-frame samples for a pure host sampler. Never sample
// outside this shot. Integrate scene-linear values before display conversion.
export function shutterSamples({frame,rate,start=0,end=Infinity,angle=180,count=4,seed=0}){
  const t=clock(rate)
  if(!Number.isSafeInteger(frame)||!Number.isInteger(count)||count<1||count>64||
    !Number.isFinite(angle)||angle<0||angle>360||
    !(start<=frame&&frame<end&&start>=0)||!Number.isSafeInteger(seed))throw RangeError('Invalid shutter')
  let x=(seed^Math.imul(frame+1,2654435761))>>>0
  const random=()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296)
  const lo=Math.max(start,frame-angle/720),hi=Math.min(end,frame+angle/720)
  return Array.from({length:count},(_,i)=>({
    seconds:t.seconds(lo+(i+random())*(hi-lo)/count),
    jitter:[random()-.5,random()-.5]
  }))
}

const decode=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
const encode=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)

// Exact keys avoid rounding neighboring colors into a shared bin.
export function exposureCache(count=0){
  const linear=Float64Array.from({length:256},(_,i)=>decode(i/255))

  if(count===2){
    // Ordered RGBA8 pairs fit in two byte tables. Match the Float32
    // accumulator's rounding after each addition, including linear alpha.
    const pair=new Uint8ClampedArray(131072)
    const {fround}=Math
    for(let a=0;a<256;a++)for(let b=0;b<256;b++){
      const i=a*256+b
      pair[i]=encode(fround(fround(linear[a])+linear[b])/2)
      pair[i+65536]=255*(fround(fround(a/255)+b/255)/2)
    }
    return {pair}
  }
  const keys=new Float64Array(16384),values=new Uint8ClampedArray(keys.length)
  return {linear,display(v){
    const key=(v*16383)|0
    if(keys[key]!==v){
      keys[key]=v
      values[key]=encode(v)
    }
    return values[key]
  }}
}

export function accumulate(samples,draw){
  return integrate(samples,draw)
}

export async function integrate(samples,draw,cache){
  if(!samples.length)throw Error('Empty exposure')
  if(cache?.pair&&samples.length===2){
    const {pair}=cache
    const first=await draw(samples[0])
    const {width,height}=first
    if(first.rgba.length!==width*height*4)throw Error('Exposure dimensions changed')
    const rgba=new Uint8ClampedArray(first.rgba)
    const second=await draw(samples[1]),b=second.rgba
    if(second.width!==width||second.height!==height||b.length!==rgba.length)throw Error('Exposure dimensions changed')
    for(let i=0;i<rgba.length;i+=4){
      rgba[i]=pair[rgba[i]*256+b[i]]
      rgba[i+1]=pair[rgba[i+1]*256+b[i+1]]
      rgba[i+2]=pair[rgba[i+2]*256+b[i+2]]
      rgba[i+3]=pair[65536+rgba[i+3]*256+b[i+3]]
    }
    return {rgba,width,height}
  }
  let sum,w,h
  for(const mark of samples){
    const {rgba,width,height}=await draw(mark)
    if(!sum){w=width;h=height;sum=new Float32Array(4*w*h)}
    if(width!==w||height!==h||rgba.length!==sum.length)throw Error('Exposure dimensions changed')
    if(cache){
      const {linear}=cache
      for(let i=0;i<sum.length;i+=4){
        sum[i]+=linear[rgba[i]]
        sum[i+1]+=linear[rgba[i+1]]
        sum[i+2]+=linear[rgba[i+2]]
        sum[i+3]+=rgba[i+3]/255
      }
      continue
    }
    for(let i=0;i<sum.length;i++){
      const v=rgba[i]/255
      sum[i]+=i%4===3?v:decode(v)
    }
  }
  const rgba=new Uint8ClampedArray(sum.length)
  for(let i=0;i<sum.length;i++){
    const v=sum[i]/samples.length
    rgba[i]=i%4===3?255*v:cache?cache.display(v):encode(v)
  }
  return {rgba,width:w,height:h}
}
