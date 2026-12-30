export async function check(){
  const {createOfflineCapture3D}=await import('@morvillestudios/maverick/cinematic')
  const ok=(test,message)=>{if(!test)throw Error(message)}
  async function rejects(work,pattern){
    try{await work()}catch(error){if(pattern.test(error.message))return;throw error}
    throw Error('Expected rejection '+pattern)
  }
  const canvas=document.createElement('canvas')
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.8}
  const panel={...camera,id:'main',rect:[0,0,1,1],jitter:[.1,.1],settings:{exposure:0}}
  const data={camera,nodes:[{id:'box',shape:'box',position:[0,0,0],scale:[1,1,1],color:0xff2200}],ambient:1}
  const exporter=createOfflineCapture3D(canvas)
  try{
    exporter.view.resize(96,64,1)
    const gl=canvas.getContext('webgl2')
    ok(!gl.getContextAttributes().antialias,'MSAA enabled')
    const capture=()=>exporter.capture(data,[panel])
    const active=capture()
    await rejects(capture,/busy/)
    const a=await active
    ok(a.width===96&&a.height===64&&new Set(a.rgba).size>4,'empty output')
    ok(exporter.evaluations===1&&panel.jitter[0]===.1,'sample advanced state')
    await rejects(()=>exporter.capture(data,[]),/camera views/)
    const b=await capture()
    ok(b.rgba.every((v,i)=>v===a.rgba[i]),'repeat drift')
    const loss=gl.getExtension('WEBGL_lose_context')
    ok(loss,'loss test unavailable')
    const interrupted=capture()
    loss.loseContext()
    await rejects(()=>interrupted,/unavailable|interrupted/)
    await rejects(capture,/unavailable/)
    return {repeat:true,lossRejected:true}
  }finally{
    exporter.dispose()
    exporter.dispose()
    await rejects(()=>exporter.capture(data,[panel]),/unavailable/)
  }
}
