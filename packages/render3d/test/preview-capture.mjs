export async function checkPreviewIsolation(){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank,captureTake}=await import('/dist/cinematic/index.js')
  const {PreviewQuality3D,FrameProfiler3D}=await import('/dist/production.js')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const width=128,height=96
  const create=()=>{
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    return {canvas,view:createViewport(canvas)}
  }
  const display=create(),output=create()
  const observed=[],exported=[]
  const inspect=(scene,list)=>{
    const saved=scene.onAfterRender
    scene.onAfterRender=()=>{
      const lamps=[]
      let detail=0
      scene.traverseVisible(o=>{
        if(o.isSpotLight||o.isPointLight)lamps.push(o.castShadow?o.shadow.map?.width:0)
        if(o.userData.frameNodeId==='subject')detail=o.geometry.index.count
      })
      if(lamps.length)list.push({lamps,detail})
    }
    return ()=>{scene.onAfterRender=saved}
  }
  const preview=createCameraBank(display.view,scene=>inspect(scene,observed))
  const meter=new FrameProfiler3D(display.view),bank=createCameraBank(output.view,scene=>inspect(scene,exported))
  const camera={kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.95}
  const panel={...camera,id:'stable',rect:[0,0,1,1],settings:{bloom:.25,grain:.04,vignette:.2},lights:[
    {kind:'spot',position:[1,2,2],target:[0,1,0],color:0xffffff,intensity:3,shadows:true,shadowSize:512},
    {kind:'spot',position:[0,15,2],color:0xffcc44,intensity:2,shadows:true,shadowSize:256},
    {kind:'point',position:[-1,0,1],color:0x134477,intensity:1}]}
  const authored=JSON.stringify(panel)
  const scene=i=>({camera,nodes:[
    {id:'subject',shape:'sphere',position:[(i-2)*.25,1,0],color:0x996644,castShadow:true},
    {id:'floor',shape:'box',position:[0,0,0],scale:[6,.1,5],color:0x654321,receiveShadow:true}],
    sun:{position:[1+i*.1,4,3],intensity:[1.5,.2,.8][i%3],shadows:true},
    reflectionProbe:{position:[0,1,0],size:32}})
  async function take(mode){
    exported.length=0
    const q=new PreviewQuality3D({mode}),rows=[],levels=[]
    const cancel=new AbortController()
    const plan={width,height,end:6,bank,rate:{numerator:24,denominator:1},
      sample(index){
        const frame=scene(index)
        for(let k=0;k<200;k++)q.observe(index%2?12:25)
        const {scale,level}=q.settings
        levels.push(level)
        const copy=q.panel(panel,[1,2],['bloom','grain','vignette'])
        display.view.resize(width,height,scale)
        const refresh=q.refreshReflection(index,index===2)
        const count=observed.length
        meter.measure(index,()=>preview.render({...frame,reflectionProbe:{...frame.reflectionProbe,refresh}},[copy]))
        assert(display.canvas.width===Math.floor(width*scale),'Preview scale missed')
        assert(observed.length===count+1,'Unexpected lighting passes')
        const {lamps}=observed.at(-1)
        assert(String(lamps)===(level==='performance'?'256,0':'512,256,0'),'Wrong shadow size or light count '+lamps)
        const passes=meter.report().samples.at(-1).passes
        assert(passes===(refresh?8:2),'Unexpected probe cadence '+passes)
        assert(JSON.stringify(panel)===authored,'Preview changed authored controls')
        return {frame,views:[panel]}
      },
      async write({index,seconds,images:{beauty}}){
        assert(index===rows.length&&seconds===index/24,'Timeline changed')
        assert(beauty.width===width&&beauty.height===height,'Output resized')
        const {lamps,detail}=exported.at(-1)
        assert(detail>1000&&String(lamps)==='512,256,0','Capture lost detail or lamps')
        const digest=await crypto.subtle.digest('SHA-256',beauty.rgba)
        rows.push(Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,'0')).join(''))
        if(index===2)cancel.abort()
      }}
    const first=await captureTake({...plan,start:0,signal:cancel.signal})
    assert(!first.complete&&first.next===3,'Incorrect checkpoint')
    const final=await captureTake({...plan,start:first.next})
    assert(final.complete&&rows.length===6&&new Set(rows).size===6,'Frozen or incomplete output')
    return {rows,levels,exported:[...exported]}
  }
  try{
    const auto=await take('auto'),fixed=await take('quality')
    assert(new Set(auto.levels).size===2&&new Set(fixed.levels).size===1,'Missing preview transitions')
    assert(JSON.stringify(auto.exported)===JSON.stringify(fixed.exported),'Changed geometry or lights')
    assert(auto.rows.every((v,i)=>v===fixed.rows[i]),'Preview changed output pixels')
    return {levels:auto.levels,hashes:auto.rows}
  }finally{meter.dispose();preview.dispose();bank.dispose();display.view.dispose();output.view.dispose()}
}
