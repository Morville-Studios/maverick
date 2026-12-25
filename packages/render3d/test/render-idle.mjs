// Check normal browser pacing before the engine loads and after one empty draw.
// Keep this diagnostic separate from the unadjusted full-detail acceptance run.
export async function check(){
  const tick=()=>new Promise(done=>requestAnimationFrame(()=>done(performance.now())))
  async function sample(){
    const times=[]
    let start=await tick()
    for(let i=0;i<120;i++){
      const end=await tick()
      times.push(end-start)
      start=end
    }
    times.sort((a,b)=>a-b)
    return {p50:times[59],p95:times[113],p99:times[118]}
  }
  const beforeImport=await sample()
  const {createViewport}=await import('/dist/index.js')
  const view=createViewport(document.querySelector('canvas'),{studio:true,batchActorSkins:true})
  try{
    view.resize(1920,1080,1)
    view.render({nodes:[],ambient:1,camera:{kind:'perspective',position:[0,1,10],target:[0,0,0],fov:1}})
    return {visibility:document.visibilityState,beforeImport,afterEmptyDraw:await sample()}
  }finally{view.dispose()}
}
