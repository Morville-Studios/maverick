export async function checkLightGraph(glb){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const {FrameProfiler3D}=await import('/dist/diagnostics.js')
  const canvas=document.createElement('canvas')
  const w=canvas.width=256,h=canvas.height=192
  const view=createViewport(canvas),bank=createCameraBank(view),meter=new FrameProfiler3D(view)
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const camera={kind:'perspective',position:[0,3,5],target:[0,.3,0],fov:.86}
  const panel={...camera,id:'main',rect:[0,0,1,1],lights:[]}
  const floor={id:'floor',shape:'box',position:[0,-.1,0],scale:[10,.2,10],color:0xaaaaaa}
  const emitter={id:'red',shape:'box',position:[-.85,.7,0],scale:[.65,1.4,1.4],color:0,emissive:0xff0000}
  const wall={id:'wall',shape:'box',position:[0,.9,0],scale:[.16,1.8,2.5],color:0}
  const frame={camera,ambient:.4,background:0,nodes:[floor,emitter],sun:{position:[-2,4,2],intensity:.55,shadows:true}}
  const indirect={strength:3,radius:3,samples:64}
  const image=(settings={},pass='beauty',p=panel)=>bank.capture({...frame},[{...p,settings}],pass).rgba
  function delta(a,b,x0=0,x1=w,y0=0,y1=h,c=0){
    let sum=0
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const i=(y*w+x)*4+c
      sum+=Math.abs(a[i]-b[i])
    }
    return sum/((x1-x0)*(y1-y0))
  }
  const records=[]
  try{
    for(const interior of [false,true]){
      frame.nodes=[floor,emitter]
      if(interior)frame.nodes.push({id:'back',shape:'box',position:[0,1.5,-2],scale:[7,3,.1],color:0x888888})
      const off=image(),on=image({indirect}),ref=image({indirect:{...indirect,samples:128}})
      const contact=delta(off,image({contacts:1}))
      const roi=(a,b)=>delta(a,b,135,164,104,126)
      const bounce=roi(on,off),error=roi(on,ref)
      const green=delta(on,off,135,164,104,126,1)
      image({indirect},'beauty',{...panel,position:[2,2,3]})
      const cut=delta(on,image({indirect}))
      assert(delta(off,image({indirect:{strength:0}}))===0,'disabled effect changed look')
      frame.nodes.push(wall)
      const leak=roi(image({indirect}),image())
      wall.position[0]=4
      const cleared=roi(image({indirect}),image())
      wall.position[0]=0
      frame.nodes.pop()
      emitter.position[0]=.85
      const moved=delta(on,image({indirect}))
      emitter.position[0]=-.85
      emitter.color=0xff0000
      emitter.emissive=0
      const directA=roi(image({indirect}),image())
      frame.sun.position[0]=2
      const directB=roi(image({indirect}),image())
      emitter.color=0
      emitter.emissive=0xff0000
      const light=delta(on,image({indirect}))
      frame.sun.position[0]=-2
      assert(bounce>2&&green<bounce*.4,'missing red bounce')
      assert(error<5&&leak<bounce*.35,'excess indirect error or blocked leakage')
      assert(cut<.05&&moved>1&&light>.1&&contact>.1,'stale or missing lighting')
      assert(Math.abs(cleared-bounce)<.2&&Math.abs(directA-directB)>.04,'bounce ignored moving occluder or sun')
      records.push({interior,bounce,green,leak,cleared,error,cut,moved,light,contact,directA,directB})
    }
    const costs=[]
    for(const samples of [0,32,64,128]){
      const draw=()=>bank.render(frame,[{...panel,settings:samples?{indirect:{...indirect,samples}}:{}}])
      draw()
      const times=[]
      for(let i=0;i<6;i++){
        meter.measure(i,draw)
        await new Promise(requestAnimationFrame)
        for(let retry=0;retry<10&&meter.capabilities.gpuTimer&&meter.latest().gpuMs===null;retry++)await new Promise(r=>setTimeout(r,10))
        const ms=meter.latest().gpuMs
        if(ms!==null)times.push(ms)
      }
      costs.push({samples,medianGpuMs:times.sort((a,b)=>a-b)[times.length>>1]??null,n:times.length,textures:meter.latest().textures})
    }
    assert(costs.every(c=>c.textures===costs[0].textures),'extra bounce targets retained')
    const post=image({postShader:{rgb:[0,'g','b']}})
    const postDelta=delta(post,image())
    await view.loadGLB('rig',Uint8Array.from(atob(glb),c=>c.charCodeAt(0)).buffer)
    const actor={id:'player',asset:'rig',clipOrder:['walk'],motion:{clip:'walk',seconds:.2}}
    frame.sun.position=[2,4,-2]
    frame.actors=[actor]
    frame.nodes=[floor]
    const graph={parameters:{x:.7},offset:[{parameter:'x'},0,0],rgb:[0,1,0]}
    const passes={},translationErrors={}
    for(const pass of ['beauty','depth','normal','id','shadow']){
      actor.shader=undefined
      const original=image({},pass)
      actor.shader=graph
      const shifted=image({},pass)
      if(pass!=='beauty'){
        actor.shader=undefined
        actor.position=[graph.parameters.x,0,0]
        const translated=image({},pass)
        actor.position=undefined
        actor.shader=graph
        translationErrors[pass]=Math.max(...[0,1,2].map(c=>delta(translated,shifted,0,w,0,h,c)))
      }
      passes[pass]=Math.max(...[0,1,2].map(c=>delta(original,shifted,0,w,0,h,c)))
    }
    const hot=image()
    graph.parameters.x=-.8
    const update=delta(hot,image(),0,w,0,h,1)
    const posed=image()
    actor.motion.seconds=.9
    const animation=delta(posed,image(),0,w,0,h,1)
    actor.shader={rgb:['x','v',0]}
    const fallback=image()
    actor.shader=undefined
    assert(delta(fallback,image())===0,'invalid shader did not fall back')
    function programCount(){
      meter.measure(1,()=>bank.render({...frame},[panel]))
      return meter.latest().programs
    }
    const baseline=programCount()
    for(let i=0;i<8;i++){
      actor.shader=i%2?graph:{offset:[0,['sin','x'],0]}
      programCount()
    }
    actor.shader=undefined
    const retained=programCount()-baseline
    assert(Object.values(passes).every(v=>v>.1),'missing deformation in capture')
    assert(Object.values(translationErrors).every(v=>v<.15),'inconsistent pass geometry')
    assert(retained<=0&&update>.1&&animation>.1&&postDelta>1,'hot shader or cleanup failed')
    return {records,costs,postDelta,passes,translationErrors,update,animation,retained}
  }finally{meter.dispose();bank.dispose();view.dispose()}
}
