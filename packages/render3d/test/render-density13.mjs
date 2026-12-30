export async function check(pictures,resolution){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {ParticleEmitter3D}=await import('@morvillestudios/maverick/production')
  const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true})
  view.resize(960,540,1)
  const bank=createCameraBank(view),gl=canvas.getContext('webgl2')
  const old=[-1,1].map((sign,i)=>new ParticleEmitter3D({
    preset:'smoke',position:[sign*2.94,.045,-1.26],seed:400+i,count:156,lifetime:6.5,
    size:.38,radius:1.8,speed:.054,wind:[-sign*.36,.008,.025],gravity:0,
    color:0x554d73,endColor:0x6581a8,loop:true
  }))
  const volumes=old.map(({settings:s})=>({center:s.position,seed:s.seed,wind:s.wind,
    color:s.endColor,density:1.9,radii:[3.7,.66,2.3],turbulence:1,cellSize:1.1}))
  const lights=[-1,1].map(sign=>({kind:'spot',position:[sign*2,3,0],target:[sign,.1,-1.26],
    color:sign<0?0xff7744:0x5599ff,intensity:32,angle:.5,shadows:true}))
  const camera={kind:'perspective',position:[0,1.2,6],target:[0,.22,-1.26],fov:.8}
  const floor={id:'floor',shape:'box',scale:[9,.1,6],position:[0,-.05,-1],color:0x303543}
  const bar={id:'bar',shape:'box',scale:[.25,2,.25],position:[0,1,2],color:0x827766}
  const nodes=[floor,bar,{id:'step',shape:'box',scale:[2,.3,.6],position:[-1,.15,-1]},
    {id:'head',shape:'sphere',position:[0,1.6,2],scale:[.6,.6,.6]},
    {id:'panel',shape:'box',position:[2,1.8,-3],scale:[2,1,.2],emissive:0x114499}]
  const field={seconds:175,volumes,samples:24}
  const report={pictures:pictures?{}:undefined}
  function inputs({air=field,lamps=lights,objects=nodes,eye=camera.position,bg=0x0a0923}={}){
    const panel={...camera,position:eye,id:'main',rect:[0,0,1,1],settings:air?{atmosphere:air}:{},lights:lamps}
    return [{camera,nodes:objects,background:bg,ambient:.85,sun:{position:[2.5,4,4.8],intensity:1.75}},[panel]]
  }
  function draw({save,...params}={}){
    bank.render(...inputs(params))
    if(save&&pictures)report.pictures[save]=canvas.toDataURL()
    const rgb=new Uint8Array(960*540*4)
    gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,rgb)
    if(gl.getError()!==gl.NO_ERROR)throw Error('Atmosphere GL error')
    return rgb
  }
  function diff(a,b,left=0,right=960,bottom=0,top=540){
    let count=0
    for(let y=bottom;y<top;y++)for(let x=left;x<right;x++){
      const i=(y*960+x)*4
      if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])count++
    }
    return count
  }
  function verify(name,value,condition){
    report[name]=value
    if(!condition(value))throw Error(name+' '+JSON.stringify(report[name]))
  }
  const exact=n=>n===0,visible=n=>n>500
  // Control only. Diffuse the signed smoke contribution, never the foreground image.
  function isolatedBlur(raw,off){
    const output=new Uint8ClampedArray(off),tmp=new Float32Array(raw.length)
    const weights=Array.from({length:25},(_,i)=>Math.exp(-((i-12)**2)/32))
    const total=weights.reduce((a,b)=>a+b)
    for(let y=0;y<540;y++)for(let x=0;x<960;x++){
      const i=4*(960*y+x)
      for(let k=0;k<25;k++){
        const j=4*(960*y+Math.min(959,Math.max(0,x+k-12)))
        for(let c=0;c<3;c++)tmp[i+c]+=weights[k]*(raw[j+c]-off[j+c])/total
      }
    }
    for(let y=0;y<540;y++)for(let x=0;x<960;x++)for(let c=0;c<3;c++){
      const i=4*(960*y+x)+c
      let delta=0
      for(let k=0;k<25;k++)delta+=weights[k]*tmp[4*(960*Math.min(539,Math.max(0,y+k-12))+x)+c]
      output[i]+=delta/total
    }
    if(pictures){
      const layer=document.createElement('canvas')
      layer.width=960;layer.height=540
      const pixels=new ImageData(960,540)
      for(let y=0;y<540;y++)pixels.data.set(output.subarray(3840*y,3840*(y+1)),3840*(539-y))
      layer.getContext('2d').putImageData(pixels,0,0)
      report.pictures.blur=layer.toDataURL()
    }
    return output
  }
  try{
    if(resolution){
      // Measure the two density fields alone. Keep readback and pixel comparisons out of timing.
      const {FrameProfiler3D}=await import('@morvillestudios/maverick/production')
      const meter=new FrameProfiler3D(view,10000)
      const next=()=>new Promise(requestAnimationFrame)
      const sample=i=>inputs({air:{...field,resolution,seconds:175+i/24}})
      try{
        const first=sample(0),start=performance.now()
        await bank.prepareFrameAsync(...first)
        const prepareMs=performance.now()-start
        bank.render(...first)
        gl.finish()
        const readyMs=performance.now()-start
        for(let i=0;i<24;i++){await next();bank.render(...sample(i))}
        let previous=await next(),initial=previous
        const frame=[]
        do{
          const input=sample(frame.length)
          meter.measure(frame.length,()=>bank.render(...input))
          const now=await next()
          frame.push(now-previous)
          previous=now
          if(document.hidden||gl.isContextLost())throw Error('Interrupted timing')
        }while(previous-initial<60000)
        const samples=meter.report().samples
        if(samples.length!==frame.length)throw Error('Incomplete timing')
        const debug=gl.getExtension('WEBGL_debug_renderer_info')
        const {version,hdr}=bank.diagnostics()
        return {version,hdr,resolution,prepareMs,readyMs,duration:previous-initial,
          gpu:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),ua:navigator.userAgent,
          raw:samples.map((s,i)=>[frame[i],s.submitMs,s.gpuMs,s.draws,s.passes])}
      }finally{meter.dispose()}
    }
    const off=draw({air:null,save:'clear'})
    for(const effect of old){effect.attach(view);effect.update(field.seconds)}
    const raw=draw({air:null,save:'raw'})
    const blurred=isolatedBlur(raw,off)
    verify('blurred',diff(blurred,raw),visible)
    verify('blurVisible',diff(blurred,off),visible)
    const soft={seconds:175,volumes:[],softParticles:true}
    const softened=draw({air:soft,save:'soft'})
    verify('particlePixels',diff(raw,softened),visible)
    verify('softVisible',diff(softened,off),visible)
    verify('softDepth',diff(softened,draw({air:{...soft,softness:.4}})),visible)
    verify('softForeground',diff(softened,off,474,486,260,346),exact)
    verify('fallbackRestored',diff(raw,draw({air:null})),exact)
    verify('softRepeat',diff(softened,draw({air:soft})),exact)
    for(const effect of old)effect.detach()
    const preview=new ParticleEmitter3D(old[0].settings,undefined,'gpu').attach(view)
    try{
      preview.update(field.seconds)
      const gpu=draw({air:soft})
      verify('gpuSmoke',diff(gpu,off),visible)
      verify('gpuForeground',diff(gpu,off,474,486,260,346),exact)
      preview.update(field.seconds+1)
      verify('gpuMotion',diff(gpu,draw({air:soft})),visible)
      preview.update(field.seconds)
      verify('gpuRepeat',diff(gpu,draw({air:soft})),exact)
    }finally{preview.dispose()}
    const wide=draw({save:'wide'})
    const mist={center:[0,1,-1],radii:[5,2.9,2.9],color:0xddeeff,
      wind:[.35,0,0],density:.18,seed:20,turbulence:.8}
    const haze={...field,volumes:[...volumes,mist]}
    verify('shafts',diff(draw({air:haze,save:'shafts'}),wide),visible)
    verify('bankPixels',diff(wide,off),visible)
    verify('foreground',diff(wide,off,474,486,260,346),exact)
    const half=draw({air:{...field,resolution:.5},save:'half'})
    verify('halfForeground',diff(half,off,474,486,260,346),exact)
    verify('halfBankPixels',diff(half,off),visible)
    verify('zero',diff(off,draw({air:{...field,volumes:volumes.map(v=>({...v,density:0}))}})),exact)
    verify('expired',diff(off,draw({air:{...field,volumes:volumes.map(v=>({...v,lifetime:1}))}})),exact)
    verify('wind',diff(wide,draw({air:{...field,volumes:volumes.map(v=>({...v,wind:v.wind.map(x=>-x)}))}})),visible)
    verify('motion',diff(wide,draw({air:{...field,seconds:176}})),visible)
    for(const [name,eye] of Object.entries({close:[3,.48,1.4],reverse:[0,1,-6],inside:[-2,.24,-1]}))
      verify(name,diff(draw({eye,save:name}),draw({eye,air:null})),visible)
    bank.resetHistory()
    verify('revisited',diff(wide,draw()),exact)
    const isolated={objects:[],bg:0}
    const both=draw(isolated)
    for(const [i,light] of lights.entries())
      verify('spot'+i,diff(both,draw({...isolated,lamps:[light]})),visible)
    const single=draw({...isolated,lamps:[lights[0]]})
    verify('lampOff',diff(single,draw({...isolated,lamps:[lights[0],{...lights[1],intensity:0}]})),exact)
    verify('movingLamp',diff(single,draw({...isolated,lamps:[{...lights[0],target:[0,0,-1]}]})),visible)
    const roof={id:'roof',shape:'box',position:[-1.6,1.6,-.6],scale:[2,.1,2],color:0}
    const shadow=castShadow=>draw({...isolated,objects:[{...roof,castShadow}],save:castShadow?'blocked':'unblocked'})
    verify('blocked',diff(shadow(true),shadow(false)),visible)
    const center=density=>draw({objects:[],lamps:[],bg:0xffffff,air:{...field,ambient:0,
      volumes:[{center:camera.target,radii:[1,1,1],density,turbulence:0}]}})[4*(270*960+480)]
    verify('attenuation',[center(0),center(.2),center(1)],([a,b,c])=>a>b&&b>c)
    return report
  }finally{
    for(const effect of old)effect.dispose()
    bank.dispose();view.dispose()
  }
}
