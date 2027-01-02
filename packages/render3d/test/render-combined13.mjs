// R13-04 / R13-12. The detailed mission GLB is unmodified. The two UV
// stress textures are synthetic, independent of the Studio groom check.
export async function check({profile=false,count=6,off,compareBatches=false,tints=false,plainBatches=false,sharedViewWork=false}={}){
  if(sharedViewWork&&(plainBatches||tints))throw Error('Shared views require the full portrait fixture')
  if(tints)plainBatches=compareBatches=true
  if(plainBatches&&!profile)compareBatches=true
  if(compareBatches&&(profile||off||count!==6))throw Error('Batch comparison needs the full six-actor scene without profiling')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {FrameProfiler3D,ParticleEmitter3D}=await import('@morvillestudios/maverick/production')
  const {DataTexture}=await import('three')
  const bytes=await (await fetch('/celia.glb')).arrayBuffer()
  const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
  const canvas=document.createElement('canvas'),width=1920,height=1080
  document.body.replaceChildren(canvas)
  const view=createViewport(canvas,compareBatches||plainBatches||sharedViewWork
    ?{studio:true,shareActorMaterials:true,cacheActorPoses:true,batchActorSkins:true}
    :{studio:true})
  view.resize(width,height,1)
  const bank=createCameraBank(view),gl=canvas.getContext('webgl2')
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  const ok=(value,label)=>{if(!value)throw Error(label)}
  const signs=[-1,1],eye=1.22
  const camera={kind:'perspective',position:[0,eye,5],target:[0,eye,0],fov:.57}
  const focal=height/2/Math.tan(camera.fov/2)
  const emit=new ParticleEmitter3D({preset:'sparks',count:64,seed:164,position:[0,.2,.8],loop:true}).attach(view)
  function texture(flow){
    const data=new Uint8Array(128*128*4)
    for(let x=0;x<128;x++)for(let y=0;y<128;y++)
      data.set(flow?[128+Math.round(40*Math.sin(x*3)),255,200,180]:
        [200,y>96&&x%3===0?0:255,2*y,2*x],4*(x+128*y))
    const result=new DataTexture(data,128,128)
    result.needsUpdate=true
    return result
  }
  const coverage=texture(false),flow=texture(true)
  const lamps=signs.map(s=>({kind:'spot',position:[s*1.4,3,1],target:[s,.35,-.8],
    color:s<0?0xff9966:0x5599ff,intensity:24,angle:.55}))
  const volumes=signs.map(s=>({center:[s,.35,-.8],radii:[1.6,.6,1.8],density:1.4,
    wind:[-s*.14,.007,.023],seed:421+s,color:0x5977aa}))
  const x=i=>(i-2.5)*.8
  const center=(u,v,z)=>[Math.round(width/2+focal*u/(5-z)),Math.round(height/2-focal*(v-eye)/(5-z))]
  function inputs(n,k,{change,reverse=false,off}={}){
    const seconds=k/60,filter=off!=='hair'&&off!=='fallback'?1:0
    const actors=Array.from({length:n},(_,i)=>{
      const edit=i===1?change:null
      return {id:'person'+i,asset:'cast',position:[x(i),0,0],inspectMorphs:!profile,
        motion:{clip:'idle',seconds:seconds+(edit==='pose'?.65:0)},
        morphs:edit==='face'?{jawOpen:.93,blink:1}:undefined,
        portrait:plainBatches?undefined:{version:1,quality:'quality',materials:{
          inkMat:{role:'hair',coverage,flow,coverageFilter:filter,specularFilter:filter,gloss:.5},
          bodySkin:{role:'skin',layers:edit==='material'?[{color:0xdd3099}]:[]}
        }}}
    })
    if(tints&&k){
      // Change tint ownership without rebuilding the cast, then restore at k=0.
      const palette=[0x2255aa,0x836714,0x4fa813,0x7f0041,0xa45732,0x9228ac]
      actors.forEach((actor,i)=>{actor.colors={bodySkin:palette[(i+k)%n]}})
    }
    if(reverse)actors.reverse()
    const nodes=[{id:'floor',shape:'box',position:[0,-.06,0],scale:[8,.1,5],color:0x555566}]
    const feeds=signs.map((s,i)=>{
      const u=s*1.65,v=2.14,node='display'+i,dx=.045*Math.sin(seconds*3+i)
      nodes.push({id:node,shape:'box',position:[u,v,-.7],scale:[1.05,.59,.04],color:0},
        {id:'code'+i,shape:'box',position:[u,v,-1],scale:[.35,.35,.04],color:0,
          emissive:(i+k)%2?0x00ff00:0xff0000})
      return {node,width:320,height:180,panel:{id:'cam'+i,rect:[0,0,1,1],kind:'perspective',
        position:[u+dx,v,2],target:[u,v,-1],fov:1.32,settings:{exposure:0}}}
    })
    const shadow=off!=='shadows'&&off!=='fallback'
    const frame={camera,nodes,actors,ambient:1.35,background:0x151522,
      sun:{position:[0,4,4],intensity:2,shadows:shadow,shadowSize:1024,
        shadowFocus:{center:[0,1,0],size:5.6}}}
    const settings={exposure:0}
    if(off==='fallback')settings.volume=.1
    else if(off!=='fog')settings.atmosphere={seconds,volumes,samples:12,resolution:.5}
    const panel={...camera,id:'main',rect:[0,0,1,1],lights:lamps,settings}
    emit.update(seconds)
    return [frame,[panel],{feeds:off==='feeds'||off==='fallback'?[]:feeds,profile:!profile,
      ...(sharedViewWork&&{sharedViewWork:true}),...(plainBatches&&{batchShadows:true})}]
  }
  const report={gpu,sha256,width,height,feeds:[[320,180],[320,180]],samples:12,resolution:.5,shadowSize:1024,plainBatches,sharedViewWork}
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  async function benchmark(){
    if(off&&!['hair','fog','shadows','feeds','particles','fallback'].includes(off))throw Error('Unknown feature')
    if(off==='particles')emit.detach()
    const sample=i=>inputs(count,i,{off})
    const meter=new FrameProfiler3D(view,10000)
    try{
      const cold=performance.now()
      await bank.prepareFrameAsync(...sample(0))
      const prepared=performance.now()
      bank.render(...sample(0))
      gl.finish()
      const first=performance.now()
      for(let i=0;i<24;i++){await next();bank.render(...sample(i))}
      let last=await next(),start=last
      const frames=[]
      do{
        const i=frames.length
        meter.measure(i,()=>bank.render(...sample(i)))
        const now=await next()
        frames.push(now-last)
        last=now
        ok(!document.hidden&&!gl.isContextLost(),'capture interrupted')
      }while(last-start<60000)
      const stats=values=>{
        const list=values.filter(Number.isFinite).sort((a,b)=>a-b)
        const at=q=>list[Math.ceil(list.length*q)-1]??null
        return {n:list.length,p50:at(.5),p95:at(.95),p99:at(.99)}
      }
      const samples=meter.report().samples
      ok(samples.length===frames.length,'dropped profile rows')
      const metric=k=>stats(samples.map(s=>s[k]))
      const offline=[]
      for(let i=0;i<12;i++){
        const before=performance.now()
        const [scene,panels,options]=sample(i)
        bank.capture(scene,panels,'beauty',options)
        offline.push(performance.now()-before)
      }
      const frame=stats(frames)
      return {...report,count,frame,ms:last-start,duration:last-start,off,ua:navigator.userAgent,
        version:bank.diagnostics().version,prepareMs:prepared-cold,firstDrawMs:first-prepared,
        resources:meter.memory(),programs:metric('programs'),pass:frame.p95<=16.67&&frame.p99<=25,offline:stats(offline),
        submit:metric('submitMs'),gpuMs:metric('gpuMs'),draws:metric('draws'),passes:metric('passes'),
        raw:samples.map((s,i)=>[frames[i],s.submitMs,s.gpuMs,s.draws,s.passes,s.programs])}
    }finally{meter.dispose()}
  }
  const draw=(n,k,options={})=>{
    const [scene,panels,config]=inputs(n,k,options),seen=[]
    if(compareBatches){
      // Alternate one optimization at a time on identical portraits.
      if(sharedViewWork)config.sharedViewWork=options.batchShadows
      else config.batchShadows=options.batchShadows
    }
    const previous=bank.diagnostics().samples.at(-1)?.sequence??0
    bank.inspect(scene,panels,q=>{
      const target=q.id==='main'?camera.target:config.feeds.find(f=>f.panel.id===q.id).panel.target
      const p=q.project(target)
      report.projection=Math.max(report.projection,Math.hypot(p.x-q.width/2,p.y-q.height/2))
      seen.push(q.id)
    },config)
    const ids=['main',...config.feeds.map(f=>f.panel.id)].sort().join()
    ok(seen.sort().join()===ids,'unexpected views '+seen)
    function verifyPasses(start){
      const passes=bank.diagnostics().samples.filter(row=>row.sequence>start)
      ok(passes.map(row=>row.panel).sort().join()===ids&&passes.every((row,i)=>
        row.sequence===start+i+1&&row.feed===(row.panel!=='main')&&row.pass==='beauty'),
        'stale or duplicated panel '+k)
      return passes.at(-1).sequence
    }
    const inspected=verifyPasses(previous)
    if(sharedViewWork){
      // Inspection callbacks deliberately force the ordinary path. Exercise
      // the live draw as well, and read the actual shared result below.
      const submit=gl.drawElementsInstanced
      let groups=0
      gl.drawElementsInstanced=function(...args){
        if(args[4]===n)groups++
        return submit.apply(this,args)
      }
      try{bank.render(scene,panels,config)}finally{gl.drawElementsInstanced=submit}
      verifyPasses(inspected)
      if(n>1&&config.feeds.length)ok((groups>0)===config.sharedViewWork,'unexpected shared camera submission count '+groups)
    }
    const data=new Uint8Array(width*height*4)
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data)
    ok(gl.getError()===gl.NO_ERROR,'GL error')
    for(const [i] of config.feeds.entries()){
      const [u,v]=center(signs[i]*1.65,2.14,-.68),offset=4*(u+width*(height-1-v))
      const c=(k+i)%2
      ok(data[offset+c]>data[offset+1-c]+40,'stale feed '+i+' frame '+k+' '+data.slice(offset,offset+3))
    }
    return data
  }
  const diff=(a,b,i)=>{
    let changes=0
    const [u]=center(x(i),1,0)
    const lo=i===undefined?0:u-88,hi=i===undefined?width:u+88
    const bottom=i===undefined?0:230,top=i===undefined?height:710
    for(let j=bottom;j<top;j++)for(let col=lo;col<hi;col++){
      const p=4*(j*width+col)
      if(a[p]!==b[p]||a[p+1]!==b[p+1]||a[p+2]!==b[p+2])changes++
    }
    return changes
  }
  function state(i){
    const id='person'+i
    const weights=view.readMorphs(id).map(row=>[row.mesh,row.index,row.final])
    ok(weights.length===report.channels,'incomplete controls '+id)
    return JSON.stringify([view.readPose(id).worldMatrices,weights,view.readGeometry(id,0).weights])
  }
  try{
    const info=await view.loadGLB('cast',bytes.slice(0))
    ok(info.meshes[0].morphs.includes('jawOpen'),'unexpected control mesh')
    if(profile)return await benchmark()
    report.channels=info.meshes.reduce((total,m)=>total+m.morphs.length,0)
    report.projection=0
    if(compareBatches){
      // Exercise the eligibility decision as well as the ordinary path. A
      // portrait may correctly fall back. This check makes no speed claim.
      const frames=[]
      const compare=(k,batchShadows)=>{
        if(!plainBatches)return draw(count,k,{batchShadows})
        // A silent fallback to individual draws cannot qualify the instanced shader.
        const submit=gl.drawElementsInstanced
        let batches=0
        gl.drawElementsInstanced=function(...args){
          if(args[4]===count)batches++
          return submit.apply(this,args)
        }
        try{
          const data=draw(count,k,{batchShadows})
          ok((batches>0)===batchShadows,'unexpected six-instance draw count '+batches)
          return data
        }finally{gl.drawElementsInstanced=submit}
      }
      for(const k of [0,1,7,14,27,42,50,0]){
        const first=frames.length%2===0
        const a=compare(k,first)
        const poses=Array.from({length:count},(_,i)=>state(i))
        const b=compare(k,!first)
        const protectedPixels=poses.map((pose,i)=>{
          ok(state(i)===pose,'batch pose changed at '+k+' actor '+i)
          return diff(a,b,i)
        })
        let peak=0,total=0,outliers=0
        for(let j=0;j<a.length;j+=4){
          const r=Math.abs(a[j]-b[j]),g=Math.abs(a[j+1]-b[j+1]),blue=Math.abs(a[j+2]-b[j+2])
          total+=r+g+blue
          const delta=Math.max(r,g,blue)
          peak=Math.max(peak,delta)
          if(delta>12)outliers++
        }
        frames.push({k,peak,protectedPixels,mean:total/(3*width*height),outliers:outliers/(width*height)})
      }
      ok(report.projection<=1,'projection error')
      const failures=frames.filter(f=>f.mean>2||f.outliers>.01||f.protectedPixels.some(n=>n!==0))
      ok(!failures.length,'batch image mismatch '+JSON.stringify(failures))
      return {...report,tints,frames}
    }
    const solo=draw(1,31),saved=state(0)
    report.toggles={}
    report.repeats={}
    for(const n of [1,2,6]){
      const base=n===1?solo:draw(n,31),snapshots=Array.from({length:n},(_,i)=>state(i))
      const changedPixels=diff(solo,base,0)
      ok(snapshots[0]===saved&&changedPixels===0,
        'solo control differs at '+n+' actors: state changed='+ (snapshots[0]!==saved)+
        ', protected RGB pixels changed='+changedPixels)
      if(n!==2)for(const off of ['hair','fog','shadows','feeds','particles','fallback']){
        if(off==='particles')emit.detach()
        const changed=diff(base,draw(n,31,{off}))
        if(off==='particles')emit.attach(view)
        report.toggles[n+'/'+off]=changed
        ok(changed>0,'ineffective toggle '+n+'/'+off)
      }
      if(n===1)continue
      draw(n,120)
      repeat('cleanSeek',draw(n,31))
      repeat('cleanReverse',draw(n,31,{reverse:true}))
      for(const change of ['material','pose','face']){
        const edited=draw(n,31,{change})
        ok(diff(base,edited,1)>0,'missing edit '+change)
        for(let i=0;i<n;i++)if(i!==1){
          ok(snapshots[i]===state(i),'changed control pose '+i+' '+change)
          ok(!diff(base,edited,i),'changed protected pixels '+i+' '+change)
        }
      }
      function repeat(label,frame){
        const all=diff(base,frame)
        const protectedPixels=snapshots.map((_,i)=>diff(base,frame,i))
        report.repeats[n+'/'+label]={all,protectedPixels}
        for(let i=0;i<n;i++)ok(snapshots[i]===state(i),'changed '+label+' pose '+i)
        // Only actor 1 receives edits. Keep its post-edit result in the report.
        for(let i=0;i<n;i++)if(i!==1||!['seek','reverse'].includes(label))
          ok(!protectedPixels[i],'changed protected pixels '+n+'/'+label+'/'+i)
      }
      draw(n,120)
      repeat('seek',draw(n,31))
      repeat('reverse',draw(n,31,{reverse:true}))
      draw(1,31)
      repeat('restore',draw(n,31))
      draw(0,31)
      view.unloadGLB('cast')
      await view.loadGLB('cast',bytes.slice(0))
      repeat('reload',draw(n,31))
    }
    ok(report.projection<=1,'projection error')
    return {...report,controls:[1,2,6],diagnostics:bank.diagnostics().fallbacks}
  }finally{
    emit.dispose();bank.dispose();view.dispose();flow.dispose();coverage.dispose();canvas.remove()
  }
}
