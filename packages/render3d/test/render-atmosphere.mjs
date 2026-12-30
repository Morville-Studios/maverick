// Public smoke fallback and camera lighting controls. No host assets or film data.
export async function check(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {ParticleEmitter3D}=await import('@morvillestudios/maverick/production')
  const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true})
  view.resize(960,540,1)
  const gl=canvas.getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info')
  const bank=createCameraBank(view)
  const smoke=[-1,1].map((sign,i)=>new ParticleEmitter3D({
    preset:'smoke',position:[sign*2.94,.045,-1.26],seed:400+i,count:156,lifetime:6.5,
    size:.38,radius:1.8,speed:.054,wind:[-sign*.36,.008,.025],gravity:0,
    color:0x554d73,endColor:0x6581a8,loop:true
  }).attach(view))
  function draw({index=4200,position=[0,1.2,6],lit=true,volume=0,nodes=[],split=false}={}){
    for(const emitter of smoke)emitter.update(index/24)
    const camera={kind:'perspective',position,target:[0,.22,-1.26],fov:.8}
    const frame={camera,nodes,background:0x0a0923,sun:{position:[2.5,4,4.8],intensity:1.75},ambient:.85}
    const lights=lit?[{kind:'spot',position:[1,3,1],target:camera.target,color:0xffaa77,intensity:20,angle:.7,shadows:true}]:[]
    const panel={id:'main',...camera,rect:[0,0,1,1],settings:{exposure:0,volume},lights}
    const panels=split?[{...panel,rect:[0,0,.5,1]},{...panel,id:'reverse',rect:[.5,0,.5,1],position:[0,1,-6]}]:[panel]
    return bank.capture(frame,panels).rgba.slice()
  }
  function delta(a,b){
    let n=0
    for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])n++
    return n
  }
  try{
    const raw=draw(),unlit=draw({lit:false}),beam=draw({volume:.1})
    const pair=draw({split:true})
    const motion=delta(pair,draw({split:true,index:4202}))
    bank.resetHistory()
    const seek=delta(pair,draw({split:true}))
    const nodes=[
      {id:'floor',shape:'box',scale:[9,.1,6],position:[0,-.05,-1]},
      {id:'step',shape:'box',scale:[2,.3,.6],position:[-1,.15,-1]},
      {id:'bar',shape:'box',scale:[.25,2,.25],position:[.3,1,0]}
    ]
    const foreground=draw({nodes,volume:.1})
    const close=draw({nodes,position:[1,.42,.5]})
    for(const emitter of smoke)emitter.detach()
    const coverage=delta(raw,draw())
    const nearCoverage=delta(close,draw({nodes,position:[1,.42,.5]}))
    const geometryCoverage=delta(foreground,draw({nodes,volume:.1}))
    const lightResponse=delta(raw,unlit),shaft=delta(raw,beam)
    if(!coverage||!nearCoverage||!geometryCoverage||!motion||seek||!shaft||lightResponse)
      throw Error(JSON.stringify({coverage,nearCoverage,geometryCoverage,motion,seek,shaft,lightResponse}))
    return {gpu:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      coverage,nearCoverage,geometryCoverage,motion,seek,shaft,lightResponse}
  }finally{
    for(const emitter of smoke)emitter.dispose()
    bank.dispose()
    view.dispose()
  }
}
