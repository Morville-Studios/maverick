import {FixedReplay} from '../src/FixedReplay';
import {runBrowserJobs} from '../src/BrowserJobs';

export const ids=Array.from({length:1000},(_,i)=>'npc-'+i);
export const route=['near','street','distant','abstract','persisted','abstract','distant','street','near'] as const;
export const jobs=ids.map((id,i)=>({id,input:i}));
export const frequency=60;
export const ticks=600;
export function recording(){
  const replay=new FixedReplay(1/frequency,{changes:0});
  for(let i=0;i<ticks;i++)replay.record({
    held:[],pressed:[],released:[],axes:[i%2?1:-1],touches:[]
  });
  return replay;
}

/** The game advances authoritative outcomes and events even when detail is not requested. */
export function play(optional?:(tick:number,stage:typeof route[number])=>readonly string[]){
  const events:number[]=[],baked:number[]=[],positions=ids.map(()=>0),calls=ids.map(()=>0);
  const byId=new Map(ids.map((id,i)=>[id,i]));
  const state=recording().seek(ticks,(s,input,dt,i)=>{
    const tick=i+1;
    const stage=route[Math.floor(i*route.length/ticks)];
    if(!i||route[Math.floor((i-1)*route.length/ticks)]!==stage)s.changes++;
    for(let n=0;n<ids.length;n++){
      positions[n]+=input.axes[0]+(n%7);
      if((tick+n)%113===0)events.push(tick*ids.length+n);
    }
    baked.push(tick*dt);
    for(const id of optional?.(tick,stage)??ids)calls[byId.get(id)!]++;
  });
  return {state,events,baked,positions,calls,updates:calls.reduce((a,b)=>a+b,0)};
}

export async function reference(){
  const report=play();
  const order:number[]=[];
  await runBrowserJobs(jobs,message=>{order.push(message.input);return message.input;});
  return {...report,order};
}
