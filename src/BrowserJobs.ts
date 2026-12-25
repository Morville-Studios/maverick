import { dependencyOrder } from './DependencyOrder';

export interface BrowserJob<T> { id:string; input:T; dependsOn?:readonly string[] }
export interface JobMessage<T,R> { id:string; input:T; dependencies:readonly R[] }
export interface JobOptions {
  /** Dedicated workers accept JobMessage and post one result per message. */
  worker?:()=>Worker;
  count?:number;
  signal?:AbortSignal;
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
    signal?:AbortSignal,transfer?:(input:T)=>Transferable[]){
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
      },transfer);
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
  {worker,count=2,signal}:JobOptions={}
):Promise<Map<string,R>> {
  if(!Number.isSafeInteger(count)||count<1)throw RangeError('Invalid worker count');
  if(!worker)return execute(tasks,serial,signal,()=>[]);
  const pool=new BrowserJobPool(worker,count);
  try{return await pool.run(tasks,serial,signal);}finally{pool.dispose();}
}

async function execute<T,R>(tasks:readonly BrowserJob<T>[],serial:(message:JobMessage<T,R>)=>R|Promise<R>,
  signal:AbortSignal|undefined,acquire:()=>Worker[],transfer?:(input:T)=>Transferable[]):Promise<Map<string,R>> {
  const deps=(job:BrowserJob<T>)=>job.dependsOn??[];
  const {order,followers} = dependencyOrder(tasks,t=>t.id,deps);
  const abort = ()=>signal?.reason??new DOMException('Job cancelled','AbortError');
  if(signal?.aborted) throw abort();
  // Reject invalid dependency graphs before starting any workers.
  const pool=acquire();
  let cancel:()=>void = ()=>{};
  try {
    const results=new Map<string,R>();
    await new Promise<void>((resolve,reject)=>{
      let stopped=false;
      const fail=(reason:unknown)=>{ stopped=true; reject(reason); };
      cancel=()=>fail(abort());
      signal?.addEventListener('abort',cancel,{once:true});
      const pending=new Map(order.map(t=>[t.id,deps(t).length]));
      const ready=order.filter(t=>!deps(t).length);
      const idle:(Worker|undefined)[]=pool.length ? pool.slice() : [undefined];
      let cursor=0;
      function pump() {
        if(stopped) return;
        if(results.size===order.length) { resolve(); return; }
        while(idle.length && cursor<ready.length) {
          const slot=idle.pop(), job=ready[cursor++];
          const message={id:job.id,input:job.input,dependencies:deps(job).map(k=>results.get(k)!)};
          const done=(value:R)=>{
            if(stopped) return;
            results.set(job.id,value);
            for(const next of followers.get(job.id)??[]) {
              const left=pending.get(next.id)!-1;
              pending.set(next.id,left);
              if(!left) ready.push(next);
            }
            idle.push(slot);
            pump();
          };
          if(slot) {
            slot.onerror=e=>fail(e.error??Error(e.message));
            slot.onmessageerror=fail;
            slot.onmessage=e=>done(e.data);
            try { slot.postMessage(message,transfer?.(message.input)??[]); } catch(e) { fail(e); return; }
          } else {
            Promise.resolve().then(()=>serial(structuredClone(message))).then(value=>structuredClone(value)).then(done,fail);
          }
        }
      }
      pump();
    });
    return new Map(tasks.map(t=>[t.id,results.get(t.id)!]));
  } finally {
    signal?.removeEventListener('abort',cancel);
    pool.forEach(w=>{w.onerror=null; w.onmessageerror=null; w.onmessage=null;});
  }
}
