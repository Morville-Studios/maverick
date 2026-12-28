import {copyJsonData} from './JsonData';
import {validateFixedInput, type FixedInputFrame} from './FixedReplay';

export type ReplayPhase = 'none'|'input'|'timers'|'tweens'|'behaviors'|'update'|'contacts';
export interface ReplayStep {
  /** Number of inputs consumed since this session began. */
  tick:number;
  scene:string|null;
  phase:ReplayPhase;
  consumed:boolean;
  status:'completed'|'blocked'|'interrupted'|'closed';
  reason?:'loading'|'modal'|'recovery'|'detached'|'paused'|'stopped'|'cancelled'|'finished'|'interrupted';
  unsupported:string[];
}
export interface ReplaySession {
  readonly closed:boolean;
  /** Last attempted tick, including partial progress when next() threw. */
  readonly last?:ReplayStep;
  next():ReplayStep;
  cancel():void;
}

/** Bound the recording before copying it. No timers or application state live here. */
export function openPlayback(frames:readonly FixedInputFrame[], signal:AbortSignal|undefined,
  scene:()=>string|null, advance:(frame:FixedInputFrame,receipt:ReplayStep)=>void, release:()=>void):ReplaySession {
  signal?.throwIfAborted();
  if(!Array.isArray(frames)||!frames.length||frames.length>36000)throw new RangeError('Expected 1 to 36000 replay frames');
  const inputs=copyJsonData(frames);
  for(const frame of inputs){
    validateFixedInput(frame);
    const held=new Set(frame.held);
    if(frame.pressed.some((a:string)=>!held.has(a))||frame.released.some((a:string)=>held.has(a)))
      throw new TypeError('Inconsistent action edges');
  }
  let index=0, busy=false, end:ReplayStep['reason'], last:ReplayStep|undefined;
  const snapshot=(step:ReplayStep)=>({...step,unsupported:[...step.unsupported]});
  const close=(reason:ReplayStep['reason'])=>{
    if(end)return;
    end=reason;
    signal?.removeEventListener('abort',cancel);
    release();
  };
  const cancel=()=>close('cancelled');
  signal?.addEventListener('abort',cancel,{once:true});
  return {
    get closed(){return !!end;},
    get last(){return last&&snapshot(last);},
    cancel,
    next(){
      if(busy)throw new Error('Nested playback step');
      const receipt:ReplayStep={tick:index,scene:scene(),phase:'none',consumed:false,status:'blocked',unsupported:[]};
      if(end)return {...receipt,status:'closed',reason:end};
      busy=true;
      try{
        try{advance(inputs[index],receipt);}
        catch(error){
          receipt.status='interrupted';
          receipt.reason='interrupted';
          throw error;
        }finally{
          if(receipt.consumed)receipt.tick=++index;
          receipt.scene=scene();
          last=snapshot(receipt);
        }
        if(receipt.status==='interrupted')close('interrupted');
        else if(index===inputs.length)close('finished');
        return receipt;
      }catch(error){close('interrupted');throw error;}
      finally{busy=false;}
    }
  };
}
