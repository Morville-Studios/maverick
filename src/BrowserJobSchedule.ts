import type {BrowserJob} from './BrowserJobs';
import type {RuntimeTrace,TraceSpan} from './RuntimeTrace';

export type JobTerminal='completed'|'cancelled'|'failed';
interface DispatchControl {
  wake():void;
  cancel(id:string):boolean;
}
const controls=new WeakMap<BrowserJobSchedule,DispatchControl>();

/** A cooperative allowance for one active graph. Units bound optional work
 * admitted per tick. They cannot interrupt a callback or guarantee a deadline. */
export class BrowserJobSchedule {
  private last=-1;
  private units=0;
  constructor(readonly options:{
    terminal?:(id:string,status:JobTerminal)=>void;
    trace?:RuntimeTrace;
    now?:()=>number;
  }={}){}

  get tick(){return Math.max(0,this.last);}
  get remaining(){return this.units;}
  advance(tick:number,optionalUnits:number){
    if(!Number.isSafeInteger(tick)||tick<=this.last||!Number.isSafeInteger(optionalUnits)||optionalUnits<0)
      throw RangeError('Expected a later tick and nonnegative integer work allowance');
    this.last=tick;
    this.units=optionalUnits;
    controls.get(this)?.wake();
  }
  /** Cancel this job and its dependants. Running jobs settle before releasing their inputs. */
  cancel(id:string){return controls.get(this)?.cancel(id)??false;}

  /** @internal */
  reserve(cost:number){
    if(cost>this.units)return false;
    this.units-=cost;
    return true;
  }
}

/** Attached only for the lifetime of a scheduled graph. */
export function jobAdmissions<T>(schedule:BrowserJobSchedule,order:BrowserJob<T>[],
  followers:Map<string,BrowserJob<T>[]>,wake:()=>void,fail:(reason:unknown)=>void){
  if(controls.has(schedule))throw Error('Job schedule already active');
  const pending=new Map(order.map(job=>[job.id,job]));
  for(const {priority='critical',units=1} of order)
    if(!['critical','optional'].includes(priority)||!Number.isSafeInteger(units)||units<=0)
      throw RangeError('Invalid priority or work units');
  const running=new Map<string,TraceSpan|undefined>(),cancelled=new Set<string>();
  const optional:BrowserJob<T>[]=[];
  let index=0;
  const {terminal,trace,now=()=>performance.now()}=schedule.options;
  function finish(id:string,status:JobTerminal){
    if(!pending.delete(id))return;
    const span=running.get(id);
    running.delete(id);
    try{
      try{if(span)trace!.span({...span,end:now()});}
      finally{terminal?.(id,status);}
    }catch(error){fail(error);}
  }
  function cancel(id:string){
    if(!pending.has(id)||cancelled.has(id))return false;
    const queue=[id];
    const retire:string[]=[];
    for(let i=0;i<queue.length;i++){
      const key=queue[i];
      if(cancelled.has(key))continue;
      cancelled.add(key);
      if(!running.has(key))retire.push(key);
      for(const next of followers.get(key)??[])queue.push(next.id);
    }
    for(const key of retire)finish(key,'cancelled');
    wake();
    return true;
  }
  controls.set(schedule,{wake,cancel});
  return {
    pending,cancelled,finish,
    enqueue(job:BrowserJob<T>,critical:BrowserJob<T>[]){
      if(pending.has(job.id))(job.priority==='optional'?optional:critical).push(job);
    },
    next(){
      while(index<optional.length&&cancelled.has(optional[index].id))index++;
      const job=optional[index];
      if(!job||!schedule.reserve(job.units??1))return;
      index++;
      return job;
    },
    start(job:BrowserJob<T>,worker:boolean){
      running.set(job.id,trace?{id:job.id,owner:'browser-job',tick:schedule.tick,
        lane:worker?'worker':'script',start:now(),end:0}:undefined);
    },
    close(){
      controls.delete(schedule);
      pending.forEach((_,id)=>finish(id,'cancelled'));
    }
  };
}
