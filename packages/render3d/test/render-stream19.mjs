// Bounded multi-area game fixture, shared between Node and the installed browser.
export async function check(api){
  const {SceneStream3D,TexturePages3D,WorldCells3D,generateTerrain3D}=api??await import('/dist/production.js')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const canvas=api?null:document.querySelector('canvas')
  const view=canvas?(await import('/dist/index.js')).createViewport(canvas):null
  const gl=canvas?.getContext('webgl2')
  view?.resize(128,128,1)
  const render=camera=>{
    if(!view)return []
    view.render({camera,nodes:[],ambient:1.5,background:0,sun:{position:[2,1,2],intensity:1}})
    const frame=new Uint8Array(128*128*4)
    gl.readPixels(0,0,128,128,gl.RGBA,gl.UNSIGNED_BYTE,frame)
    assert(gl.getError()===0,'WebGL readback')
    for(let i=0;i<frame.length;i+=4)assert(frame[i]+frame[i+1]+frame[i+2]>0,'Hole in streamed surface')
    return frame
  }
  const MiB=1024*1024,areas=[0,1,2,3,4]
  const corners=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]]
  const boundary=corners.map((p,i)=>[p,corners[(i+1)%4]])
  const clusters=areas.map(i=>({id:'land'+i,cell:'cell'+i,center:[8*i,0,0],radius:1.5,boundary,levels:[
    {id:'coarse'+i,page:'page'+i,error:.1,bytes:140},{id:'full'+i,page:'fine'+i,error:0,bytes:184}
  ]}))
  const pages=areas.flatMap(i=>['page','fine'].map(prefix=>({id:prefix+i,level:0,x:0,y:0,
    bytes:(prefix==='fine'?36:4)*MiB})))
  const cells=areas.map(i=>({id:'cell'+i,bytes:16*MiB,cell:[i,0]}))
  const camera=x=>({position:[x,0,4],target:[x,0,0],kind:'orthographic',height:1})
  const report=[]
  try{
    for(const budget of [256,96]){
      let leases=0,late,held,aborted=false,oversized=false
      const entered=new Promise(resolve=>{held=resolve})
      const stream=new SceneStream3D({budgetBytes:budget*MiB,clusters,pages,cells,
        async load(cluster,level,signal){
          if(cluster.id==='land4'){
            held()
            await new Promise(resolve=>{late=resolve})
            aborted=signal.aborted
          }
          const full=!level.error
          const positions=new Float32Array(full?[...corners.flat(),0,0,0]:corners.flat())
          const indices=new Uint16Array(full?[0,1,4,1,2,4,2,3,4,3,0,4]:[0,1,2,0,2,3])
          const uvs=new Float32Array(full?[0,0,1,0,1,1,0,1,.5,.5]:[0,0,1,0,1,1,0,1])
          leases++
          return {value:{positions,indices,uvs},release(){leases--}}
        },
        async loadPage(page){
          const rgba=new Uint8Array(4*4*4)
          for(let i=0;i<rgba.length;i+=4)rgba.set([64+i,90,80+Number(page.id.at(-1))*35,255],i)
          const bank=new TexturePages3D({tileSize:4,size:4,availableBytes:page.bytes,root:rgba})
          leases++
          return {value:bank.resolve(page).texture,release(){bank.dispose();leases--}}
        },
        async loadCell(cell,signal){
          const world=new WorldCells3D({worldId:cell.id,cellSize:4,cells:[cell],budgetBytes:cell.bytes,
            traversal:{height:1.8,radius:.1,maxSlopeRadians:.5},
            load:async()=>({value:generateTerrain3D({columns:4,rows:4,cellSize:1,elevation:()=>0}),release(){}})})
          const region=await world.update(cell.id,0,signal)
          leases++
          return {value:region,bytes:oversized?cell.bytes+1:cell.bytes,release(){world.dispose();leases--}}
        }})
      if(view)stream.attach(view)
      const step=(x,seconds,lookAhead=0)=>stream.update({seconds,lookAhead,maxErrorPixels:1,
        views:[{camera:camera(x),width:128,height:128}]})
      try{
        const first=await step(0,0)
        assert(first.selection[0].level===(budget===256?'full0':'coarse0'),'Budget LOD')
        const start=render(camera(0))
        const second=await step(8,1,1)
        assert(second.cells.has('cell1')&&second.cells.size===1&&stream.stats.prefetched===3,'Predicted resources')
        const reference=render(camera(8))
        const delayed=step(32,2).then(()=>false,e=>e.name==='AbortError')
        await entered
        assert(stream.current().cells.has('cell1'),'Pending cut displaced cell')
        const before=render(camera(8))
        assert(before.every((v,i)=>v===reference[i]),'Changed previous frame')
        const cut=step(16,3)
        late()
        await cut
        assert(await delayed&&aborted,'Stale cut committed')
        render(camera(16))
        oversized=true
        let rejected=false
        try{await step(24,4)}catch(error){rejected=/oversized/.test(error.message)}
        assert(rejected&&stream.current().cells.has('cell2'),'Oversize rollback')
        oversized=false
        await step(0,5)
        const end=render(camera(0))
        assert(end.every((v,i)=>v===start[i]),'Return image mismatch')
        const stats=stream.stats
        assert(!stats.loading&&!stats.queued&&stats.peakReservedBytes<=budget*MiB,'Reservation ceiling')
        report.push({budget,peakReserved:stats.peakReservedBytes,returnedBytes:end.length,level:first.selection[0].level})
      }finally{stream.dispose()}
      assert(!leases,'Stale leases')
    }
  }finally{view?.dispose()}
  return report
}
