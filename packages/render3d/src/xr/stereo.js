// The same scene, lamps and casters serve both eyes within one XR frame.
// Only the view changes. Leave any explicitly requested refresh intact.
export function drawStereo(renderer,views,drawEye){
  const shadows=renderer.shadowMap,automatic=shadows.autoUpdate
  try{
    for(let i=0;i<views.length;i++){
      if(i&&shadows.enabled&&!shadows.needsUpdate)shadows.autoUpdate=false
      drawEye(views[i],i)
    }
  }finally{shadows.autoUpdate=automatic}
}
