export async function check(visualOnly=false){
  const {createGraphicsSession3D}=await import('/dist/production.js')
  const host=document.createElement('div')
  document.body.append(host)
  const session=await createGraphicsSession3D(host,{backend:'webgpu'})
  // A uniform panel hides a vertical flip, even if center picking agrees.
  const panel={width:128,height:128,node:'screen',items:[
    {x:0,y:0,width:128,height:64,color:0xeb4028},
    {x:0,y:64,width:128,height:64,color:0x3071e9}
  ]}
  const frame={camera:{kind:'perspective',position:[0,1,5],target:[0,1,0],fov:.84},ambient:1.3,
    sun:{position:[2,4,3],intensity:1.5,shadows:true},
    nodes:[{id:'floor',shape:'box',position:[0,-.1,0],scale:[6,.2,4],color:0x888888},
      {id:'window',shape:'box',position:[-1.2,1,0],materialProgram:{layers:[],opacity:.45},color:0x7744cc},
      {id:'screen',shape:'box',position:[0,1,0],scale:[.8,.8,.1]}],
    actors:[{id:'hero',asset:'rowan',position:[1.1,0,0],motion:{clip:'walk',seconds:.45}}],screens:[panel]}
  async function measure(){
    const times=[]
    for(let i=0;i<150;i++){
      await new Promise(requestAnimationFrame)
      frame.actors[0].motion.seconds=i/60
      const start=performance.now()
      session.render(frame)
      if(i>=30)times.push(performance.now()-start)
    }
    frame.actors[0].motion.seconds=.45
    times.sort((a,b)=>a-b)
    return {submitP95:times[113],submitP99:times[118],samples:times.length}
  }
  async function sample(){
    const stats=session.render(frame)
    const pixels=(await session.capture()).data
    const pick=session.view.pickScreen(.5,.5)
    if(pick?.node!=='screen'||Math.abs(pick.x-64)>1||Math.abs(pick.y-64)>1)throw Error('Picking '+JSON.stringify(pick))
    for(const y of [500,580]){
      const hit=session.view.pickScreen(.5,y/1080)
      const index=(y*1920+960)*4
      const top=y<540
      if(hit?.node!=='screen'||(hit.y<64)!==top||
        (top?1:-1)*(pixels[index]-pixels[index+2])<100)
        throw Error(session.info.actual+' screen orientation at '+y+': '+JSON.stringify(hit))
    }
    return {pixels,stats,joints:session.view.joints('hero')}
  }
  try{
    session.resize(1920,1080)
    const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
    await session.loadGLB('rowan',bytes)
    const a=await sample(),gpuTime=visualOnly?undefined:await measure()
    await session.switchBackend('webgl2')
    const b=await sample(),glTime=visualOnly?undefined:await measure()
    if(JSON.stringify(a.joints)!==JSON.stringify(b.joints))throw Error('Pose changed')
    let total=0,large=0,peak=0
    for(let i=0;i<a.pixels.length;i+=4){
      let d=0
      for(let c=0;c<3;c++){
        const v=Math.abs(a.pixels[i+c]-b.pixels[i+c])
        total+=v;d=Math.max(d,v)
      }
      peak=Math.max(d,peak);if(d>12)large++
    }
    const report={gpuTime,glTime,mean:total/(1920*1080*3),fraction:large/(1920*1080),peak,gpu:a.stats,gl:b.stats,bytes:session.retainedBytes}
    if(report.mean>2||report.fraction>.01)throw Error(JSON.stringify(report))
    session.unloadGLB('rowan')
    if(session.retainedBytes)throw Error('Retained bytes after unload')
    return report
  }finally{session.dispose();host.remove()}
}
