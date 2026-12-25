import {dependencyOrder} from './DependencyOrder';

export interface RuntimeExtension<Host>{
  id:string;
  requires?:readonly string[];
  /** Register each acquired resource immediately, including during partial setup. */
  setup:(host:Host,defer:(cleanup:()=>void)=>void)=>void;
}

/** Trusted, synchronous runtime extensions only. Validate dependencies before
 * setup and unwind completed acquisitions in reverse order, even after failure. */
export function mountRuntimeExtensions<Host>(host:Host,extensions:readonly RuntimeExtension<Host>[]){
  const {order}=dependencyOrder(extensions,entry=>entry.id,entry=>entry.requires??[]);
  const cleanups:(()=>void)[]=[];
  let active=true;
  function dispose(){
    if(!active)return;
    active=false;
    const errors:unknown[]=[];
    while(cleanups.length){
      try{cleanups.pop()!();}catch(error){errors.push(error);}
    }
    if(errors.length)throw Object.assign(Error('Runtime extension cleanup failed'),{errors});
  }
  try{
    for(const entry of order){
      const result:unknown=entry.setup(host,cleanup=>{
        if(!active)throw Error('Runtime extension already disposed');
        cleanups.push(cleanup);
      });
      if(result&&typeof (result as PromiseLike<unknown>).then==='function')throw Error('Expected synchronous extension setup');
    }
  }catch(error){
    try{dispose();}catch(cleanupError){throw Object.assign(Error('Runtime extension setup and rollback failed'),{cause:error,cleanupError});}
    throw error;
  }
  return dispose;
}
