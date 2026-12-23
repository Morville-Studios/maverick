/** Compare the current frame against the same submission with no trusted bounds. */
export async function checkAnimatedBounds({createViewport,createCameraBank},testGLB) {
  const view=createViewport(document.createElement('canvas'),{studio:true})
  const bank=createCameraBank(view)
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const report={compared:0}
  const camera={kind:'perspective',position:[0,1,3],target:[0,1,0],fov:.8}
  const panels=[{...camera,id:'left',rect:[0,0,.5,1]},
    {...camera,id:'right',position:[10,1,3],target:[10,1,0],rect:[.5,0,.5,1]}]
  const scene={camera,nodes:[],ambient:1.5}
  const actor=(x,seconds,id='one')=>({id,asset:'rig',position:[x,0,0],motion:{clip:'walk',seconds},
    animatedBounds:{revision:1,center:[x+.5,1,0],radius:1.7}})
  const match=(frame,pass='beauty')=>{
    const options=pass==='motion'?{previous:bank.reference({...frame,actors:frame.actors.map(a=>({...a,motion:{clip:'walk',seconds:0}}))},panels)}:undefined
    const a=bank.capture(frame,panels,pass,options)
    const b=bank.capture({...frame,boundsRevision:1},panels,pass,options)
    check(a.rgba.every((value,i)=>value===b.rgba[i]),'Bounded '+pass+' image changed')
    report.compared++
  }
  try {
    view.resize(320,160,1)
    await view.loadGLB('rig',testGLB(.1,.95,{name:'bodySkin',doubleSided:true}))
    const outside={...scene,actors:[actor(10,0)]}
    report.reference=view.render(outside).draws
    report.bounded=view.render({...outside,boundsRevision:1}).draws
    check(report.reference>0&&report.bounded===0,'Unexpected outside draws')
    check(view.render({...outside,boundsRevision:2}).draws===report.reference,'Stale bound culled')
    for(const [x,t] of [[10,0],[.95,.95],[.5,.02],[-.5,.8],[0,.12],[10,.99]]){
      match({...scene,actors:[actor(x,t),actor(9,t,'two')]})
    }
    const shadow={...scene,actors:[actor(-.5,.6),actor(3,.1,'two')],
      nodes:[{id:'floor',position:[0,-.1,0],shape:'box',scale:[10,.2,6],receiveShadow:true}],
      sun:{position:[4,2,1],intensity:2,shadows:true}}
    for(const pass of ['beauty','alpha','id','depth','normal','shadow','motion'])match(shadow,pass)
    const positions=new Float32Array([-.8,-.8,0,.8,-.8,0,0,.8,0])
    const part={positions,normals:new Float32Array([0,0,1,0,0,1,0,0,1]),indices:new Uint16Array([0,1,2]),
      joints:new Uint16Array(12),weights:new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]),uvs:new Float32Array(6),
      surface:'hair',color:[1,0,0],cutoff:.6}
    const model=x=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,0,0,1])
    const palette=model(0)
    const live={parts:[part],palette,instances:[{model:model(10),palette}],
      animatedBounds:{center:[10,0,0],radius:2,revision:1}}
    match({...scene,live})
    check(view.render({...scene,live,boundsRevision:1}).draws===0,'Live tips still submitted')
    live.instances.push({model:model(0),palette})
    live.animatedBounds={center:[5,0,0],radius:7,revision:1}
    match({...scene,live})
    check(view.render({...scene,live,boundsRevision:1}).draws>0,'Partial group omitted')
    for(const [i,x] of [-.032,.032].entries()){
      panels[i]={...panels[i],position:[x,1,3],target:[x,1,0]}
    }
    for(const x of [-1.65,-1.3,-1.22,1.23,1.33,2.15]){
      const a=actor(x,.45)
      a.animatedBounds={revision:1,center:[x+.475,1.05,0],radius:.71}
      match({...scene,actors:[a]})
    }
    const limb=actor(-2.8,.15)
    limb.jointOffsets={fin:[0,0,-1.3]}
    limb.animatedBounds={revision:1,center:[-2.8,.25,0],radius:1.1}
    match({...scene,actors:[limb]})
    return report
  } finally {bank.dispose();view.dispose()}
}
