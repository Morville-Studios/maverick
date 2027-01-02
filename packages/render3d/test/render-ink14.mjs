// Run check() in a browser module with the installed engine to get a standalone
// prop illustration. The regression harness adds a rig and checks all presets.
export async function check(encoded,cost){
  const {createGraphicsSession3D,GraphicsUnavailable3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank,captureInkFrame,illustrate,inkTiles,composeInk,inkPasses,inkPresets}=await import('@morvillestudios/maverick/cinematic')
  const host=document.createElement('div')
  let bank,session
  const assert=(ok,why)=>{if(!ok)throw Error(why)}
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.7}
  const panel={...camera,id:'main',rect:[0,0,1,1]}
  const data={camera,ambient:1,nodes:[{id:'seat',shape:'box',position:[-.5,-.2,0],color:0xdc9966},
    {id:'prop',shape:'sphere',position:[0,.1,.55],color:0x46bcda}],
    actors:encoded?[{asset:'rig',id:'guest',position:[.48,-.42,0]}]:[]}
  function same(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i])}
  try{
    session=await createGraphicsSession3D(host,{backend:'auto',studio:true})
    const {view,canvas,info}=session
    assert(info.requested==='auto'&&info.actual==='webgl2'&&info.reason?.includes('cinematic'),'silent camera fallback')
    if(encoded){
      let refused=false
      try{await session.switchBackend('webgpu')}
      catch(e){
        if(!(e instanceof GraphicsUnavailable3D)||e.fallback!=='webgl2'||!e.message.includes('cinematic'))throw e
        refused=true
      }
      assert(refused&&session.view===view&&session.canvas===canvas&&host.children.length===1,'failed override replaced live view')
    }
    bank=createCameraBank(view)
    session.resize(256,192,1)
    if(encoded)await session.loadGLB('rig',Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
    const settings={preset:'manga',background:'transparent'}
    if(!encoded)return illustrate(captureInkFrame(bank,data,[panel],'prop-0'),{settings})
    const latest=()=>bank.diagnostics().samples.at(-1)?.sequence??0
    if(cost){
      const {GpuTiming}=await import('/dist/gpu-timing.js')
      const ink=inkPresets.includes(cost)
      const bands={'two-band':2,'four-band':4}[cost]
      assert(ink||bands||['realistic','cel','anime'].includes(cost),'unknown cost profile')
      const gl=canvas.getContext('webgl2')
      const timer=new GpuTiming(gl)
      try{
        const adapter=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
        assert(timer.supported&&!/software|swiftshader/i.test(adapter),'hardware timing required')
        const panels=[{...panel,...(ink?{}:bands?{look:'anime',settings:{
          look:'anime',bands,ink:1,inkColor:0,inkWidth:1.5,saturation:0}}:{look:cost})}]
        const start=performance.now()
        await bank.prepareFrameAsync(data,panels,{capture:true})
        const prepareMs=performance.now()-start
        const submit=profile=>ink?captureInkFrame(bank,data,panels,'cost',{profile}):
          bank.capture(data,panels,'beauty',{profile})
        const processFrame=input=>ink?illustrate(input,{settings:{preset:cost}}).layers.final:input.rgba
        const first=performance.now(),reference=processFrame(submit(true)),firstMs=performance.now()-first
        const info=bank.diagnostics(),passes=info.samples.length
        assert(passes===(ink?6:1),'unexpected capture count')
        const rows=[]
        let peakHeap=0,elapsed=0
        while(elapsed<60000){
          await new Promise(requestAnimationFrame)
          const sample={gpuMs:null}
          const ticket=timer.begin()
          const t=performance.now()
          let input
          try{input=submit(false)}finally{timer.end(ticket,sample)}
          const captured=performance.now(),output=processFrame(input)
          const end=performance.now()
          assert(same(reference,output),'changed output in '+cost)
          rows.push({captureMs:captured-t,styleMs:end-captured,totalMs:end-t,sample})
          elapsed+=end-t
          peakHeap=Math.max(peakHeap,performance.memory?.usedJSHeapSize??0)
        }
        await new Promise(resolve=>setTimeout(resolve,60))
        timer.poll()
        const stats=values=>{
          const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b)
          assert(sorted.length>0,'missing samples')
          return [sorted.length,...[.5,.95,.99].map(q=>sorted[Math.ceil(sorted.length*q)-1])]
        }
        return {cost,adapter,prepareMs,firstMs,passes,draws:info.samples.reduce((s,r)=>s+r.draws,0),
          peakHeap,programs:bank.diagnostics().programs,elapsed,gpu:stats(rows.map(r=>r.sample.gpuMs)),
          capture:stats(rows.map(r=>r.captureMs)),style:stats(rows.map(r=>r.styleMs)),total:stats(rows.map(r=>r.totalMs))}
      }finally{timer.dispose()}
    }
    const controls=()=>{
      const from=latest()
      const pixels=[{look:'realistic'},{look:'cel'},{look:'anime'},...[2,4].map(bands=>({
        look:'anime',settings:{look:'anime',bands,ink:1,inkColor:0,inkWidth:1.5,saturation:0}
      }))].map(options=>bank.capture(data,[{...panel,...options}],'beauty',{profile:true}).rgba)
      const samples=bank.diagnostics().samples.filter(row=>row.sequence>from)
      assert(samples.length===pixels.length&&samples.every(row=>row.pass==='beauty'&&!row.feed&&row.draws>0),
        'extra or missing camera pass when ink disabled')
      return {pixels,draws:samples.map(row=>row.draws)}
    }
    const before=controls()
    const first=latest()
    const start=performance.now(),f=captureInkFrame(bank,data,[panel],'prop-0',{profile:true})
    const captureMs=performance.now()-start
    const passes=bank.diagnostics().samples.filter(row=>row.sequence>first).map(row=>row.pass)
    assert(passes.join()==='beauty,alpha,id,depth,normal,shadow','unregistered ink pass order')
    const tell=Object.values(f.labels)
    assert(tell.length>=3&&f.alpha.some(v=>v>200)&&f.alpha.includes(0),'missing objects or coverage')
    const request={settings,passes:inkPasses}
    const image=illustrate(f,request)
    const {line,final}=image.layers
    assert(line.some(n=>n>0)&&same(composeInk(image),final),'ink extraction or composition')
    assert(image.unsupported.join()==='materialId','missing material ID must be reported')
    const equalLayers=(next,original,when)=>{
      for(const [key,layer] of Object.entries(original.layers)){
        assert(same(next.layers[key],layer),when+' changed '+key)
      }
    }
    const stop=new AbortController()
    let interrupted=false
    try{
      captureInkFrame({capture(...args){
        const pass=bank.capture(...args)
        if(args[2]==='id')stop.abort()
        return pass
      }},data,[panel],'interrupt',{},stop.signal)
    }catch(error){if(error.name!=='AbortError')throw error;interrupted=true}
    assert(interrupted,'missed interrupted frame')
    function capture(offset){
      const p={...panel,position:[offset,0,4]}
      return illustrate(captureInkFrame(bank,data,[p],'prop-'+offset),request)
    }
    const repeats=[]
    for(let i=0;i<12;i++){
      const start=performance.now(),next=capture(0)
      repeats.push(performance.now()-start)
      equalLayers(next,image,'repeat '+i)
    }
    const arc=[-.35,-.2,0,.2,.35]
    const sequence=arc.map(capture)
    for(let i=arc.length-1;i>=0;i--)equalLayers(capture(arc[i]),sequence[i],'reverse '+i)
    const looks=[]
    for(const preset of inkPresets){
      const start=performance.now()
      const {layers,bufferBytes}=illustrate(f,{settings:{preset}})
      looks.push({preset,bufferBytes,ms:performance.now()-start,
        marked:layers.final.reduce((n,v,i)=>n+(i%4===0&&v<240?1:0),0)})
    }
    for(const tile of inkTiles(f,{settings},87,59,true)){
      const rgba=tile.layers.final
      for(let i=0;i<tile.height;i++){
        const k=((tile.y+i)*f.width+tile.x)*4
        assert(same(rgba.subarray(i*tile.width*4,(i+1)*tile.width*4),final.subarray(k,k+tile.width*4)),'tile mismatch')
      }
    }
    const after=controls()
    assert(before.pixels.every((p,i)=>same(p,after.pixels[i]))&&same(before.draws,after.draws),'bank state changed')
    // Count retained renderer resources on the same live view after releasing
    // each populated bank. The fresh observer has not drawn or compiled a frame.
    function remount(){
      const retired=bank
      retired.dispose()
      let closed=false
      try{retired.diagnostics()}catch(error){if(!error.message.includes('unavailable'))throw error;closed=true}
      assert(closed,'disposed camera bank remained available')
      bank=createCameraBank(view)
      const {textures,geometries,programs,feedPixels,samples}=bank.diagnostics()
      assert(!samples.length&&!feedPixels,'camera history persisted after remount')
      return {textures,geometries,programs}
    }
    const baseline=remount(),cycles=[]
    for(let i=0;i<10;i++){
      const next=illustrate(captureInkFrame(bank,data,[panel],'prop-0',{profile:true}),request)
      equalLayers(next,image,'remount '+i)
      const counts=remount()
      for(const key of Object.keys(baseline))assert(counts[key]<=baseline[key],
        'retained '+key+' after cycle '+(i+1)+' '+JSON.stringify({baseline,counts}))
      cycles.push(counts)
    }
    return {captureMs,looks,objects:tell.length,lines:line.filter(n=>n).length,
      controls:after.pixels.length,draws:after.draws,passes,repeatMs:repeats,reverse:arc.length,interrupted,
      baseline,cycles,backend:info.actual,reason:info.reason}
  }finally{
    try{bank?.dispose()}finally{
      session?.dispose()
      assert(!host.children.length&&!session?.retainedBytes,'graphics session retained its canvas or GLB')
    }
  }
}
