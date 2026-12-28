export const route = ['D','W','Jump','A','S','Jump']
export function initialRelay(){
  return {progress:0,checkpoint:0,last:'',attempts:0,deadline:0}
}
export function advance(state,cue,tick){
  let {progress,checkpoint,attempts,deadline,last}=state
  if (tick === 0) {
    progress = checkpoint = attempts = deadline = 0
    last = ''
  }
  const complete = progress === route.length
  if (complete && cue === 'Jump' && !last) {
    progress = checkpoint = attempts = deadline = 0
  } else if (!complete && ((deadline && tick > deadline) || (cue && !last && cue !== route[progress]))) {
    progress = checkpoint
    attempts++
    deadline = 0
  } else if (!complete && cue && !last) {
    progress++
    if (progress === 3) checkpoint = progress
    deadline = tick + 600
  }
  Object.assign(state,{progress,checkpoint,attempts,deadline,last:cue})
}
