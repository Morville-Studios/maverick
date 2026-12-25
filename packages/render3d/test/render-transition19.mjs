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
    return samples
  }finally{view.dispose()}
}
