// A8 calibration. Frame resolution 512 x 256, vertical FOV 90°, all front faces 4 metres away.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank,passes}=await import('/dist/cinematic/index.js')
  const canvas=document.createElement('canvas')
  const w=canvas.width=512,h=canvas.height=256
  const view=createViewport(canvas),bank=createCameraBank(view)
  const camera={kind:'perspective',position:[0,0,0],target:[0,0,-1],near:1,far:16,fov:Math.PI/2}
  const panel={...camera,id:'calibration',rect:[0,0,1,1],transparent:true}
  const frame=t=>({camera,ambient:0,nodes:[
    {id:'plane',shape:'box',position:[-3,0,-4.05],scale:[2,2,.1],color:0,emissive:0x808080},
    {id:'moving',shape:'box',position:[t,-.5*t,-4.05],scale:[1,1,.1],color:0,emissive:0x00ff00},
    {id:'pane',shape:'box',position:[5,0,-4.05],scale:[2,2,.1],color:0,emissive:0xff0000,materialProgram:{layers:[],opacity:.25}}
  ]})
  const sample=({rgba},x,y)=>Array.from(rgba.subarray((w*y+x)*4,(w*y+x+1)*4))
  const report={}
  try{
    const previous=bank.reference(frame(0),[panel]),current=frame(1)
    for(const name of passes){
      const result=bank.capture(current,[panel],name,{previous})
      if(result.labels){report.labels=result.labels;report.objects=result.objects}
      report[name]={plane:sample(result,160,128),moving:sample(result,288,144),
        pane:sample(result,416,128),clear:sample(result,48,128)}
    }
    report.post=sample(bank.capture(current,[{...panel,settings:{}}]),416,128)
    const expect=(value,reference,tolerance=1)=>{
      if(value.length!==reference.length||value.some((v,i)=>Math.abs(v-reference[i])>tolerance))
        throw Error('Unexpected pass '+JSON.stringify({value,reference}))
    }
    expect(report.beauty.plane,[128,128,128,255])
    expect(report.beauty.pane,[64,0,0,64])
    expect(report.post,[137,0,0,64])
    expect(report.alpha.pane,[64,64,64,255])
    expect(report.alpha.clear,[0,0,0,255])
    expect(report.shadow.plane,[0,0,0,255])
    expect(report.depth.clear,[255,255,255,255])
    const ids=new Set()
    for(const key of ['plane','moving','pane']){
      const [r,g,b,a]=report.depth[key]
      const d=(r+(g+(b+a/255)/256)/256)/256
      if(Math.abs(16/(16-15*d)-4)>.001)throw Error('View-depth reconstruction failed')
      expect(report.normal[key],[128,128,255,255])
      const [hi,mid,lo]=report.id[key]
      const id=(hi<<16)|(mid<<8)|lo
      if(!id||!report.labels[id]||ids.has(id))throw Error('Missing distinct object ID')
      if(report.objects[id]?.kind!=='node'||report.objects[id]?.id!==key)throw Error('Wrong authored capture ID')
      ids.add(id)
    }
    expect(report.motion.plane,[128,128,0,255])
    expect(report.motion.moving,[135,135,0,255])
    expect(report.motion.clear,[0,0,0,0])
    const again=bank.capture(frame(1),[panel],'id')
    expect(sample(again,288,144),report.id.moving,0)
    const shuffled=frame(1)
    shuffled.nodes.reverse()
    const reordered=bank.capture(shuffled,[panel],'id')
    const [r,g,b]=sample(reordered,416,128)
    if(reordered.objects[(r<<16)|(g<<8)|b]?.id!=='pane')throw Error('Reordered pane lost its ID')
    return report
  }finally{bank.dispose();view.dispose()}
}
