// Coverage proxy only. A submitted layer can shade fragments that later fail
// alpha testing. Never interpret the pixel estimate as hardware timing.
export async function check(bytes){
  const T=await import('three')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {worlds}=await import('/dist/passes.js')
  const canvas=document.createElement('canvas'),view=createViewport(canvas)
  const gl=canvas.getContext('webgl2'),size=192
  view.resize(size,size)
  const flow=new T.DataTexture(new Uint8Array([255,128,15,32]),1,1)
  const coverage=new T.DataTexture(new Uint8Array([180,255,128,204]),1,1)
  flow.needsUpdate=coverage.needsUpdate=true
  const portrait={version:1,quality:'quality',materials:{card:{role:'hair',flow,coverage}}}
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const rows=[]
  try{
    await view.loadGLB('layer',Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer)
    const actors=Array.from({length:8},(_,i)=>({id:'card'+i,asset:'layer',position:[-.5,-.5,i*.01]}))
    const scene=worlds.get(view).scene
    const draw=(frame)=>{
      const stats=view.render(frame)
      const bytes=new Uint8Array(size*size*4)
      gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      assert(gl.getError()===gl.NO_ERROR,'Readback failed')
      return {stats,bytes}
    }
    const camera={kind:'orthographic',height:2,position:[0,0,2],target:[0,0,0]}
    const frame={camera,nodes:[],ambient:.5,sun:{position:[2,1,3],intensity:2}}
    draw({...frame,actors})
    const meshes=[]
    scene.traverse(o=>{
      if(!o.isMesh||o.material.name!=='card')return
      o.geometry.computeVertexNormals()
      o.geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2))
      meshes.push(o)
    })
    assert(meshes.length===8,'Expected eight transparent meshes')
    for(const background of [0x010101,0xfefefe])for(const eye of [-.032,.032]){
      const setup={...frame,background,camera:{...camera,position:[eye,0,2],target:[eye,0,0]}}
      const empty=draw(setup).bytes
      let area,ordinary
      for(const role of ['transparent','hair']){
        let prior=0
        for(const count of [1,4,8]){
          const layers=actors.slice(0,count).map(a=>role==='hair'?{...a,portrait}:a)
          // Reopening the same assets after unload can create new scene objects.
          view.render({...setup,actors:layers})
          const order=[]
          scene.traverse(o=>{
            if(!o.isMesh||o.material.name!=='card')return
            o.onBeforeRender=(_r,_s,_camera,_geometry,material)=>{
              assert(material.transparent&& !material.depthWrite,'Lost transparency')
              assert(!!material.alphaMap===(role==='hair'),'Wrong material role')
              order.push(o.matrixWorld.elements[14])
            }
          })
          const {bytes,stats}=draw({...setup,actors:layers})
          assert(stats.draws===count&&order.length===count&&order.every((z,i)=>!i||z>order[i-1]),'Unexpected draw order '+JSON.stringify(order))
          scene.traverse(o=>{if(o.isMesh)delete o.onBeforeRender})
          let changed=0
          for(let i=0;i<empty.length;i+=4)
            if(bytes[i]!==empty[i]||bytes[i+1]!==empty[i+1]||bytes[i+2]!==empty[i+2])changed++
          area??=changed
          assert(area>4000&&changed===area,'Changed footprint '+changed+' expected '+area)
          if(count===1){
            if(role==='transparent')ordinary=bytes
            else assert(bytes.some((v,i)=>ordinary[i]!==v),'Hair program inactive')
          }
          const proxy=area*stats.draws
          assert(proxy>prior,'Expected growing overdraw')
          prior=proxy
          rows.push({background,eye,role,material:'card',count,draws:stats.draws,area,coveredPixelDrawProxy:proxy})
        }
      }
    }
    return rows
  }finally{view.dispose();flow.dispose();coverage.dispose()}
}
