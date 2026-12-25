export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {integrateMotion3D,submitEffectRays3D,FrameProfiler3D}=await import('/dist/production.js')
  const canvas=document.querySelector('canvas'),view=createViewport(canvas),meter=new FrameProfiler3D(view)
  const gl=canvas.getContext('webgl2'),assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const event=name=>new Promise(done=>canvas.addEventListener(name,done,{once:true}))
  const wait=ms=>new Promise(done=>setTimeout(done,ms))
  const n=65536
  const state=Float32Array.from({length:4*n},(_,i)=>((i*113)%65537)/65537-.5)
  const job={state,steps:120,dt:1/120,acceleration:[.02,-.03],drag:.99}
  try{
    const cpu=await integrateMotion3D(job)
    const gpu=await integrateMotion3D(job,view)
    assert(cpu.backend==='cpu'&&gpu.backend==='gpu','Backend selection')
    let maxError=0
    for(let i=0;i<state.length;i++)maxError=Math.max(maxError,Math.abs(cpu.state[i]-gpu.state[i]))
    assert(maxError<=.0001,'Motion error '+maxError)
    for(const v of [view,undefined]){
      const abort=new AbortController()
      const promise=integrateMotion3D({...job,signal:abort.signal},v)
      abort.abort()
      const ok=await promise.then(()=>false,e=>e.name==='AbortError')
      assert(ok,'Cancellation')
    }
    const running=integrateMotion3D(job,view),ext=gl.getExtension('WEBGL_lose_context')
    await wait(1)
    const lost=event('webglcontextlost')
    ext.loseContext()
    await lost
    const fallback=await running
    assert(fallback.backend==='cpu'&&fallback.state.every((v,i)=>v===cpu.state[i]),'Recovery')
    await wait(150)
    const restored=event('webglcontextrestored')
    ext.restoreContext()
    await restored
    assert((await integrateMotion3D(job,view)).backend==='gpu','Restored GPU')
    const surfaces=[{id:'mirror',kind:'plane',normal:[0,1,0],offset:0,mirror:true},
      {id:'near',kind:'sphere',center:[3,.75,0],radius:.25},
      {id:'reflected',kind:'sphere',center:[0,2,0],radius:.5}]
    const rays=Array.from({length:100},(_,i)=>({origin:[i%3===1?3:i%3===2?5:0,1.1+i*.003,0],
      direction:[0,i%3===2?1:-1,0],range:5}))
    const synchronizations=[]
    let maxDistance=0
    for(let i=0;i<124;i++){
      let read
      meter.measure(i,()=>{
        read=submitEffectRays3D(view,rays,surfaces)
        return {status:'ready'}
      })
      const start=performance.now()
      const results=read()
      synchronizations.push(performance.now()-start)
        for(const [j,{id,mirror,distance}] of results.entries()){
          const kind=j%3,y=rays[j].origin[1]
          assert(id===['reflected','near',undefined][kind]&&mirror===(kind?undefined:'mirror'),'Ray '+j+' '+id)
          maxDistance=Math.max(maxDistance,Math.abs(distance-[y+1.5,y-1,5][kind]))
        }
      await wait(1)
    }
    const times=meter.report().samples.map(s=>s.gpuMs).filter(t=>t!=null).sort((a,b)=>a-b)
    const p95=times[Math.ceil(times.length*.95)-1]
    assert(maxDistance<=.01&&times.length>=100&&p95<=4,'Ray budget '+[maxDistance,times.length,p95])
    assert(!gl.getError(),'WebGL failure')
    return {n,maxError,maxDistance,timers:times.length,p95,readback:synchronizations.sort((a,b)=>a-b)[117]}
  }finally{view.dispose()}
}
