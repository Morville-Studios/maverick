// Exercise the direct viewport. A camera bank intentionally uses the full traversal.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const bytes=await (await fetch('/rowan.glb')).arrayBuffer()
  const sessions=[]
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  try{
    for(const batchActorSkins of [false,true]){
      const canvas=document.createElement('canvas')
      canvas.width=480;canvas.height=270
      const view=createViewport(canvas,{studio:true,batchActorSkins})
      sessions.push({view,gl:canvas.getContext('webgl2')})
      await view.loadGLB('actor',bytes.slice(0))
    }
    const actors=Array.from({length:10},(_,i)=>({id:'actor'+i,asset:'actor',position:[i-4.5,0,0],
      motion:{clip:'idle',seconds:0}}))
    let compared=0,maxError=0
    for(let t=0;t<31;t++){
      if(t===22)for(let i=actors.length;i<65;i++)actors.push({
        id:'actor'+i,asset:'actor',motion:{clip:'walk',seconds:0}
      })
      actors.forEach((a,i)=>{
        a.position=t>=22?[i%9-4,0,Math.floor(i/9)-3]:[i-4.5,.02*t,i%2*.4]
        a.motion.seconds=(t+i)/24
        a.motion.clip=t>=9?'walk':'idle'
        a.rotation=(t>=4&&t<=6)||t===26?[0,.3,0]:undefined
        a.scale=t===5?.9:1
      })
      if(t===12)actors[1].position=actors[0].position
      const frame={camera:{kind:'perspective',position:[.03*t,2,8],target:[0,1,0],fov:.84},
        nodes:[],actors:t===15?actors.slice(0,7):actors,ambient:1.5,sun:{position:[1,3,4],intensity:2}}
      if(t>=22){
        frame.camera.position=[t<25?0:3,6,t<28?13:-13]
        if(t===24)frame.nodes.push({id:'glass',shape:'box',position:[0,1,1],
          materialProgram:{opacity:.4,layers:[]}})
      }
      const [a,b]=sessions.map(({view,gl})=>{
        const stats=view.render(frame)
        const pixels=new Uint8Array(480*270*4)
        gl.readPixels(0,0,480,270,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        assert(!gl.getError(),'WebGL error at '+t)
        return {stats,pixels}
      })
      assert(a.stats.triangles===b.stats.triangles&&a.stats.triangles>0,'Geometry at '+t)
      if(t!==12)assert(b.stats.draws<a.stats.draws,'Missing batch at '+t)
      if(t===23||t===30)assert(b.stats.draws<154,'Expected grouped transparency at '+t)
      if(t===24||t===26)assert(b.stats.draws>=154,'Expected individual transparency at '+t)
      for(let i=0;i<a.pixels.length;i++)maxError=Math.max(maxError,Math.abs(a.pixels[i]-b.pixels[i]))
      assert(maxError<=1,'Color error '+maxError+' at '+t)
      const [ref,test]=sessions.map(({view})=>JSON.stringify([
        view.joints('actor0'),view.readPose('actor2'),view.readGeometry('actor4',0)]))
      assert(ref===test,'Rig query at '+t)
      compared++
    }
    return {compared,maxError}
  }finally{for(const {view} of sessions)view.dispose()}
}
