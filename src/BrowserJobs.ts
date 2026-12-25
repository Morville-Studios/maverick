import { dependencyOrder } from './DependencyOrder';

export interface BrowserJob<T> { id:string; input:T; dependsOn?:readonly string[] }
export interface JobMessage<T,R> { id:string; input:T; dependencies:readonly R[] }
export interface JobOptions {
  /** Dedicated workers accept JobMessage and post one result per message. */
  worker?:()=>Worker;
  count?:number;
  signal?:AbortSignal;
}

/** Pure tasks only. Inputs and results must support structured cloning. */
export async function runBrowserJobs<T,R>(
  tasks:readonly BrowserJob<T>[], serial:(message:JobMessage<T,R>)=>R|Promise<R>,
  {worker,count=2,signal}:JobOptions={}
):Promise<Map<string,R>> {
  const deps=(job:BrowserJob<T>)=>job.dependsOn??[];
  const {order,followers} = dependencyOrder(tasks,t=>t.id,deps);
  if(!Number.isSafeInteger(count)||count<1) throw RangeError('Invalid worker count');
  const abort = ()=>signal?.reason??new DOMException('Job cancelled','AbortError');
  if(signal?.aborted) throw abort();
  const pool:Worker[]=[];
  if(worker && typeof Worker!=='undefined') {
    try {
      while(pool.length<Math.min(count,tasks.length)) pool.push(worker());
    } catch {
      pool.forEach(w=>w.terminate());
      pool.length=0;
    }
  }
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
            try { slot.postMessage(message); } catch(e) { fail(e); return; }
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
    pool.forEach(w=>w.terminate());
  }
}
