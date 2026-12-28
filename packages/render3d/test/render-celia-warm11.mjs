// Match the portrait asset set. Measure loading separately from steady pose updates.
export async function check(reverse=false,trace=false){
  // Diagnostic only. Time calls on this view without forcing GPU synchronization.
  async function first(queue,frame,canvas,totals){
    if(!trace)return queue.first(frame)
    const gl=canvas.getContext('webgl2')
    const checked=new WeakSet()
    const types=new WeakMap()
    const keys=new Set()
    for(let proto=Object.getPrototypeOf(gl);proto&&proto!==Object.prototype;proto=Object.getPrototypeOf(proto)){
      for(const [key,descriptor] of Object.entries(Object.getOwnPropertyDescriptors(proto))){
        if(key!=='constructor'&&typeof descriptor.value==='function')keys.add(key)
      }
    }
    const saved=new Map()
    try{
      for(const key of keys){
        const fn=gl[key]
        saved.set(key,Object.getOwnPropertyDescriptor(gl,key))
        gl[key]=function(...args){
          const name=key==='getProgramInfoLog'
            ?(checked.has(args[0])?'logAfterLinkCheck':'logWithoutPriorCheck'):key
          const entry=totals[name]??={count:0,ms:0,maxMs:0}
          const start=performance.now()
          const result=fn.apply(this,args)
          const ms=performance.now()-start
          if(key==='shaderSource')types.set(args[0],args[1].match(/#define SHADER_TYPE (\w+)/)?.[1]??'other')
          if(key==='attachShader')types.set(args[0],types.get(args[1])??'unknown')
          if(key==='getProgramInfoLog'){
            const byType=entry.byType??={}
            const item=byType[types.get(args[0])??'unknown']??={count:0,ms:0}
            item.count++
            item.ms+=ms
          }
          if(key==='getProgramParameter'&&args[1]===gl.LINK_STATUS&&result)checked.add(args[0])
          entry.count++
          entry.ms+=ms
          entry.maxMs=Math.max(entry.maxMs,ms)
          return result
        }
      }
      return await queue.first(frame)
    }finally{
      for(const [key,descriptor] of saved){
        if(descriptor)Object.defineProperty(gl,key,descriptor)
        else delete gl[key]
      }
    }
  }
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {CharacterPreparation3D,FrameProfiler3D}=await import('@morvillestudios/maverick/production')
  const rows=[]
  const tiers=['original','cinematic','gameplay','rts','crowd']
  for(const tier of reverse?tiers.reverse():tiers){
    const url=tier==='original'?'/celia.glb':'/celia-leung.'+tier+'.glb'
    const bytes=await (await fetch(url)).arrayBuffer()
    const canvas=document.createElement('canvas')
    const view=createViewport(canvas,{studio:true})
    const queue=new CharacterPreparation3D(view),meter=new FrameProfiler3D(view)
    try{
      view.resize(400,400,1)
      const start=performance.now()
      await view.loadGLB('celia',bytes)
      const decodeMs=performance.now()-start
      const actor={id:'lead',asset:'celia',motion:{clip:'idle',seconds:0},
        portrait:{version:1,quality:'balanced',materials:{
          bodySkin:{role:'skin',thickness:.44,scattering:.67,gloss:.21},
          eyeBallMat:{role:'eye',irisDepth:.68,moisture:.75},
          corneaMat:{role:'eye',irisDepth:.18,moisture:.92}
        }}}
      const frame={actors:[actor],nodes:[],ambient:1,
        camera:{kind:'perspective',position:[0,1.52,.92],target:[0,1.5,0],fov:.72},
        sun:{position:[3,4,5],intensity:2,shadows:true,shadowSize:1024}}
      const glCalls=trace?{}:undefined
      const cold=await first(queue,frame,canvas,glCalls),warm=await queue.first(frame)
      if(warm.timing.newPrograms||cold.presentationPrograms)throw Error('Unexpected compilation '+tier)
      const timestamps=[]
      for(let i=0;i<=60;i++){
        timestamps.push(await new Promise(resolve=>requestAnimationFrame(resolve)))
        actor.motion.seconds=i/60
        const stats=meter.measure(i,()=>view.render(frame))
        if(!stats.draws||!stats.triangles||stats.status!=='ready')throw Error('Invalid draw '+tier)
      }
      const samples=meter.report().samples.slice(-60)
      if(samples.length!==60||samples.some(s=>s.newPrograms))throw Error('Unstable programs '+tier)
      function stats(values){
        if(!values.length)return null
        values.sort((a,b)=>a-b)
        const at=q=>values[Math.ceil(q*values.length)-1]
        return {n:values.length,median:at(.5),p95:at(.95),p99:at(.99)}
      }
      rows.push({tier,glCalls,bytes:bytes.byteLength,decodeMs,cold:cold.timing,warm:warm.timing,
        coldPrimeMs:cold.primeMs,warmPrimeMs:warm.primeMs,
        draws:samples[0].draws,triangles:samples[0].triangles,
        interval:stats(timestamps.slice(1).map((t,i)=>t-timestamps[i])),
        submit:stats(samples.map(s=>s.submitMs)),gpu:stats(samples.flatMap(s=>s.gpuMs===null?[]:[s.gpuMs]))})
    }finally{meter.dispose();queue.dispose();view.dispose()}
  }
  return {rows}
}
