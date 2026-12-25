export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {surfaces}=await import('/dist/passes.js')
  const views=[false,true].map(batchActorSkins=>{
    const canvas=document.createElement('canvas')
    const view=createViewport(canvas,{studio:true,batchActorSkins})
    view.resize(640,360,1)
    return {view,gl:canvas.getContext('webgl2')}
  })
  try{
    const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
    for(const {view} of views)await view.loadGLB('rowan',bytes.slice(0))
    const camera={kind:'perspective',position:[0,1,6],target:[0,1,0],fov:.78}
    const frame={nodes:[],background:0x374369,camera,actors:[]}
    const renderer=surfaces.get(views[1].view)
    const original=renderer.render
    let comparisons=0
    for(const n of [1,2,6,12,2,0]){
      for(let i=0;i<5;i++){
        camera.position[0]=Math.sin(i*.5)
        frame.actors=Array.from({length:n},(_,k)=>({id:String(k),asset:'rowan',
          position:[(k%4-1.5)*.47,0,-Math.floor(k/4)*.7],motion:{clip:'walk',seconds:(i+k)/24}}))
        if(n===6&&i===0){
          renderer.render=function(scene,...args){
            if(scene.children.some(o=>o.isGroup&&o.children.some(m=>m.geometry?.isInstancedBufferGeometry)))throw Error('injected')
            return original.call(this,scene,...args)
          }
          try{views[1].view.render(frame);throw Error('Missing failure')}
          catch(e){if(e.message!=='injected')throw e}
          finally{renderer.render=original}
          if(!renderer.autoClearDepth||!renderer.autoClearColor||!renderer.info.autoReset)throw Error('State leak')
        }
        const [a,b]=views.map(({view,gl})=>{
          const stats=view.render(frame)
          const data=new Uint8Array(640*360*4)
          gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,data)
          if(gl.getError())throw Error('Failed read')
          return {stats,data}
        })
        if(a.stats.triangles!==b.stats.triangles||(n>1&&a.stats.draws<=b.stats.draws))
          throw Error('Batch accounting '+JSON.stringify([a.stats,b.stats]))
        const diff=a.data.findIndex((v,k)=>v!==b.data[k])
        if(diff>=0)throw Error('Image mismatch '+[n,i,diff,a.data[diff],b.data[diff]])
        comparisons++
      }
    }
    return {comparisons}
  }finally{for(const {view} of views)view.dispose()}
}
