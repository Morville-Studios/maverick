import type { Light, Panel, Settings } from './cinematic/views.js'

export type QualityLevel3D = 'performance'|'balanced'|'quality'
export type QualityMode3D = QualityLevel3D|'auto'
export interface QualityBudget3D {
  scale:number
  lights:number
  shadowSize:256|512|1024|2048
  /** Camera distance to optional shadow-casting lights, in metres. */
  shadowDistance:number
  reflectionInterval:number
  postEffects:number
}
export interface QualityOptions3D {
  mode:QualityMode3D
  minimum?:QualityLevel3D
  targetHz?:number
  /** Explicit limits always win, including during recovery. */
  overrides?:Partial<QualityBudget3D>
}
const levels:QualityLevel3D[]=['performance','balanced','quality']
const presets:QualityBudget3D[]=[
  {scale:.65,lights:2,shadowSize:256,shadowDistance:10,reflectionInterval:6,postEffects:0},
  {scale:.8,lights:4,shadowSize:512,shadowDistance:24,reflectionInterval:3,postEffects:2},
  {scale:1,lights:8,shadowSize:1024,shadowDistance:60,reflectionInterval:1,postEffects:5}
]
function limits(index:number,overrides:Partial<QualityBudget3D>={}){
  const b={...presets[index],...overrides}
  if(!Number.isFinite(b.scale)||b.scale<=0||b.scale>1||!Number.isFinite(b.shadowDistance)||b.shadowDistance<0||
    ![256,512,1024,2048].includes(b.shadowSize)||b.reflectionInterval<1||
    ![b.postEffects,b.lights,b.reflectionInterval].every(n=>Number.isSafeInteger(n)&&n>=0))
    throw RangeError('Invalid graphics budget')
  return Object.freeze(b)
}

/** Feed presentation intervals, never simulation deltas. Keep one controller per preview. */
export class PreviewQuality3D {
  private index:number
  private readonly floor:number
  private readonly budget:number
  private readonly options:QualityOptions3D
  private slow=0
  private fast=0
  private withinBudget=0
  private cooldown=0
  private reason:'manual'|'initial'|'overload'|'recovery'|'floor-miss'
  private current:Readonly<QualityBudget3D>

  constructor(options:QualityOptions3D){
    this.options={...options,overrides:{...options.overrides}}
    this.floor=levels.indexOf(options.minimum??'performance')
    this.index=options.mode==='auto'?2:levels.indexOf(options.mode)
    this.budget=1000/(options.targetHz??60)
    if(this.index<0||this.floor<0||!Number.isFinite(this.budget)||this.budget<=0)throw RangeError('Invalid graphics profile')
    this.reason=options.mode==='auto'?'initial':'manual'
    this.current=limits(this.index,this.options.overrides)
  }
  get settings(){
    return {level:levels[this.index],reason:this.reason,targetMs:this.budget,...this.current}
  }

  /** Returns true only on a tier transition. Excluded intervals reset streaks. */
  observe(ms:number,state:{hidden?:boolean;loading?:boolean;xrDisconnected?:boolean}={}):boolean{
    if(this.options.mode!=='auto')return false
    if(state.hidden||state.loading||state.xrDisconnected){
      this.slow=this.fast=this.withinBudget=0
      return false
    }
    if(!Number.isFinite(ms)||ms<=0)throw RangeError('Invalid frame interval')
    this.cooldown=Math.max(0,this.cooldown-ms)
    this.slow=ms>this.budget*1.12?this.slow+1:0
    this.fast=ms<this.budget*.90?this.fast+1:0
    this.withinBudget=ms<=this.budget?this.withinBudget+1:0
    // At an explicit quality floor an upgrade may be impossible. Stop
    // reporting a stale miss when a full recovery window meets the budget.
    if(this.reason==='floor-miss'&&this.withinBudget>=90)this.reason='recovery'
    if(this.cooldown>0)return false
    if(this.slow>=12){
      if(this.index===this.floor){this.reason='floor-miss';return false}
      this.index--
      this.reason='overload'
    }else if(this.fast>=90 && this.index<2){
      this.index++
      this.reason='recovery'
    }else return false
    this.current=limits(this.index,this.options.overrides)
    this.cooldown=2000
    this.slow=this.fast=0
    return true
  }

  /** Visible image changes and cuts can force refresh ahead of the normal cadence. */
  refreshReflection(frame:number,cut=false){
    if(!Number.isSafeInteger(frame)||frame<0)throw RangeError('Invalid frame number')
    return cut||frame%this.current.reflectionInterval===0
  }

  /** Apply only to a preview copy. Required lights and unlisted effects are never dropped. */
  panel(panel:Panel,optionalLights:readonly number[]=[],effects:readonly OptionalEffect3D[]=[]):Panel {
    const b=this.current, optional=new Set(optionalLights)
    const lights=panel.lights
    if(optionalLights.some(i=>!Number.isInteger(i)||i<0||i>=(lights?.length??0)))throw RangeError('Invalid optional lamp')
    let remaining=b.lights-((lights?.length??0)-optional.size)
    const selected:Light[]=[]
    lights?.forEach((light,i)=>{
      const required=!optional.has(i)
      if(!required&&remaining--<=0)return
      if(!light.shadows){selected.push(light);return}
      const distance=Math.hypot(...light.position.map((v,k)=>v-panel.position[k]))
      selected.push({...light,shadows:required||distance<=b.shadowDistance,
        shadowSize:Math.min(light.shadowSize??512,b.shadowSize) as Light['shadowSize']})
    })
    const settings:Settings={...panel.settings}
    let count=0
    for(const key of new Set(effects)){
      if(!['bloom','halation','grain','volume','vignette'].includes(key))throw RangeError('Invalid optional effect')
      if(settings[key]&&++count>b.postEffects)settings[key]=0
    }
    return {...panel,settings,lights:lights?selected:undefined}
  }
}
export type OptionalEffect3D='bloom'|'halation'|'grain'|'volume'|'vignette'
