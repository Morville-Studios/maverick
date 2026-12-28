import { dependencyOrder } from './DependencyOrder';
import {BrowserJobSchedule,jobAdmissions} from './BrowserJobSchedule';
export {BrowserJobSchedule,type JobTerminal} from './BrowserJobSchedule';

export interface BrowserJob<T> {
  id:string; input:T; dependsOn?:readonly string[];
  /** With a schedule, jobs default to critical and optional jobs cost one unit. */
  priority?:'critical'|'optional';
  units?:number;
}
export interface JobMessage<T,R> { id:string; input:T; dependencies:readonly R[] }
export interface JobOptions {
  /** Dedicated workers accept JobMessage and post one result per message. */
  worker?:()=>Worker;
  count?:number;
  signal?:AbortSignal;
  schedule?:BrowserJobSchedule;
}

/** Dedicated channels for one graph at a time. Reuse only pure workers that
 * send exactly one response per task. An abort or failure discards all workers. */
export class BrowserJobPool {
  private workers:Worker[]=[];
  private active?:AbortController;
  private closed=false;
  constructor(private readonly create:()=>Worker, private readonly count=2){
    if(!Number.isSafeInteger(count)||count<1)throw RangeError('Invalid worker count');
  }
  get size(){return this.workers.length;}
  private clear(){
    this.workers.forEach(worker=>worker.terminate());
    this.workers.length=0;
  }
  dispose(){
    this.closed=true;
    this.active?.abort();
    this.clear();
  }
  async run<T,R>(tasks:readonly BrowserJob<T>[],serial:(message:JobMessage<T,R>)=>R|Promise<R>,
    signal?:AbortSignal,transfer?:(input:T)=>Transferable[],schedule?:BrowserJobSchedule){
    if(this.closed||this.active)throw Error('Worker pool unavailable');
    const active=this.active=new AbortController();
    const abort=()=>active.abort(signal?.reason);
    signal?.addEventListener('abort',abort,{once:true});
    try{
      signal?.throwIfAborted();
      return await execute(tasks,serial,active.signal,()=>{
        if(typeof Worker!=='undefined'){
          try{
            while(this.size<Math.min(this.count,tasks.length))this.workers.push(this.create());
          }catch{
            this.clear();
          }
        }
        return this.workers;
      },transfer,schedule);
    }catch(error){
      this.clear();
      throw error;
    }finally{
      signal?.removeEventListener('abort',abort);
      this.active=undefined;
    }
  }
}

/** Pure tasks only. Inputs and results must support structured cloning. */
export async function runBrowserJobs<T,R>(
  tasks:readonly BrowserJob<T>[], serial:(message:JobMessage<T,R>)=>R|Promise<R>,
  {worker,count=2,signal,schedule}:JobOptions={}
):Promise<Map<string,R>> {
  if(!Number.isSafeInteger(count)||count<1)throw RangeError('Invalid worker count');
  if(!worker)return execute(tasks,serial,signal,()=>[],undefined,schedule);
  const pool=new BrowserJobPool(worker,count);
  try{return await pool.run(tasks,serial,signal,undefined,schedule);}finally{pool.dispose();}
}

async function execute<T,R>(tasks:readonly BrowserJob<T>[],serial:(message:JobMessage<T,R>)=>R|Promise<R>,
  signal:AbortSignal|undefined,acquire:()=>Worker[],transfer?:(input:T)=>Transferable[],
  schedule?:BrowserJobSchedule):Promise<Map<string,R>> {
  const deps=(job:BrowserJob<T>)=>job.dependsOn??[];
  const {order,followers} = dependencyOrder(tasks,t=>t.id,deps);
  const abort = ()=>signal?.reason??new DOMException('Job cancelled','AbortError');
  if(signal?.aborted) throw abort();
  // Reject invalid dependency graphs before starting any workers.
  const pool=acquire();
  // A caller-supplied worker factory can abort before listeners are attached.
  signal?.throwIfAborted();
  let cancel:()=>void = ()=>{};
  let policy:ReturnType<typeof jobAdmissions<T>>|undefined;
  try {
    const results=new Map<string,R>();
    await new Promise<void>((resolve,reject)=>{
      let stopped=false;
      const fail=(reason:unknown)=>{ stopped=true; reject(reason); };
      cancel=()=>fail(abort());
      signal?.addEventListener('abort',cancel,{once:true});
      const pending=new Map(order.map(t=>[t.id,deps(t).length]));
      policy=schedule?jobAdmissions(schedule,order,followers,pump,fail):undefined;
      const ready:BrowserJob<T>[]=[];
      function enqueue(job:BrowserJob<T>){
        if(policy)policy.enqueue(job,ready);
        else ready.push(job);
      }
      order.forEach(job=>{if(!deps(job).length)enqueue(job);});
      const idle:(Worker|undefined)[]=pool.length ? pool.slice() : [undefined];
      let cursor=0;
      function pump() {
        if(stopped) return;
        if(policy ? !policy.pending.size : results.size===order.length) { stopped=true;resolve();return; }
        while(idle.length&&!stopped) {
          const job=cursor<ready.length?ready[cursor++]:policy?.next();
          if(!job)return;
          if(policy?.cancelled.has(job.id))continue;
          const slot=idle.pop();
          try{policy?.start(job,!!slot);}catch(error){fail(error);return;}
          const message={id:job.id,input:job.input,dependencies:deps(job).map(k=>results.get(k)!)};
          const failed=(reason:unknown)=>{
            if(stopped)return;
            fail(reason);
            policy?.finish(job.id,'failed');
          };
          const done=(value:R)=>{
            if(stopped) return;
            if(policy?.cancelled.has(job.id)){
              policy.finish(job.id,'cancelled');
              idle.push(slot);
              pump();
              return;
            }
            results.set(job.id,value);
            for(const next of followers.get(job.id)??[]) {
              const left=pending.get(next.id)!-1;
              pending.set(next.id,left);
              if(!left) enqueue(next);
            }
            policy?.finish(job.id,'completed');
            idle.push(slot);
            pump();
          };
          if(slot) {
            slot.onerror=e=>failed(e.error??Error(e.message));
            slot.onmessageerror=failed;
            slot.onmessage=e=>done(e.data);
            try {
              const list=transfer?.(message.input)??[];
              if(stopped)return;
              slot.postMessage(message,list);
            } catch(e) { failed(e); return; }
          } else {
            Promise.resolve().then(()=>{
              signal?.throwIfAborted();
              return serial(structuredClone(message));
            }).then(value=>structuredClone(value)).then(done,failed).catch(fail);
          }
        }
      }
      pump();
    });
    const complete=policy?tasks.filter(t=>!policy!.cancelled.has(t.id)):tasks;
    return new Map(complete.map(t=>[t.id,results.get(t.id)!]));
  } finally {
    signal?.removeEventListener('abort',cancel);
    pool.forEach(w=>{w.onerror=null; w.onmessageerror=null; w.onmessage=null;});
    policy?.close();
  }
}
