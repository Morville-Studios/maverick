// Startup and camera return have different clocks. A shorter return cannot
// qualify startup, and neither may regress gameplay after preparation.
export function passesLaunchOrder(control,candidate,handoff=false){
  const metric=handoff?'transition':'cold'
  for(const row of [control,candidate]){
    if(![metric,'warm','pooled'].every(k=>Number.isFinite(row[k])&&row[k]>0))return false
  }
  const improved=handoff?candidate.transition<control.transition:candidate.cold<=control.cold*.95
  return improved&&candidate.warm<=control.warm&&candidate.pooled<=control.pooled
}
