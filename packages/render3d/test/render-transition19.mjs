// Matched path for both backends. No game-local renderer or synthetic lighting.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const canvas=document.querySelector('canvas'),view=createViewport(canvas,{authoredCel:true})
  const width=1920,height=1080
  const gl=canvas.getContext('webgl2'),pixels=new Uint8Array(width*height*4)
  const samples=[]
  try{
    view.resize(width,height,1)
    const bytes=await (await fetch('/celia.glb')).arrayBuffer()
    await view.loadGLB('cast',bytes)
    function scene(t){
      const x=t*6-3
      const lighting={lights:[{position:[x,2,1],radius:4,color:[1,.4,.3]},
        {position:[2-x,1.5,-1],radius:5,color:[.2,.4,1]}],
        blockers:[{min:[-1+t,0,-1],max:[-.8+t,2,0]}]}
      return {
        camera:{kind:'perspective',position:[x,1.6,4],target:[x,1,0],fov:.8},
        sun:{position:[4,6,3],shadows:true,intensity:1+t},ambient:.8+t,background:0x809acc,
        actors:[{id:'lead',asset:'cast',position:[x,0,0],motion:{clip:'walk',seconds:t}}],
        nodes:[
          {id:'ground',shape:'box',position:[0,-.05,0],scale:[15,.1,9],receiveShadow:true,color:0xb6a18e,
            materialProgram:{layers:[],lighting}},
          {id:'roof',shape:'box',position:[-3,3,0],scale:[6,.1,6],castShadow:true,color:0xf1ece1},
          {id:'wall',shape:'box',position:[-3,1.5,-2],scale:[6,3,.1],color:0x836eab},
          {id:'glass',shape:'box',position:[0,1,1],scale:[.7,2,.05],materialProgram:{layers:[],opacity:.4},color:0x80ffe0},
          {id:'mirror',shape:'sphere',position:[1,.5,0],scale:[1,1,1],metalness:1,roughness:.1}
        ],
        reflectionProbes:[{position:[1,.5,0],size:64,receivers:['mirror'],contributors:{actors:['lead'],nodes:['wall','ground','roof']}}]
      }
    }
    for(const t of [0,.25,.5,.75,1,0]){
      const frame=scene(t)
      const start=performance.now()
      const stats=view.render(frame)
      const submitMs=performance.now()-start
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      if(gl.getError()||!stats.draws)throw Error('Invalid frame')
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)),n=>n.toString(16).padStart(2,'0')).join('')
      samples.push({t,hash,submitMs,draws:stats.draws,triangles:stats.triangles})
    }
    if(samples[0].hash!==samples.at(-1).hash||new Set(samples.map(s=>s.hash)).size!==5)
      throw Error('Unstable transition '+JSON.stringify(samples))
    // Preserve the six raw controls above. Exercise opt-in coordination separately.
    const {prepareSceneLighting3D}=await import('/dist/production.js')
    const {createCameraBank}=await import('/dist/cinematic/index.js')
    const bank=createCameraBank(view)
    const grid={min:[-3,0,-3],max:[3,3,3],dimensions:[2,2,2],
      values:Float32Array.from({length:24},(_,i)=>i%6<3?.08:.32)}
    const prepared=(t,look,effects)=>{
      const frame=scene(t)
      const block={id:'block',shape:'box',position:[-.9+t,1,-.5],scale:[.2,2,1],color:0x604040}
      const {lighting}=frame.nodes[0].materialProgram
      frame.nodes[0].materialProgram=undefined
      frame.nodes.push(block)
      return prepareSceneLighting3D(frame,[{id:'main',...frame.camera,rect:[0,0,1,1],look,lights:[]}],
        {receivers:['ground','wall'],lights:lighting.lights,grid,blockers:[{node:'block'}],
          follow:[{probe:0,node:'mirror'}],effects,
          lamps:[{kind:'spot',position:[t,3,1],target:[0,0,0],intensity:12,color:0xffcfaa,shadows:true},
            {kind:'point',position:[-2*t,2,-1],intensity:4,color:0x9080ff}]})
    }
    const {createGraphicsSession3D}=await import('/dist/production.js')
    const fallback=await createGraphicsSession3D(document.createElement('div'),{
      backend:'auto',requires:['cinematic','probes'],authoredCel:true})
    const checks={}
    try{
      if(fallback.info.actual!=='webgl2'||!fallback.info.reason?.includes('probes'))throw Error('Missing compatibility path')
      fallback.resize(width,height,1)
      await fallback.loadGLB('cast',bytes)
      const control=createCameraBank(fallback.view)
      try{
      for(const look of ['realistic','cel','anime']){
        const values=[]
        const effects={contacts:.5,indirect:{strength:1,radius:2,samples:48}}
        for(const t of [0,.5,1,0]){
          const {frame,panels}=prepared(t,look,effects)
          const start=performance.now()
          const bytes=bank.capture(frame,panels).rgba
          const readbackMs=performance.now()-start
          const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
          const matched=prepared(t,look,effects)
          const other=control.capture(matched.frame,matched.panels).rgba
          if(other.length!==bytes.length||other.some((value,i)=>value!==bytes[i]))throw Error('Changed '+look+' on Auto at '+t)
          values.push({t,hash,readbackMs})
        }
        if(new Set(values.map(v=>v.hash)).size!==3||values[0].hash!==values[3].hash)
          throw Error('Unstable lighting during '+look+' transition '+JSON.stringify(values))
        checks[look]=values
      }
      }finally{control.dispose()}
      if(new Set(Object.values(checks).map(values=>values[1].hash)).size!==3)throw Error('Missing material preset')
      const at=prepared(.5,'realistic',{})
      const direct=bank.capture(at.frame,at.panels).rgba
      for(const settings of [{contacts:.7},{indirect:{strength:2,samples:48}}]){
        const view=prepared(.5,'realistic',settings)
        const on=bank.capture(view.frame,view.panels).rgba
        let changed=0
        for(let i=0;i<on.length;i++){
          if(i%4===3&&direct[i]!==on[i])throw Error('Effect changed alpha')
          if(direct[i]!==on[i])changed++
        }
        if(changed<100)throw Error('Missing lighting effect '+JSON.stringify(settings))
        checks[Object.keys(settings)[0]]=changed
      }
    }finally{bank.dispose();fallback.dispose()}
    console.log('[actor-test] transition '+JSON.stringify(checks))
    return samples
  }finally{view.dispose()}
}
