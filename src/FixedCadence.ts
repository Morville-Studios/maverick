export type DetailRate='full'|'half'|'quarter'|'suspended';
export type ActorRelevance='near'|'street'|'distant'|'abstract'|'persisted';
export interface CadenceTarget {
  id:string;
  /** Game-owned classification. Protected targets are always near and full. */
  relevance?:ActorRelevance;
  rate?:DetailRate;
  protected?:boolean;
}
export interface CadenceUpdate {
  id:string;
  tick:number;
  seconds:number;
  elapsedSeconds:number;
  relevance?:ActorRelevance;
  rate:DetailRate;
  due:boolean;
}
const intervals={full:1,half:2,quarter:4,suspended:Infinity};
const defaults:Record<ActorRelevance,DetailRate>={
  near:'full',street:'half',distant:'quarter',abstract:'suspended',persisted:'suspended'
};

/** Gate optional detail only. Simulation, scheduled events and baked playback
 * stay on the game's authoritative clock, including suspended detail ticks. */
export class FixedCadence {
  private previous=new Map<string,number>();
  private last=0;
  constructor(readonly stepSeconds:number){
    if(!(stepSeconds>0&&Number.isFinite(stepSeconds)))throw RangeError('Invalid cadence step');
  }
  /** Start a new replay or discard detail history after a seek. */
  reset(tick=0){
    if(!Number.isSafeInteger(tick)||tick<0)throw RangeError('Invalid cadence tick');
    this.last=tick;
    this.previous.clear();
  }
  /** Supply the current roster once per completed tick. Missing identities are forgotten. */
  plan(tick:number,targets:readonly CadenceTarget[]):CadenceUpdate[]{
    if(!Number.isSafeInteger(tick)||tick!==this.last+1||!Number.isFinite(tick*this.stepSeconds))
      throw RangeError('Expected the next fixed tick');
    const next=new Map<string,number>();
    const updates=targets.map(target=>{
      const {id,protected:guard}=target;
      if(typeof id!=='string'||!id.trim()||next.has(id)||guard!==undefined&&typeof guard!=='boolean'||
        target.relevance!==undefined&&!Object.prototype.hasOwnProperty.call(defaults,target.relevance)||
        target.rate!==undefined&&!Object.prototype.hasOwnProperty.call(intervals,target.rate))
        throw RangeError('Invalid or duplicate cadence target');
      const relevance=guard?'near':target.relevance;
      const rate=guard?'full':target.rate??(relevance?defaults[relevance]:'full');
      const elapsed=tick-(this.previous.get(id)??this.last);
      const due=elapsed>=intervals[rate];
      next.set(id,due?tick:tick-elapsed);
      return {id,tick,seconds:tick*this.stepSeconds,elapsedSeconds:elapsed*this.stepSeconds,relevance,rate,due};
    });
    this.previous=next;
    this.last=tick;
    return updates;
  }
}
