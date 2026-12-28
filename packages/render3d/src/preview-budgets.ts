import {compareDevice,deviceGrades,deviceResources,gradeDevice,type DeviceScore,type DeviceRequirements,type DeviceResource} from './device-score.js'
import {PreviewQuality3D,type QualityLevel3D} from './quality.js'
import {inspectFrame,type FrameObservation} from './frame-budget.js'

export interface PreviewWork {
  workers:number
  /** Milliseconds of optional background work per simulation step. */
  optionalMs:number
  /** True only for an accelerator already qualified for this workload. */
  accelerated:boolean
  shadows:number
  viewDistance:number
  draws:number
  assetTier:string
  residentBytes:number
}

export interface PreviewPlan {
  levels:Record<QualityLevel3D,PreviewWork>
  maxWorkers:number
  acceleratorAvailable:boolean
  manual?:QualityLevel3D
}

const levels:QualityLevel3D[]=['performance','balanced','quality']

/** Advice for optional preview work. Never feed the output into the game clock. */
export function previewBudgets(score:DeviceScore,requirements:DeviceRequirements,plan:PreviewPlan){
  const comparison=compareDevice(score,requirements)
  const measured=gradeDevice(score.profile,score.samples)
  const {manual,maxWorkers,acceleratorAvailable}=plan
  if(!Number.isSafeInteger(maxWorkers)||maxWorkers<0||typeof acceleratorAvailable!=='boolean'||
    (manual!==undefined&&!levels.includes(manual)))throw RangeError('Invalid preview limits')
  const budgets=levels.map(level=>{
    const b=plan.levels[level]
    if(!b||![b.workers,b.shadows,b.draws,b.residentBytes].every(n=>Number.isSafeInteger(n)&&n>=0)||
      ![b.optionalMs,b.viewDistance].every(n=>Number.isFinite(n)&&n>=0)||
      typeof b.accelerated!=='boolean'||typeof b.assetTier!=='string'||!b.assetTier.trim())
      throw RangeError('Invalid preview budget '+level)
    return {...b}
  })
  const {hz}=measured.profile
  function controller(resource:DeviceResource){
    const rating=measured.ratings[resource],target=comparison.recommended?.[resource]
    const ceiling=!rating||comparison.below.includes(resource)||comparison.unverified.includes(resource)?0:
      target&&deviceGrades.indexOf(rating)>=deviceGrades.indexOf(target)?2:1
    const preview=new PreviewQuality3D({mode:manual??'auto',targetHz:hz})
    return {
      // Missing measurements break the streak. They never signal spare capacity.
      observe(ms:number|null){
        if(ms===null)preview.observe(0,{hidden:true})
        else preview.observe(Math.max(Number.EPSILON,ms))
      },
      get index(){return manual?levels.indexOf(manual):Math.max(0,ceiling+levels.indexOf(preview.settings.level)-2)}
    }
  }
  const [cpu,graphics,memory]=deviceResources.map(controller)
  function current(){
    const work=budgets[cpu.index],image=budgets[graphics.index],assets=budgets[memory.index]
    return {workers:Math.min(work.workers,maxWorkers),optionalMs:work.optionalMs,
      accelerated:work.accelerated&&acceleratorAvailable,shadows:image.shadows,viewDistance:image.viewDistance,
      draws:image.draws,assetTier:assets.assetTier,residentBytes:assets.residentBytes}
  }
  return {comparison,current,observe(frame:FrameObservation){
    if(frame.hz!==hz)throw RangeError('Mismatched display cadence')
    const info=inspectFrame(frame)
    const {residentBytes,budgetBytes}=frame
    const utilization=residentBytes!==undefined&&budgetBytes?residentBytes/budgetBytes:null
    cpu.observe(info.cpuMs)
    graphics.observe(info.gpuMs)
    // Use a >100% hard budget signal and recover below 90% occupancy.
    memory.observe(utilization===null?null:(utilization>1?1.13:utilization)*1000/hz)
    return current()
  }}
}
