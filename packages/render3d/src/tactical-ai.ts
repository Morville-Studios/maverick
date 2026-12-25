import {canSeeCharacter3D,obstructed3D,type CharacterObstacle3D} from './character.js'
import type {Position} from './navigation-search.js'

/** One claim per actor. A stale release handle cannot evict a newer occupant. */
export class InteractionSlots3D {
  private limits=new Map<string,number>()
  private occupants=new Map<string,Set<string>>()
  private claims=new Map<string,()=>void>()
  constructor(slots:readonly {id:string;capacity?:number}[]){
    for(const {id,capacity=1} of slots){
      if(!id||this.limits.has(id)||!Number.isSafeInteger(capacity)||capacity<1)throw Error('Invalid interaction slot')
      this.limits.set(id,capacity)
      this.occupants.set(id,new Set())
    }
  }
  available(id:string){return (this.limits.get(id)??0)-(this.occupants.get(id)?.size??0)}
  reserve(id:string,actor:string,eligible?:(actor:string,id:string)=>boolean){
    if(!actor||eligible&&!eligible(actor,id)||!this.available(id)||this.claims.has(actor))return
    const release=()=>{
      if(this.claims.get(actor)!==release)return
      this.occupants.get(id)!.delete(actor)
      this.claims.delete(actor)
    }
    this.occupants.get(id)!.add(actor)
    this.claims.set(actor,release)
    return release
  }
  release(actor:string){this.claims.get(actor)?.()}
  clear(){for(const release of this.claims.values())release()}
  get size(){return this.claims.size}
}

export interface TacticalPoint3D extends Position {id:string;concealment:number;blocked?:boolean}

/** Return the highest weighted legal attack position with deterministic tie-breaking. */
export function tacticalPosition3D(points:readonly TacticalPoint3D[],target:Position,options:{
  range:readonly [number,number]; preferred:number; coverWeight:number; concealmentWeight:number
  obstacles:readonly CharacterObstacle3D[]
}){
  const {range:[min,max],preferred,coverWeight,concealmentWeight,obstacles}=options
  if(![min,max,preferred,coverWeight,concealmentWeight].every(Number.isFinite)||min<0||max<min)throw Error('Invalid tactical range')
  let best:{point:TacticalPoint3D;score:number;covered:boolean}|undefined
  for(const point of points){
    const distance=Math.hypot(point.x-target.x,point.y-target.y,point.z-target.z)
    if(point.blocked||distance<min||distance>max)continue
    if(!point.id||!Number.isFinite(point.concealment))throw Error('Invalid tactical point')
    const covered=obstructed3D(target,point,obstacles)
    const score=(covered?coverWeight:0)+point.concealment*concealmentWeight-Math.abs(distance-preferred)
    if(!best||score>best.score||score===best.score&&point.id<best.point.id)best={point,score,covered}
  }
  return best
}

export interface Stimulus3D extends Position {
  id:string; team:string; kind:'sight'|'sound'|'damage'
  radius?:number
}

export class SenseMemory3D {
  private memory=new Map<string,Stimulus3D&{expires:number}>()
  private time=0
  constructor(private readonly options:{ticks:number;sight:number;fieldOfView:number;friendly?:boolean;occludedSound?:number}){
    if(!Number.isSafeInteger(options.ticks)||options.ticks<=0||
      !((options.occludedSound??0)>=0&&(options.occludedSound??0)<=1))throw RangeError('Invalid memory settings')
  }
  step(tick:number,eye:Position&{heading:number;team:string},input:readonly Stimulus3D[],obstacles:readonly CharacterObstacle3D[]=[]){
    if(!Number.isSafeInteger(tick)||tick<this.time)throw Error('Invalid sense tick')
    this.time=tick
    const {ticks,sight,fieldOfView,friendly,occludedSound=0}=this.options
    this.memory.forEach((value,key)=>{if(value.expires<=tick)this.memory.delete(key)})
    for(const s of input){
      if(!friendly&&s.team===eye.team)continue
      if(s.kind==='sight'&&!canSeeCharacter3D(eye,s,sight,fieldOfView,obstacles))continue
      if(s.kind==='sound'){
        const distance=Math.hypot(s.x-eye.x,s.y-eye.y,s.z-eye.z)
        const radius=s.radius??0
        if(distance>radius||distance>radius*occludedSound&&obstructed3D(eye,s,obstacles))continue
      }
      this.memory.set(s.id,{...s,expires:tick+ticks})
    }
    return Array.from(this.memory.values(),item=>({...item}))
  }
}
