export interface AbilityRule {
  id:string;
  cost:number;
  cooldown:number;
  duration:number;
  maxStacks:number;
}
interface Activation { id:string; ability:string; tick:number; status:'pending'|'confirmed'|'cancelled'|'rejected' }

/** Integer simulation ticks. Rejected predictions refund their cost, remove their
 * cooldown and drop their stack. Cancellation after confirmation keeps the cost. */
export class AbilityExecution {
  private rules=new Map<string,AbilityRule>();
  private records=new Map<string,Activation>();
  private active=new Map<string,Activation[]>();
  private spent=0;
  private now=0;
  constructor(private readonly initial:number,rules:readonly AbilityRule[]) {
    if(!Number.isSafeInteger(initial)||initial<0) throw RangeError('Invalid resource');
    for(const rule of rules) {
      if(!rule.id || this.rules.has(rule.id) ||
        ![rule.cost,rule.duration,rule.cooldown,rule.maxStacks].every(n=>Number.isSafeInteger(n)&&n>=0) ||
        !rule.maxStacks) throw Error('Invalid ability rule');
      this.rules.set(rule.id,{...rule});
    }
  }
  get resource(){ return this.initial-this.spent; }

  advance(tick:number) {
    if(!Number.isSafeInteger(tick)||tick<this.now) throw RangeError('Invalid tick');
    this.now=tick;
    this.active.forEach((list,key)=>{
      const rule=this.rules.get(key)!;
      this.active.set(key,list.filter(a=>a.tick+Math.max(rule.cooldown,rule.duration)>tick));
    });
  }

  state(ability:string) {
    const rule=this.rules.get(ability);
    if(!rule) throw Error('Unknown ability');
    const list=this.active.get(ability)??[];
    return {
      readyAt:list.reduce((end,a)=>a.status==='rejected'?end:Math.max(end,a.tick+rule.cooldown),this.now),
      expires:list.filter(a=>a.status!=='rejected' && a.status!=='cancelled' && a.tick+rule.duration>this.now)
        .map(a=>a.tick+rule.duration)
    };
  }

  activate(id:string,ability:string) {
    const {readyAt,expires}=this.state(ability);
    const rule=this.rules.get(ability)!;
    if(!id || this.records.has(id) || readyAt>this.now || this.resource<rule.cost || expires.length>=rule.maxStacks) return false;
    const event:Activation={id,ability,tick:this.now,status:'pending'};
    this.records.set(id,event);
    const list=this.active.get(ability)??[];
    list.push(event);
    this.active.set(ability,list);
    this.spent+=rule.cost;
    return true;
  }

  /** Only the first accepted confirmation yields an effect for the host. */
  confirm(id:string) {
    const event=this.records.get(id);
    if(event?.status!=='pending') return;
    event.status='confirmed';
    return {id,ability:event.ability,tick:event.tick};
  }
  reject(id:string) {
    const event=this.records.get(id);
    if(event?.status!=='pending') return false;
    this.spent-=this.rules.get(event.ability)!.cost;
    event.status='rejected';
    return true;
  }
  cancel(id:string) {
    const event=this.records.get(id);
    if(event?.status==='pending') return this.reject(id);
    if(event?.status!=='confirmed') return false;
    event.status='cancelled';
    return true;
  }
  /** Call only after the authority guarantees no older ID will be sent again. */
  forgetBefore(tick:number) {
    this.records.forEach((event,id)=>{
      const rule=this.rules.get(event.ability)!;
      if(event.status!=='pending' && event.tick<tick && event.tick+Math.max(rule.cooldown,rule.duration)<=this.now)
        this.records.delete(id);
    });
  }
}
