// Small WebGL2 replay for clock, camera and resource checks. Separate the
// full-resolution performance comparison from this deliberately small asset.
export async function check(encoded,offline=false,traceSmoke=false,angle){
  if(offline&&traceSmoke)throw Error('Smoke inspection requires live rendering')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank,createOfflineCapture3D}=await import('@morvillestudios/maverick/cinematic')
  const {ParticleEmitter3D}=await import('@morvillestudios/maverick/production')
  const canvas=document.createElement('canvas')
  const exporter=offline?createOfflineCapture3D(canvas,{studio:true}):null
  const view=exporter?.view??createViewport(canvas,{studio:true})
  const gl=canvas.getContext('webgl2')
  view.resize(320,180,1)
  const total=4823
  const ok=(x,message)=>{if(!x)throw Error(message)}
  const camera={kind:'perspective',position:[0,.1,4],target:[0,0,0],fov:.8}
  const panel={...camera,id:'main',rect:[0,0,1,1],look:'cel'}
  const feeds=[-1,1].map((x,i)=>({node:'display'+i,width:96,height:54,panel:{
    ...panel,id:'aux'+i,position:[2*x,.5,2],look:i?'realistic':'cel'
  }}))
  const options={feeds,profile:true}
  const effects=['smoke','sparks'].map((preset,i)=>new ParticleEmitter3D({
    preset,count:12,position:[i?.52:-.52,-.63,-.3],seed:400+i,wind:[.1,0,0],loop:true
  }).attach(view))
  const box=(id,position,scale,color)=>({id,shape:'box',position,scale,color,emissive:color})
  const stage=[box('floor',[0,-.82,0],[6,.1,4],0x131922),
    ...[-1,1].flatMap((x,i)=>[
      box('display'+i,[1.7*x,.45,-.6],[1.2,.675,.1],0),
      box('mark'+i,[x,-.75,.25],[.25,.02,.5],0x88aabb)
    ])]
  function sample(index){
    const seconds=index/24
    for(const effect of effects)effect.update(seconds)
    const nodes=Array.from({length:8},(_,i)=>box('walker'+i,[i*.5-1.75,
      -.5+.1*Math.sin(i+seconds*4),-1.2],[.14,.32,.08],0x1b4938))
    return {camera,nodes:[...stage,...nodes],ambient:.9,background:0x050511,actors:[
      {id:'hero',asset:'rig',position:[-.28+.24*Math.sin(seconds),-.52,0],scale:.58,
        motion:{clip:'walk',seconds:seconds%1}}
    ]}
  }
  function hash(rgba){
    let n=2166136261
    for(const v of rgba)n=Math.imul(n^v,16777619)
    return n>>>0
  }
  const expected=new Uint32Array(total)
  const start=performance.now()
  const resources=[]
  const diagnostic={}
  try{
    if(angle){
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      const backend=angle==='d3d11'?/Direct3D11/i:/Vulkan/i
      ok(gpu&&backend.test(gpu)&&/NVIDIA|AMD|Radeon|Intel/i.test(gpu)&&
        !/SwiftShader|llvmpipe|WARP|Basic Render|software/i.test(gpu),
        'Unverified '+angle+' hardware renderer: '+gpu)
      diagnostic.gpu=gpu
      diagnostic.samples=gl.getParameter(gl.SAMPLES)
      ok(diagnostic.samples===4,'Expected four samples on '+gpu+', got '+diagnostic.samples)
    }
    await view.loadGLB('rig',Uint8Array.from(atob(encoded),v=>v.charCodeAt(0)).buffer)
    for(let take=0;take<2;take++){
      const bank=exporter??createCameraBank(view)
      const initial=bank.evaluations
      try{
        await bank.prepareFrameAsync(sample(0),[panel],options)
        if(traceSmoke){
          const {inspectSmoke}=await import('/smoke-repeat13.mjs')
          return {...await inspectSmoke(view,gl,bank,sample,panel,options),...diagnostic}
        }
        let previous
        const pixels=new Uint8Array(320*180*4)
        async function render(index){
          if(exporter)return hash((await exporter.capture(sample(index),[panel],options)).rgba)
          if(index%121===0||previous!==index-1)bank.resetHistory()
          previous=index
          bank.render(sample(index),[panel],options)
          gl.readPixels(0,0,320,180,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          return hash(pixels)
        }
        for(let i=0;i<total;i++){
          const actual=await render(i)
          if(take)ok(actual===expected[i],'replay drift at '+i)
          else expected[i]=actual
        }
        for(let i=0;i<64;i++){
          const index=(i*3089+317)%total
          ok(await render(index)===expected[index],'seek drift at '+index)
        }
        ok(new Set(expected).size>total*.95,'stationary frames')
        const {samples,programs,textures,geometries}=bank.diagnostics()
        ok(samples.length===120,'unbounded timing history')
        ok(bank.evaluations-initial===total+65,'extra pose evaluation')
        resources.push({programs,textures,geometries})
      }finally{if(!exporter)bank.dispose()}
    }
    ok(JSON.stringify(resources[0])===JSON.stringify(resources[1]),'resource growth '+JSON.stringify(resources))
    ok(gl.getError()===gl.NO_ERROR,'WebGL error')
    return {frames:2*total,seeks:128,unique:new Set(expected).size,resources,elapsedMs:performance.now()-start,...diagnostic}
  }catch(error){
    if(diagnostic.gpu)throw Error(diagnostic.gpu+' ('+diagnostic.samples+' samples): '+error.message,{cause:error})
    throw error
  }finally{
    for(const effect of effects)effect.dispose()
    if(exporter)exporter.dispose()
    else view.dispose()
  }
}
