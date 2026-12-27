// Cinemo M01. Fixed camera and materials reproduce the frame 143/144 transition.
export async function check(baseline=false,pictures=false,stability=false){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const {FrameProfiler3D}=await import('/dist/diagnostics.js')
  const canvas=document.createElement('canvas'),width=canvas.width=1920,height=canvas.height=1080
  document.body.append(canvas)
  const view=createViewport(canvas),bank=createCameraBank(view)
  const meter=new FrameProfiler3D(view)
  const camera={kind:'perspective',position:[0,1.48,4.22],target:[0,.69,0],fov:.5}
  const table={id:'table',shape:'box',position:[0,.295,0],scale:[3.58,.118,3.58*.84],color:0xa39388,metalness:.18,roughness:.34}
  const ball={id:'orb',shape:'sphere',position:[0,.89,0],scale:[1.04,1.04,1.04],roughness:.2,metalness:.47,color:0xff9e30,emissive:0xff7300}
  const frame={camera,background:0x071829,ambient:.52,nodes:[table,ball]}
  const lights=[
    {kind:'sky',position:[0,4,0],intensity:.84,color:0xe3efff,ground:0x667ba3},
    {kind:'spot',position:[-2.5,4,3.4],target:[0,1,0],intensity:105,color:0xffedd6,angle:1.1,softness:.67,shadows:true,shadowSize:1024},
    {kind:'point',position:[2.2,1.55,-.65],intensity:15,distance:5,decay:2,color:0x73deff}
  ]
  const panel={...camera,lights,id:'main',rect:[0,0,1,1]}
  function configuration(samples,strength,denoise=false){
    const settings={focalLength:44,sensorHeight:20.25,contrast:1.06,vignette:.22}
    if(samples)settings.indirect={radius:2,bias:.015,samples,strength,denoise}
    return [{...panel,settings}]
  }
  const capture=(...args)=>bank.capture(frame,configuration(...args)).rgba
  const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
  function metrics(image,off){
    const dev=[]
    let total=0,spill=0
    const value=(x,y,c=0)=>{const i=(y*width+x)*4+c;return image[i]-off[i]}
    for(let y=761;y<982;y++)for(let x=475;x<1445;x++){
      const v=value(x,y)
      spill+=v-value(x,y,2)
      total+=v
      dev.push(Math.abs(v-(value(x-3,y)+value(x+3,y)+value(x,y-3)+value(x,y+3))/4))
    }
    dev.sort((a,b)=>a-b)
    return {rms:Math.sqrt(dev.reduce((a,b)=>a+b*b,0)/dev.length),mean:total/dev.length,warm:spill/dev.length,p99:dev[Math.floor(.99*dev.length)],peak:dev.at(-1)}
  }
  try{
    const off=capture(),report={}
    const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
    const save=(name,pixels)=>{
      if(!pictures)return
      const image=document.createElement('canvas')
      image.width=width;image.height=height
      image.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels),width,height),0,0)
      report.pictures??={}
      report.pictures[name]=image.toDataURL()
      if(stability){
        const crop=document.createElement('canvas')
        crop.width=970;crop.height=221
        crop.getContext('2d').drawImage(image,475,761,970,221,0,0,970,221)
        report.pictures[name+'-crop']=crop.toDataURL()
      }
    }
    save('off',off)
    report.direct=await hash(off)
    if(!equal(off,capture(48,0)))throw Error('Disabled bounce changed direct lighting')
    let tour
    for(const [name,samples,strength] of [['tour',48,4],['dense',128,4],['soft',128,1]]){
      const start=performance.now()
      const image=capture(samples,strength)
      report[name]={ms:performance.now()-start,...metrics(image,off)}
      save(name,image)
      if(name==='tour')tour=image
    }
    if(stability){
      const smooth=capture(48,4,true)
      save('filtered',smooth)
      report.filtered=metrics(smooth,off)
      const delta=(a,b)=>{
        let sum=0
        for(let y=761;y<982;y++)for(let x=475;x<1445;x++){
          const i=(y*width+x)*4
          sum+=Math.abs(a[i]-b[i])
        }
        return sum/(970*221)
      }
      const reference=capture(128,4)
      report.comparison={fps:24,region:[475,761,970,221],unfiltered:delta(tour,reference),filtered:delta(smooth,reference)}
      const history=new Map(),frames=new Map()
      report.panDelta=0
      for(const f of [143,144,145,146,147,146,144,143]){
        const x=(f-144)*.004
        panel.position=[x,1.48,4.22]
        panel.target=[x,.69,0]
        history.set(panel.id,{frame:f-1})
        bank.resetHistory(history)
        if(history.size)throw Error('Previous panel history retained')
        const control=capture(),image=capture(48,4,true)
        if(frames.has(f)&&frames.get(f)!==await hash(image))throw Error('Reordered image changed '+f)
        frames.set(f,await hash(image))
        if(!x&&(!equal(image,smooth)||!equal(image,capture(48,4,true))))throw Error('Static hold drift')
        if(x){
          let difference=0
          for(let y=761;y<982;y++)for(let column=475;column<1445;column++){
            const i=(y*width+column)*4
            difference+=Math.abs((image[i]-control[i])-(smooth[i]-off[i]))
          }
          report.panDelta=Math.max(report.panDelta,difference/(970*221))
        }
        const m=metrics(image,control)
        if(m.peak>6||m.p99>2||m.warm<18)throw Error('Lighting artifact '+JSON.stringify(m))
      }
      panel.position=camera.position;panel.target=camera.target
      report.reordered=frames.size
      if(report.panDelta>1||report.comparison.filtered>=report.comparison.unfiltered||
        report.filtered.rms>=report.tour.rms||Math.abs(report.filtered.warm-report.dense.warm)>2)
        throw Error('No noise reduction '+JSON.stringify({...report,pictures:undefined}))
    }
    let flicker=0
    for(const x of [-.004,.004]){
      panel.position=[x,1.48,4.22]
      panel.target=[x,.69,0]
      const control=capture(),on=capture(48,4)
      let sum=0
      for(let y=761;y<982;y++)for(let x=475;x<1445;x++){
        const i=(y*width+x)*4
        sum+=Math.abs((on[i]-control[i])-(tour[i]-off[i]))
      }
      flicker=Math.max(flicker,sum/(970*221))
    }
    report.flicker=flicker
    // Compare the added light on the tabletop. A black output would be smooth
    // but lose the orange spill, hence independent color and strength checks.
    if(baseline){
      if(report.tour.peak<=6||report.dense.peak<=6)throw Error('Expected legacy highlights')
    }else{
      for(const result of [report.tour,report.dense,report.soft]){
        if(result.p99>2||result.peak>6)throw Error('Repeated highlight '+JSON.stringify(result))
      }
      if(report.tour.warm<18||report.dense.warm<18||report.soft.warm<4||
         report.soft.warm>=report.dense.warm||Math.abs(report.tour.warm-report.dense.warm)>2||flicker>1)
        throw Error('Unstable indirect light '+JSON.stringify(report))
    }
    panel.position=[2,2,3]
    capture(48,4)
    panel.position=camera.position;panel.target=camera.target
    if(!equal(tour,capture(48,4)))throw Error('Stale lighting after camera cut')
    // Use new frame identities for moving geometry. A changed lens alone
    // deliberately reuses the camera bank's evaluated actor state.
    for(const x of [-.004,.004]){
      const moved={...frame,nodes:[table,{...ball,position:[x,.89,0]}]}
      const lit=bank.capture(moved,configuration(48,4)).rgba
      if(equal(lit,tour))throw Error('Frozen bounce source')
      if(!baseline&&metrics(lit,bank.capture(moved,configuration()).rgba).peak>6)
        throw Error('Moving highlight copied')
    }
    if(stability){
      const moved={...frame,nodes:[table,{...ball,position:[.03,.89,0]}]}
      const shifted=bank.capture(moved,configuration(48,4,true)).rgba
      if(equal(shifted,tour)||metrics(shifted,bank.capture(moved,configuration()).rgba).peak>6)
        throw Error('Unstable displaced emitter')
      bank.resetHistory()
      if(!equal(shifted,bank.capture(moved,configuration(48,4,true)).rgba))
        throw Error('Residual light after reset')
    }
    const split=samples=>bank.capture(frame,[
      {...configuration(samples,4)[0],rect:[0,0,.5,1]},
      {...panel,id:'control',rect:[.5,0,.5,1]}
    ]).rgba
    const pair=split(48),unlit=split()
    let changed=0
    for(let i=0;i<pair.length;i++)if(pair[i]!==unlit[i]){
      if(Math.floor(i/4)%width>=width/2)throw Error('Bounce leaked across panels')
      changed++
    }
    if(!changed)throw Error('Missing bounce in active panel')
    report.changedPanelChannels=changed
    if(stability)return report
    const stats=a=>{
      const sorted=a.filter(n=>n!==null).sort((a,b)=>a-b)
      return {n:sorted.length,p95:sorted[Math.ceil(sorted.length*.95)-1],p99:sorted[Math.ceil(sorted.length*.99)-1]}
    }
    const gl=canvas.getContext("webgl2")
    // Report the same browser clock with no submissions. Never subtract it
    // from the measured scene or use it to waive the absolute target.
    const idle=[],intervals=[]
    let last
    for(let i=-30;i<120;i++){
      await new Promise(requestAnimationFrame)
      const now=performance.now()
      if(i>=0)idle.push(now-last)
      last=now
    }
    report.idle=stats(idle)
    for(let i=-30;i<120;i++){
      await new Promise(requestAnimationFrame)
      const now=performance.now()
      if(i>=0)intervals.push(now-last)
      last=now
      panel.position=[Math.sin(i*.03)*.05,1.48,4.22]
      meter.measure(i,()=>bank.render(frame,configuration(48,4)))
      gl.flush()
    }
    for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)
    const measurements=meter.report().samples
    report.intervals=stats(intervals)
    report.submit=stats(measurements.map(s=>s.submitMs))
    report.gpu=stats(measurements.map(s=>s.gpuMs))
    report.textures=measurements.at(-1).textures
    report.timingPassed=report.intervals.p95<=16.67&&report.intervals.p99<=25
    return report
  }finally{meter.dispose();bank.dispose();view.dispose();canvas.remove()}
}
