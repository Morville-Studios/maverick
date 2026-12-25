export async function check(){
  const {OcclusionQueries3D}=await import('@morvillestudios/maverick/production')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const canvas=document.querySelector('canvas'),view=createViewport(canvas)
  const gl=canvas.getContext('webgl2'),queries=new OcclusionQueries3D(view)
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const camera={kind:'perspective',position:[0,0,5],target:[0,0,0],fov:1}
  const frame={camera,nodes:[{id:'door',shape:'box',position:[0,0,2],scale:[2,3,.1],color:0x669944}]}
  const bounds=[{id:'behind',center:[0,0,0],radius:.2},{id:'front',center:[0,0,3],radius:.1}]
  const read=()=>{
    const out=new Uint8Array(96*96*4)
    gl.readPixels(0,0,96,96,gl.RGBA,gl.UNSIGNED_BYTE,out)
    return out
  }
  const collect=async revision=>{
    for(let i=0;i<90;i++){
      await new Promise(requestAnimationFrame)
      const values=bounds.map(b=>queries.result(camera,b,revision))
      if(values.every(v=>v!==null))return values
    }
    throw Error('Visibility queries did not resolve')
  }
  try{
    view.resize(96,96,1)
    view.render(frame)
    const before=read()
    assert(queries.visible(camera,bounds,1).length===2,'Missing initial visibility')
    queries.render(frame,bounds,1)
    assert(read().every((v,i)=>v===before[i]),'Probe wrote color')
    const closed=await collect(1)
    assert(!closed[0]&&closed[1]&&queries.visible(camera,bounds,1).length===1,'Closed '+closed)
    assert(queries.visible({...camera,position:[2,0,5]},bounds,1).length===2,'Stale cut')
    assert(queries.visible(camera,[{...bounds[0],center:[1,0,0]}],1).length===1,'Stale movement')
    assert(queries.visible(camera,bounds,2).length===2,'Stale revision')
    queries.render({camera,nodes:[]},bounds,2)
    const open=await collect(2)
    assert(open.every(Boolean)&&gl.getError()===gl.NO_ERROR,'Open '+open)
    view.dispose()
    let released=false
    try{queries.visible(camera,bounds,2)}catch{released=true}
    assert(released,'Lease remained active')
    return {open,closed,released}
  }finally{queries.dispose();view.dispose()}
}
