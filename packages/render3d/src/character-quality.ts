import {poseTime3D} from './character-budget.js'
import {detailIndex, type projectedDetail3D} from './detail.js'
import type {QualityLevel3D} from './quality.js'

export interface CharacterView3D {
  id:string
  /** Use physical display pixels from projectedDetail3D, including both eyes. */
  screen:ReturnType<typeof projectedDetail3D>
  /** Explicit material choice, still subject to the high-detail limit. */
  material?:QualityLevel3D
  interactive?:boolean
  castShadow?:boolean
  /** Ownership of one optional secondary motion channel. Defaults to none. */
  motion?:'live'|'baked'|'none'
}

export interface CharacterBudget3D {
  profile:QualityLevel3D
  /** Selected actor, even when farther from the camera than other actors. */
  focus?:string
  maxHigh?:number
  maxShadows?:number
  maxSecondary?:number
}

export interface CharacterDecision3D {
  id:string
  visible:boolean
  material:QualityLevel3D
  reason:'hidden'|'limit'|'explicit'|'focus'|'profile'|'distance'
  castShadow:boolean
  secondary:boolean
  /** Re-anchor from the current pose before the next fixed step. Never catch up skipped ticks. */
  resetSecondary:boolean
  /** Absolute visual sampling seconds only. */
  poseTime:number
  /** A visibility, material, shadow or secondary participation transition. */
  changed:boolean
}

const defaults={
  performance:{maxHigh:1,maxShadows:1,maxSecondary:1,range:0},
  balanced:{maxHigh:2,maxShadows:4,maxSecondary:3,range:1},
  quality:{maxHigh:4,maxShadows:9,maxSecondary:9,range:2}
}
const valid=(v:QualityLevel3D)=>Object.hasOwn(defaults,v)
const distances=[4,12], pixels={below:[540,180],margin:24}
const guard=.5
type History = Pick<CharacterDecision3D,'visible'|'material'|'castShadow'|'secondary'|'poseTime'> & {band:number}

/** One scheduler per independent view family. It never changes model leases,
 * game clocks, collision or animation ownership. Absent actors are forgotten. */
export class CharacterQuality3D {
  private history=new Map<string,History>()
  private last=-Infinity

  reset(){
    this.history.clear()
    this.last=-Infinity
  }

  plan(seconds:number,actors:readonly CharacterView3D[],budget:CharacterBudget3D):CharacterDecision3D[]{
    const {profile,focus}=budget
    if(!Number.isFinite(seconds)||!valid(profile))throw RangeError('Invalid character clock or graphics profile')
    const preset=defaults[profile]
    const {maxHigh=preset.maxHigh,maxShadows=preset.maxShadows,maxSecondary=preset.maxSecondary}=budget
    if(![maxHigh,maxShadows,maxSecondary].every(n=>Number.isSafeInteger(n)&&n>=0))
      throw RangeError('Invalid character quality limits')

    const seen=new Set<string>()
    const candidates=actors.map(actor=>{
      const {id,screen,material,motion}=actor
      if(!id||seen.has(id)||material!==undefined&&!valid(material)||
        motion!==undefined&&!['live','none','baked'].includes(motion)||
        screen!==null&&(!Number.isFinite(screen.distance)||screen.distance<0||!Number.isFinite(screen.size)||screen.size<=0))
        throw RangeError('Invalid or duplicate character view')
      seen.add(id)
      const prior=seconds>=this.last?this.history.get(id):undefined
      const band=screen?detailIndex(screen.distance,screen.size,distances,prior?.band??-1,guard,pixels):-1
      const focused=id===focus
      const automatic=focused||band===0?profile:band===1&&profile!=='performance'?'balanced':'performance'
      const level=band<0?'performance':material??automatic
      return {actor,prior,band,focused,level}
    })
    // A current holder keeps a half-metre lead over close contenders. Each
    // resource has its own holders, so a baked actor consumes no simulation slot.
    type Candidate=typeof candidates[number]
    function grant(limit:number,eligible:(c:Candidate)=>boolean,held:(p:History)=>boolean,manual=false){
      if(!limit)return new Set<string>()
      const rank=(c:Candidate)=>c.actor.screen!.distance-(c.prior&&held(c.prior)?guard:0)
      const list=candidates.filter(c=>c.band>=0&&eligible(c))
      if(list.length>limit)list.sort((a,b)=>Number(b.focused)-Number(a.focused)||
        (manual?Number(!!b.actor.material)-Number(!!a.actor.material):0)||
        Number(!!b.actor.interactive)-Number(!!a.actor.interactive)||a.band-b.band||
        rank(a)-rank(b)||(a.actor.id<b.actor.id?-1:a.actor.id>b.actor.id?1:0))
      return new Set(list.slice(0,limit).map(c=>c.actor.id))
    }
    const high=grant(maxHigh,c=>c.level==='quality',p=>p.material==='quality',true)
    const shadows=grant(maxShadows,c=>c.actor.castShadow!==false&&(c.focused||c.band<=preset.range),p=>p.castShadow)
    const live=grant(maxSecondary,c=>c.actor.motion==='live'&&(c.focused||c.band<=preset.range),p=>p.secondary)
    const next=new Map<string,History>()
    const result=candidates.map(({actor,prior,band,focused,level}):CharacterDecision3D=>{
      const {id,screen}=actor, visible=screen!==null
      const limited=level==='quality'&&!high.has(id)
      const material=limited?(profile==='performance'?'performance':'balanced'):level
      const reason=!visible?'hidden':limited?'limit':actor.material?'explicit':focused?'focus':
        material===profile?'profile':'distance'
      const castShadow=shadows.has(id), secondary=live.has(id)
      const resetSecondary=secondary&&!prior?.secondary
      const precise=focused||actor.interactive||actor.motion==='baked'||!prior?.visible||resetSecondary
      const sample=screen?poseTime3D(seconds,screen.distance,profile,precise):seconds
      const poseTime=Math.max(sample,prior?.poseTime??-Infinity)
      const changed=!prior||prior.visible!==visible||prior.material!==material||
        prior.castShadow!==castShadow||prior.secondary!==secondary
      next.set(id,{band,visible,material,castShadow,secondary,poseTime})
      return {id,visible,material,reason,castShadow,secondary,resetSecondary,poseTime,changed}
    })
    this.history=next
    this.last=seconds
    return result
  }
}
