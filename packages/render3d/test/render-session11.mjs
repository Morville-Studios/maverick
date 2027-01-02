// Real WebGL2 loss and repeated camera-bank captures, independent of a film or editor.
export async function check(pair=false){
  const {createGraphicsSession3D,FrameProfiler3D}=await import('/dist/production.js')
  const {createCameraBank,passes}=await import('/dist/cinematic/index.js')
  const {surfaces}=await import('/dist/passes.js')
  const assert=(ok,reason)=>{if(!ok)throw Error(reason)}
  const same=(a,b,label)=>assert(JSON.stringify(a)===JSON.stringify(b),label+' '+JSON.stringify([a,b]))
  const samePixels=(a,b)=>assert(a.rgba.length===b.rgba.length&&a.rgba.every((v,i)=>v===b.rgba[i]),'Actor tint leaked')
  const host=document.createElement('div')
  document.body.appendChild(host)
  const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
  const width=480,height=240
  const camera={kind:'perspective',position:[0,1.3,3.5],target:[0,1,0],fov:.75}
  const panels=[{...camera,id:'left',rect:[0,0,.5,1]},
    {...camera,id:'right',position:[1.7,1.6,3],rect:[.5,0,.5,1]}]
  if(pair)panels.splice(0,2,{...camera,id:'pair',rect:[0,0,1,1]})
  const attachments=[{actor:'left',node:'marker',joint:'hand_r',offset:[0,.03,0]}]
  const frame=(seconds,shadows=true)=>({
    camera,ambient:1.3,sun:{position:[2,4,3],intensity:1.8,shadows,shadowSize:512},
    actors:['left','right'].map((id,i)=>({id,asset:'rig',position:[i-.5,0,0],
      motion:{clip:'walk',seconds:seconds+i*.37}})),
    nodes:[{shape:'box',id:'floor',position:[0,-.1,0],scale:[8,.2,6]},
      {shape:'box',id:'marker',color:0xff0000,scale:[.1,.12,.2]}]
  })
  const shutter={frame:12,rate:24,count:pair?2:3,angle:180,seed:19}
  function compare(a,b){
    const diff={}
    for(const pass of [...passes,'shutter']){
      const {rgba,width:w,height:h}=a[pass],next=b[pass]
      assert(w===width&&h===height&&w===next.width&&h===next.height,'Unexpected resolution')
      let max=0
      for(let i=0;i<rgba.length;i++)max=Math.max(max,Math.abs(rgba[i]-next.rgba[i]))
      diff[pass]=max
      assert(max===0,pass+' changed by '+max)
    }
    same(a.id.labels,b.id.labels,'Capture labels')
    same(a.id.objects,b.id.objects,'Object IDs')
    return diff
  }
  async function open(batchActorSkins){
    const session=await createGraphicsSession3D(host,{requires:['cinematic'],batchActorSkins})
    assert(session.info.actual==='webgl2','Cinematic backend')
    session.resize(width,height)
    await session.loadGLB('rig',bytes.slice(0))
    return session
  }
  async function take(session,bank,shadows,batchShadows){
    const meter=new FrameProfiler3D(session.view)
    try{
      const options={attachments,batchShadows}
      const previous=bank.reference(frame(.35,shadows),panels,options)
      const input=frame(.5,shadows),images={}
      const renderer=surfaces.get(session.view),renderShadow=renderer.shadowMap.render
      meter.measure(1,()=>bank.render(input,panels,options))
      const {actorBatches,draws,triangles,submitMs}=meter.latest()
      assert(renderer.shadowMap.render===renderShadow,'Leaked shadow state')
      if(batchShadows&&actorBatches.submissions){
        meter.measure(2,()=>bank.render(input,panels.map(p=>({...p,jitter:[.1,.2]})),options))
        const jitter=meter.latest().actorBatches
        assert(!jitter.submissions&&jitter.fallbacks.jitter===panels.length,'Unstable shutter submission')
      }
      for(const pass of passes)images[pass]=bank.capture(input,panels,pass,{...options,previous})
      assert(Object.values(images.id.objects).some(o=>o.id==='marker'),'Missing prop')
      if(shadows)assert(images.shadow.rgba.some((v,i)=>i%4===0&&v>0),'Empty shadow')
      images.shutter=await bank.expose(shutter,t=>({frame:frame(t,shadows),views:panels,options}))
      bank.resetHistory(previous)
      assert(previous.size===0,'Retained history')
      const counts={...meter.memory(),...renderer.info.memory,retained:session.retainedBytes}
      assert(counts.retained===bytes.byteLength&&counts.geometryBytes>0,'Unexpected asset residency')
      return {images,counts,actorBatches,draws,triangles,submitMs}
    }finally{meter.dispose()}
  }
  const report={batches:[],recovery:[]}
  const control=await open(false)
  const baseline=createCameraBank(control.view)
  try{
    const batched=await open(true)
    const bank=createCameraBank(batched.view)
    try{
      for(const shadows of [false,true]){
        const isolated=await take(control,baseline,shadows,false)
        const grouped=await take(batched,bank,shadows,true)
        const diff=compare(isolated.images,grouped.images)
        const {actorBatches,draws}=grouped
        assert(actorBatches.submissions===panels.length&&actorBatches.instances===2*panels.length&&draws<isolated.draws,
          JSON.stringify({shadows,actorBatches,draws,isolated:isolated.draws}))
        report.batches.push({shadows,actorBatches,draws:[isolated.draws,draws],diff,
          stats:[isolated,grouped].map(({counts,triangles,submitMs})=>({counts,triangles,submitMs}))})
        if(pair){
          const options={attachments,batchShadows:true}
          const changed=frame(.5,shadows)
          changed.actors[0].colors={top:0xff0033}
          const override=bank.capture(changed,panels,'beauty',options)
          assert(override.rgba.some((v,i)=>v!==grouped.images.beauty.rgba[i]),'Missing actor tint')
          samePixels(override,baseline.capture(changed,panels,'beauty',{attachments}))
          samePixels(grouped.images.beauty,bank.capture(frame(.5,shadows),panels,'beauty',options))
          for(const [session,target,batchShadows] of [[control,baseline,true],[batched,bank,false]]){
            const alternate=await take(session,target,shadows,batchShadows)
            compare(isolated.images,alternate.images)
          }
        }
      }
      const fallback=await take(batched,bank,true,false)
      assert(fallback.actorBatches.fallbacks.shadows&&!fallback.actorBatches.submissions,'Missing shadow fallback')
    }finally{bank.dispose();batched.dispose()}
    const reference=await take(control,baseline,true,false)
    // The two-sample case must recover the batched path, not silently fall
    // back to individual draws that happen to produce the same image.
    const session=await open(pair)
    let current=createCameraBank(session.view)
    try{
      for(let cycle=0;cycle<2;cycle++){
        const before=await take(session,current,true,pair)
        if(pair)assert(before.actorBatches.submissions===1,'Missing batch before loss')
        compare(reference.images,before.images)
        const oldView=session.view,oldCanvas=session.canvas
        const ext=oldCanvas.getContext('webgl2').getExtension('WEBGL_lose_context')
        const lost=new Promise(ok=>oldCanvas.addEventListener('webglcontextlost',ok,{once:true}))
        let samples=0,interrupted
        try{
          await current.expose(shutter,async seconds=>{
            if(++samples===2){ext.loseContext();await lost}
            return {frame:frame(seconds),views:panels,options:{attachments,batchShadows:pair}}
          })
        }catch(error){interrupted=error.message}
        assert(interrupted?.includes('interrupted')&&oldView.status==='lost','Capture not interrupted: '+interrupted)
        await session.recover()
        assert(oldView.status==='disposed'&&!oldCanvas.isConnected&&host.children.length===2,'Stale viewport')
        current=createCameraBank(session.view)
        const next=await take(session,current,true,pair)
        if(pair)assert(next.actorBatches.submissions===1,'Missing batch after recovery')
        same(before.counts,next.counts,'Unexpected resource count after recovery')
        report.recovery.push({interrupted,counts:next.counts,diff:compare(reference.images,next.images)})
      }
    }finally{current.dispose();session.dispose()}
    assert(!session.retainedBytes&&host.children.length===1,'Retained resources after disposal')
  }finally{baseline.dispose();control.dispose();host.remove()}
  return report
}
