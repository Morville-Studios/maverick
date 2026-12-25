// Both the packed browser consumer and node tests generate the same indexed surface.
const corners=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]]
const boundary=corners.map((point,i)=>[point,corners[(i+1)%4]])

export const patches=Array.from({length:64},(_,i)=>({
  id:String(i),center:[2*i,0,0],radius:1.5,boundary,color:i%2?0xa06a50:0x67a4aa,
  levels:[{id:'base'+i,error:.04,bytes:108},{id:'full'+i,error:0,bytes:144}]
}))

export function patch(level){
  const fine=!level.error
  return {
    positions:new Float32Array(fine?[...corners.flat(),0,0,.04]:corners.flat()),
    indices:new Uint16Array(fine?[0,1,4,1,2,4,2,3,4,3,0,4]:[0,1,2,0,2,3])
  }
}

export function shot(x,height=4,maxErrorPixels=1.35){
  const camera={kind:'orthographic',height,position:[x,0,4],target:[x,0,0]}
  return {views:[{camera,width:128,height:128}],maxErrorPixels}
}

function check(value,label){if(!value)throw Error('World probe '+label)}

export async function checkClusters({createViewport,MeshClusters3D,WorldCells3D,TerrainSurface3D,generateTerrain3D}){
  const canvas=document.createElement('canvas'),view=createViewport(canvas)
  view.resize(128,128,1)
  const gl=canvas.getContext('webgl2')
  const render=camera=>{
    view.render({camera,nodes:[],ambient:1.6,background:0,sun:{position:[3,1,2],intensity:2}})
    const pixels=new Uint8Array(128*128*4)
    gl.readPixels(0,0,128,128,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    check(gl.getError()===gl.NO_ERROR,'readback')
    return pixels
  }
  const reference=new MeshClusters3D({clusters:patches,budgetBytes:64*144,
    load:async(c,l)=>({value:patch(l),release(){}})})
  // Force every high resolution patch resident for the reference, bypassing
  // the moving camera's visibility and simplification decisions.
  await reference.update(shot(63,130,0))
  check(reference.stats.resident===64,'incomplete reference')
  let leased=0,peak=0,loads=0,missing=false
  const stream=new MeshClusters3D({clusters:patches,budgetBytes:504,load:async(c,l)=>{
    if(l.id==='full5')throw Error('refinement offline')
    const value=patch(l)
    const bytes=2*value.positions.byteLength+value.indices.byteLength
    leased+=bytes
    loads++
    peak=Math.max(peak,leased)
    return {value,release(){leased-=bytes}}
  }})
  let max=0,sum=0,samples=0,frames=0,coarse=false,fine=false
  for(const x of [4,5,6,7,8,9,10,11,10,9,8,7,6,5,4,120,121,4]){
    const detail=shot(x,x%4===2?3:4)
    const {selection,unavailable}=await stream.update(detail)
    missing ||= unavailable.includes('full5')
    coarse ||= selection.some(s=>s.level.startsWith('base'))
    fine ||= selection.some(s=>s.level.startsWith('full'))
    check(leased===stream.stats.bytes&&leased<=504,'lease accounting')
    reference.attach(view)
    const expected=render(detail.views[0].camera)
    reference.detach()
    stream.attach(view)
    const actual=render(detail.views[0].camera)
    stream.detach()
    for(let j=0;j<actual.length;j+=4){
      if(j>=48*128*4&&j<80*128*4)check(actual[j]>25,'visible seam')
      for(let k=j;k<j+3;k++){
        const diff=Math.abs(expected[k]-actual[k])
        sum+=diff
        max=Math.max(max,diff)
        samples++
      }
    }
    frames++
  }
  reference.dispose()
  const reserved=stream.stats.peakReservedBytes
  stream.dispose()
  check(coarse&&fine&&missing&&leased===0&&peak<=reserved&&reserved<=1008,'traversal or cleanup')
  check(max<=10&&sum/samples<=1,'full detail comparison')

  const cells=new WorldCells3D({worldId:'probe',cellSize:4,budgetBytes:3000,
    cells:Array.from({length:64},(_,i)=>({id:String(i),cell:[2**45+i,-(2**45)],bytes:1000})),
    traversal:{radius:.1,height:1.8,maxSlopeRadians:.6},
    load:async()=>({value:generateTerrain3D({columns:2,rows:2,cellSize:2,elevation:()=>0}),release(){}})})
  let previous
  for(const id of ['2','3','62','2']){
    const region=await cells.update(id)
    const surface=new TerrainSurface3D(region).attach(view)
    check(region.navigation===surface.navigation,'terrain navigation')
    const frame=render({kind:'orthographic',height:3,position:[2,5,2.01],target:[2,0,2]})
    check(frame[0]>25&&(!previous||frame.every((v,i)=>v===previous[i])),'terrain drift')
    previous=frame
    surface.dispose()
  }
  cells.dispose()
  await rapidCuts(MeshClusters3D,view,render)
  view.dispose()
  return {frames,loads,peak,reserved,max,mean:sum/samples}
}

// A late decoder may ignore abort. Keep rendering the old camera until its
// replacement is complete, including when a superseded request settles last.
async function rapidCuts(MeshClusters3D,view,render){
  let hold,started,late,live=0
  const waiting=new Promise(resolve=>{started=resolve})
  const gate=new Promise(resolve=>{hold=resolve})
  const drained=new Promise(resolve=>{late=resolve})
  const surface=new MeshClusters3D({clusters:patches,budgetBytes:504,concurrency:1,
    async load(cluster,level,signal){
      const delayed=cluster.center[0]>50
      if(delayed){started(signal);await gate}
      live+=level.bytes
      return {value:patch(level),release(){live-=level.bytes;if(delayed)late()}}
    }}).attach(view)
  const image=x=>render(shot(x).views[0].camera)
  const same=(a,b)=>a.every((v,i)=>v===b[i])
  try{
    await surface.update(shot(4))
    const first=image(4)
    const stale=surface.update(shot(120)).then(()=>false,e=>e.name==='AbortError')
    const signal=await waiting
    check(same(first,image(4)),'previous camera during load')
    const next=surface.update(shot(10))
    check(signal.aborted&&await stale,'superseded cut')
    check(same(first,image(4)),'previous camera during cancellation')
    hold()
    await Promise.all([next,drained])
    const current=image(10)
    check(!same(first,current)&&current[64*128*4]>25,'new camera coverage')
    check(live===surface.stats.bytes&&live<=504&&surface.stats.peakReservedBytes<=1008,'cut budget')
    await surface.update(shot(4))
    check(same(first,image(4)),'return after stale decode')
  }finally{hold();surface.dispose()}
  check(live===0,'cut lease leak')
}
