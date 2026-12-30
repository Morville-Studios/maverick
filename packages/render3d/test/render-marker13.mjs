// Optional R13-11. Supply the same authorized GLB used by rig-controls13 via MAVERICK_SPEECH_FIXTURE.
export async function check(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const ok=(condition,message)=>{if(!condition)throw Error(message)}
  const response=await fetch('/speech.glb')
  ok(response.ok,'Missing review GLB')
  const bytes=await response.arrayBuffer()
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    n=>n.toString(16).padStart(2,'0')).join('')
  const view=createViewport(document.createElement('canvas'))
  let bank
  try{
    const width=480,height=480
    view.resize(width,height,1)
    bank=createCameraBank(view)
    const camera={kind:'perspective',position:[0,1,31],target:[0,1,0],fov:2*Math.atan(.05)}
    const panels=[{...camera,id:'probe',rect:[0,0,1,1]}]
    const marker={id:'marker',shape:'box',scale:[.1,.1,.005],color:0x00ff00}
    // World offset keeps the marker in front of the live rig for a positive visibility control.
    const offset=[0,0,1],options={attachments:[{actor:'host',node:'marker',joint:'hand_l',offset}]}
    const previous=new Map(),cases=[]
    for(let cycle=0;cycle<2;cycle++){
      const info=await view.loadGLB('rig',bytes.slice(0))
      ok(info.joints.includes('hand_l'),'No hand_l joint')
      const clip=info.clips.find(c=>c.name==='face_concertProbe')??info.clips[0]
      ok(clip,'No motion')
      for(const [name,seconds,jointOffsets] of [
        ['rest'],['bend',undefined,{forearm_l:[.63,0,0]}],
        ['twist',undefined,{forearm_l:[0,.39,0],...(info.joints.includes('jaw')?{jaw:[.09,0,0]}:{})}],
        ['direct',1.77],['later',2.8],['reverse',1.77]
      ]){
        const actor={id:'host',asset:'rig',jointOffsets}
        if(seconds!==undefined)actor.motion={clip:clip.name,seconds,loop:false}
        const frame={actors:[actor],nodes:[marker],camera,ambient:1.5}
        const bare={...frame,nodes:[]}
        bank.resetHistory()
        let p
        bank.inspect(frame,panels,q=>{
          p=q.project(view.joints('host').hand_l.map((v,i)=>v+offset[i]))
        },options)
        ok(p?.inside,name+' hand outside view')
        const x=Math.floor(p.x),y=Math.floor(p.y),center=4*(y*width+x)
        const visible=bank.capture(frame,panels,'id',options)
        const idAt=({rgba},i)=>rgba[i]*65536+rgba[i+1]*256+rgba[i+2]
        const id=idAt(visible,center)
        ok(id&&visible.objects[id]?.id==='marker',name+' marker not visible')
        let sx=0,sy=0,count=0
        for(let j=0;j<height;j++)for(let i=0;i<width;i++){
          if(idAt(visible,4*(j*width+i))===id){sx+=i+.5;sy+=j+.5;count++}
        }
        const error=Math.hypot(sx/count-p.x,sy/count-p.y)
        ok(count>=196&&count<=324&&error<=1,name+' marker pixels '+count+' projection error '+error)
        const on=bank.capture(frame,panels,'beauty',options).rgba
        const off=bank.capture(bare,panels,'beauty').rgba
        const removed=bank.capture(bare,panels,'id')
        ok(!Object.values(removed.objects).some(o=>o.id==='marker'),name+' stale marker')
        ok([0,1,2].some(k=>Math.abs(on[center+k]-off[center+k])>20),name+' unchanged beauty')
        const key=name==='reverse'?'direct':name
        const signature=[p.x,p.y,sx,sy,count]
        if(previous.has(key))ok(previous.get(key).every((v,i)=>Math.abs(v-signature[i])<=1e-6),
          name+' marker drift')
        else previous.set(key,signature)
        cases.push({cycle,name,count,error})
      }
      bank.render({camera,actors:[],nodes:[]},panels)
      view.unloadGLB('rig')
    }
    return {digest,cases}
  }finally{
    try{bank?.dispose()}finally{view.dispose()}
  }
}
