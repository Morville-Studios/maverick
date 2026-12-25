// Measure both execution orders on the same device. Never infer timing from draw count.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const {FrameProfiler3D}=await import('/dist/production.js')
  const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
  const camera={kind:'perspective',position:[0,2,7],target:[0,1,0],fov:.83}
  const panels=[{...camera,id:'a',rect:[0,0,.5,1]},{...camera,id:'b',position:[1,2,6],rect:[.5,0,.5,1]}]
  const sessions=[]
  const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)]??null
  try{
    for(const batchActorSkins of [false,true]){
      const canvas=document.createElement('canvas')
      const view=createViewport(canvas,{batchActorSkins}),bank=createCameraBank(view)
      const meter=new FrameProfiler3D(view,100)
      sessions.push({view,bank,meter})
      view.resize(960,540,1)
      const info=await view.loadGLB('rig',bytes.slice(0))
      const actors=Array.from({length:24},(_,i)=>({id:'p'+i,asset:'rig',
        position:[(i%6-2.5)*.68,0,-Math.floor(i/6)*.9],
        colors:{[info.materials[0]]:i%2?0xff4455:0x003366},
        motion:{clip:'walk',seconds:i/27},clipLayers:[{clip:'run',seconds:i/31,mask:{hand_r:.7}}]}))
      const frame={camera,actors,nodes:[],ambient:1.3,sun:{position:[2,4,3],intensity:1}}
      sessions.at(-1).frame=frame
      await bank.prepareFrameAsync(frame,panels)
    }
    const orders=[]
    for(const order of [[0,1],[1,0]]){
      const pair=[]
      for(const i of order){
        const {bank,meter,frame}=sessions[i]
        for(let t=-12;t<48;t++){
          await new Promise(requestAnimationFrame)
          frame.actors.forEach((a,j)=>{a.motion.seconds=(t+12)/30+j/27})
          if(t<0)bank.render({...frame},panels)
          else meter.measure(t,()=>bank.render({...frame},panels))
        }
        await new Promise(resolve=>setTimeout(resolve,100))
        const rows=meter.report().samples.slice(-48)
        const gpu=rows.flatMap(s=>s.gpuMs===null?[]:[s.gpuMs])
        if(rows.length!==48||rows.some(s=>s.actorBatches.submissions!==2*i))throw Error(JSON.stringify(rows[0]))
        pair[i]={cpu:median(rows.map(s=>s.submitMs)),gpu:median(gpu),queries:gpu.length,
          draws:rows[0].draws,batches:rows[0].actorBatches}
      }
      const [a,b]=sessions.map(({bank,frame})=>bank.capture(frame,panels).rgba)
      if(a.some((v,i)=>Math.abs(v-b[i])>1))throw Error('Batch picture changed')
      orders.push({order,isolated:pair[0],batched:pair[1]})
    }
    const {frame,bank,meter}=sessions[1]
    frame.sun.shadows=true
    meter.measure(49,()=>bank.render({...frame},panels))
    const shadow=meter.latest().actorBatches
    if(shadow.submissions||!shadow.fallbacks.shadows)throw Error('Shadow diagnostics')
    return {orders,shadow}
  }finally{for(const {view,bank,meter} of sessions){meter.dispose();bank.dispose();view.dispose()}}
}
