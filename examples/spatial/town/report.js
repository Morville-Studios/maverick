import {timing} from './model.js'

// A Town Square report includes failed attempts and in-world preset changes.
// Use the actual headset settings even when they differ from the menu request.
export function townSession(preset){
  const total=timing(),changes=[]
  let current
  const started=performance.now()
  let readyMs,firstDrawMs
  return {
    preset,scale:preset==='direct'?1:Number(preset),input:new Set(),drawn:0,
    phase:'request',
    change(request,quality){
      if(!current){
        readyMs=performance.now()-started
        this.phase='first-frame'
      }
      current={frame:this.drawn,preset:request,...quality,shadows:quality.scale>=1,drawn:0,timing:timing()}
      changes.push(current)
    },
    sample(action,elapsed,hz){
      if(!this.drawn){
        firstDrawMs=performance.now()-started
        this.phase='drawing'
      }
      total.add(action,elapsed,hz)
      // The first interval crosses the mode boundary. Keep it in the
      // overall session, outside both steady-state timing measurements.
      if(current.drawn)current.timing.add(action,elapsed,hz)
      current.drawn++
      this.drawn++
    },
    report(){
      return {
        preset:this.preset,scale:this.scale,size:this.size,error:this.error,
        readyMs,firstDrawMs,failedPhase:this.error?this.phase:undefined,
        failedPreset:this.error?(this.failedPreset??current?.preset??this.preset):undefined,
        shadows:this.scale>=1,input:[...this.input],drawn:this.drawn,frames:total.report(),
        changes:changes.map(({timing,...settings})=>({...settings,frames:timing.report()}))
      }
    }
  }
}
