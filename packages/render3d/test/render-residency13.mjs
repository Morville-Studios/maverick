// Exercise ownership on a real transmitting asset, including bank-to-game return.
export async function check(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {FrameProfiler3D}=await import('@morvillestudios/maverick/production')
  const bytes=await (await fetch('/celia.glb')).arrayBuffer()
  const camera={kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.6}
  const monitor={id:'monitor',shape:'box',position:[.7,1,0],scale:[.4,.3,.1],color:0}
  const assert=(ok,label)=>{if(!ok)throw Error(label)}
  async function run(enabled){
    const canvas=document.createElement('canvas')
    const view=createViewport(canvas,{studio:true,prepareCharacterPasses:enabled})
    const meter=new FrameProfiler3D(view)
    let prior,peakBytes=0,warmed,revision=0
    const audit=phase=>{
      const counts=meter.characterPasses()
      if(!enabled)return assert(counts===null,'Unrequested copies')
      const {resident,allocations,releases}=counts
      assert(resident>=0&&resident===allocations-releases&&resident<=counts.peak,phase)
      if(prior)assert(allocations>=prior.allocations&&releases>=prior.releases&&
        prior.resident+(allocations-prior.allocations)-(releases-prior.releases)===resident,phase)
      prior=counts
    }
    try{
      view.resize(320,180,1)
      await view.loadGLB('character',bytes)
      const base={camera,nodes:[],ambient:1,actors:[{id:'game',asset:'character'}]}
      const draw=()=>meter.measure(++revision,()=>view.render(base))
      draw()
      audit('opening')
      for(let i=0;i<=10;i++){
        const bank=createCameraBank(view)
        try{
          const panels=[{...camera,id:'main',rect:[0,0,1,1]}]
          const frame={...base,nodes:[monitor],actors:[{id:'outfit'+i,asset:'character',
            colors:{top:i%2?0xff4411:0x2244ff}}]}
          const feeds=[{node:'monitor',width:128,height:96,
            panel:{...panels[0],id:'aux',position:[i%2?.2:-.2,1,3]}}]
          bank.render(frame,panels,{feeds})
          assert(bank.diagnostics().feedPixels===128*96,'Missing live target')
          const mem=meter.memory()
          peakBytes=Math.max(peakBytes,mem.geometryBytes+mem.textureBytesRGBA8)
          audit('mounted')
          bank.render(frame,panels)
          assert(bank.diagnostics().feedPixels===0,'Feed still resident')
          audit('removed')
        }finally{bank.dispose()}
        audit('closed')
        draw()
        audit('resumed')
        if(enabled)assert(!prior.held&&!prior.pending,'Retained camera originals')
        draw()
        const {textures,geometries,programs,draws,passes}=meter.latest()
        const state={textures,geometries,programs,draws,passes,...meter.memory()}
        if(warmed)assert(JSON.stringify(state)===JSON.stringify(warmed),
          'Growth on cycle '+i+': '+JSON.stringify({warmed,state}))
        else warmed=state
      }
      view.unloadGLB('character')
      audit('unloaded')
    }finally{
      meter.dispose()
      view.dispose()
    }
    audit('disposed')
    if(enabled)assert(prior.allocations>0&&prior.reuses>0&&!prior.resident&&
      !prior.held&&!prior.pending,'Incomplete disposal '+JSON.stringify(prior))
    return {warmed,peakBytes,counts:prior}
  }
  const off=await run(false),on=await run(true)
  assert(JSON.stringify(off.warmed)===JSON.stringify(on.warmed),'Extra work or resources')
  return {off,on}
}
