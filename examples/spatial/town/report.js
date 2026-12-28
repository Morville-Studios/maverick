import {inputReport} from './input-report.js'
import {receipt} from './receipt.js'
import {timing} from './model.js'

// A Town Square report includes failed attempts and in-world preset changes.
// Use the actual headset settings even when they differ from the menu request.
export function townSession(preset){
  const total=timing(),aggregate=receipt(),changes=[]
  const actions=new Set()
  const features={requested:['hand-tracking'],granted:null}
  const controls=inputReport()
  let interrupted=false
  let current
  const started=performance.now()
  let readyMs,firstDrawMs
  return {
    preset,scale:preset==='direct'||preset==='auto'?1:Number(preset),input:new Set(),drawn:0,
    phase:'request',
    features,
    event:controls.event,
    track:controls.track,
    cancel:controls.cancel,
    stopInput:controls.stop,
    interrupt(){interrupted=true},
    action(name){actions.add(name)},
    change(request,quality){
      if(!current){
        readyMs=performance.now()-started
        this.phase='first-frame'
      }
      current={frame:this.drawn,preset:request,...quality,shadows:quality.scale>=1,drawn:0,timing:timing(),metrics:receipt()}
      changes.push(current)
    },
    sample(action,elapsed,hz,work){
      if(this.drawn)aggregate.add(elapsed,hz,work)
      actions.add(action)
      if(!current.drawn&&work)Object.assign(current,work.settings)
      if(current.drawn)current.metrics.add(elapsed,hz,work)
      if(work?.floorMiss)current.floorMissFrames=(current.floorMissFrames??0)+1
      if(work?.updates!==undefined){
        const actors=work.updates+work.reused
        current.minActors=Math.min(current.minActors??actors,actors)
        current.maxActors=Math.max(current.maxActors??actors,actors)
        current.motionSamples=(current.motionSamples??0)+work.updates
        current.reusedSamples=(current.reusedSamples??0)+work.reused
      }
      if(work?.stereoDrawn===true){
        current.stereoFrames=(current.stereoFrames??0)+1
        current.firstStereoMs??=performance.now()-started
      }else if(work?.stereoDrawn===false)current.incompleteStereo=(current.incompleteStereo??0)+1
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
        features,xrCapabilities:this.xrCapabilities,...controls.report(),
        aggregate:aggregate.report(),interrupted,actions:[...actions],completed:!!this.completed,
        preset:this.preset,scale:this.scale,size:this.size,error:this.error,
        readyMs,firstDrawMs,failedPhase:this.error?this.phase:undefined,
        failedPreset:this.error?(this.failedPreset??current?.preset??this.preset):undefined,
        shadows:current?.shadows??this.scale>=1,input:[...this.input],drawn:this.drawn,frames:total.report(),
        changes:changes.map(({timing,metrics,...settings})=>({...settings,metrics:metrics.report(),frames:timing.report()}))
      }
    }
  }
}
