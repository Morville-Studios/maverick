export async function check(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {FrameProfiler3D}=await import('@morvillestudios/maverick/production')
  const canvas=document.createElement('canvas')
  const view=createViewport(canvas,{studio:true,authoredCel:true})
  const bank=createCameraBank(view),gl=canvas.getContext('webgl2')
  const profiler=new FrameProfiler3D(view)
  const ok=(value,note)=>{if(!value)throw Error(note)}
  const px=(x,y)=>{
    const p=new Uint8Array(4)
    gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)
    return [...p.slice(0,3)]
  }
  const solid=(rgb,channel)=>rgb.every((v,i)=>channel===i?v>230:v<25)
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.8}
  const panel={id:'main',...camera,rect:[0,0,1,1],look:'cel',settings:{exposure:0}}
  const box=(id,x,z,emissive=0,scale=[1.4,1,.1])=>({id,shape:'box',position:[x,0,z],color:0,scale,emissive})
  const frame=i=>({camera,ambient:0,background:0,nodes:[
    box('left',-1,0),box('right',1,0),box('divider',0,0,0x0000ff,[.15,1,.1]),
    box('mask',-1,-1,0x0000ff),box('a',-1,-2,i?0x00ff00:0xff0000),box('b',1,-2,i?0xff0000:0x00ff00)
  ]})
  const feeds=[-1,1].map((x,i)=>({node:i?'right':'left',width:192,height:128,
    exclude:['mask'],panel:{...panel,id:'aux'+i,position:[x,0,2],target:[x,0,-2],look:i?'cel':'realistic'}}))
  const options={feeds,profile:true}
  const report=[]
  const verify=(i,tag)=>{
    const left=px(320,270),right=px(640,270),divider=px(480,270)
    ok(solid(left,i)&&solid(right,1-i)&&solid(divider,2),tag+JSON.stringify({left,right,divider}))
    report.push([left,right])
  }
  try{
    view.resize(960,540,1)
    await bank.prepareFrameAsync(frame(0),[panel],options)
    verify(0,'first')
    const inspected=[]
    bank.inspect(frame(1),[panel],q=>{
      const p=q.project(q.id==='main'?[0,0,0]:[q.id==='aux0'?-1:1,0,-2])
      ok(Math.hypot(p.x-q.width/2,p.y-q.height/2)<=1,'projection')
      if(q.id==='main')ok(q.occluder([0,0,-2]),'missing foreground occlusion')
      inspected.push([q.id,q.width,q.height])
    },options)
    verify(1,'changed')
    ok(inspected.length===3,'feed inspection')
    bank.render(frame(0),[panel],{feeds:[{...feeds[0],exclude:[]},feeds[1]]})
    ok(solid(px(320,270),2),'excluded node was not restored')
    bank.render(frame(0),[panel],{feeds:feeds.slice().reverse()})
    verify(0,'reversed')
    profiler.measure(1,()=>bank.render(frame(1),[panel],options))
    verify(1,'nested')
    ok(profiler.latest().draws>0,'outer frame profiler')
    for(const invalid of [[...feeds,feeds[0]],[{...feeds[0],width:2049}],[feeds[0],feeds[0]],
      [{...feeds[0],node:'missing'}],[{...feeds[0],panel}]]){
      let rejected=false
      try{bank.render(frame(0),[panel],{feeds:invalid})}catch{rejected=true}
      ok(rejected,'accepted invalid feed')
    }
    try{bank.inspect(frame(0),[panel],()=>{throw Error('cancel')},options)}
    catch(error){ok(error.message==='cancel','wrong inspection failure')}
    bank.render(frame(0),[panel],options)
    verify(0,'recovered')
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const info=bank.diagnostics()
    ok(info.version&&info.threeRevision&&info.backend==='webgl2'&&info.feedPixels===2*192*128,'missing diagnostics')
    ok(info.samples.length===12&&info.samples.filter(s=>s.feed).length===8,'timing coverage')
    ok(info.samples.every(s=>s.draws>0&&s.triangles>0&&s.submitMs>=0&&s.presentationMs===null&&
      (s.gpuMs===null||s.gpuMs>=0)),'invalid timing sample')
    bank.render(frame(0),[panel])
    ok(bank.diagnostics().feedPixels===0&&solid(px(320,270),-1),'stale feed')
    // Compare each resolved lens to a visible marker at its actual output size.
    // Read pixels before returning control to the browser. Vertices are in
    // metres and inspection coordinates use a top-left origin.
    let peakError=0,markers=0
    for(const {panel:lens,width,height} of [{panel,width:960,height:540},...feeds]){
      view.resize(width,height,1)
      for(let i=0;i<12;i++){
        const point=[lens.position[0]+.31*Math.sin(i),.18*Math.cos(i),-1.2]
        const node={id:'marker',shape:'sphere',position:point,scale:[.11,.11,.11],color:0,emissive:0xff0000}
        let predicted
        bank.inspect({camera,nodes:[node],background:0},[{...lens,position:[
          lens.position[0]+.025*i,lens.position[1],lens.position[2]]}],q=>{predicted=q.project(point)})
        const pixels=new Uint8Array(width*height*4)
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        let x=0,y=0,n=0
        for(let k=0;k<pixels.length;k+=4)if(pixels[k]>150){
          x+=(k/4)%width+.5
          y+=height-Math.floor(k/4/width)-.5
          n++
        }
        ok(predicted.inside&&n>0,'missing marker')
        peakError=Math.max(peakError,Math.hypot(x/n-predicted.x,y/n-predicted.y))
        markers++
      }
    }
    ok(peakError<=1,'projection drift '+peakError)
    ok(gl.getError()===gl.NO_ERROR,'WebGL error')
    return {report,inspected,peakError,markers,version:info.version,threeRevision:info.threeRevision,
      gpuSamples:info.samples.filter(s=>s.gpuMs!==null).length,samples:info.samples.length}
  }finally{profiler.dispose();bank.dispose();view.dispose()}
}
