import {dependencyOrder} from './DependencyOrder';

export type BusEffect=
  | {kind:'eq';hz:number;db:number;mode?:'peaking'|'lowshelf'|'highshelf';q?:number}
  | {kind:'delay';seconds:number}
  | {kind:'reverb';impulse:AudioBuffer}
  | {kind:'compressor'|'limiter';threshold:number;knee?:number;ratio?:number;attack?:number;release?:number};
export interface MixerRoute {
  id:string;
  destination?:string;
  sends?:readonly {to:string;gain:number}[];
  effects?:readonly BusEffect[];
}

function within(n:number,min:number,max:number){
  if(!(Number.isFinite(n)&&n>=min&&n<=max))throw RangeError('Invalid mixer parameter');
  return n;
}

export function createAudioEffect(ctx:BaseAudioContext,effect:BusEffect,own:<T extends AudioNode>(node:T)=>T = node=>node){
    switch(effect.kind){
      case 'eq':{
        const n=own(ctx.createBiquadFilter());
        n.type=effect.mode??'peaking';
        if(effect.q!==undefined)n.Q.value=within(effect.q,.0001,1000);
        n.frequency.value=within(effect.hz,1,ctx.sampleRate/2);
        n.gain.value=within(effect.db,-40,40);
        return n;
      }
      case 'delay':{
        const n=own(ctx.createDelay(10));
        n.delayTime.value=within(effect.seconds,0,10);
        return n;
      }
      case 'reverb':{
        const n=own(ctx.createConvolver());
        n.normalize=false;
        n.buffer=effect.impulse;
        return n;
      }
      case 'compressor':case 'limiter':{
        const n=own(ctx.createDynamicsCompressor());
        n.threshold.value=within(effect.threshold,-100,0);
        n.ratio.value=effect.kind==='limiter'?20:within(effect.ratio??4,1,20);
        n.knee.value=within(effect.knee??0,0,40);
        n.attack.value=within(effect.attack??.003,0,1);
        n.release.value=within(effect.release??.25,0,1);
        return n;
      }
      default:throw Error('Unknown mixer stage');
    }
  }

/** Post-fader sends. Snapshot and duck gains are separate from saved user levels. */
export function createMixerGraph(ctx:BaseAudioContext,routes:readonly MixerRoute[],out:AudioNode=ctx.destination){
  const {order}=dependencyOrder(routes,r=>r.id,r=>[
    ...(r.destination===undefined?[]:[r.destination]),...(r.sends??[]).map(s=>s.to)
  ]);
  const buses=new Map<string,{input:GainNode;level:GainNode;duck:GainNode}>();
  const owned:AudioNode[]=[];
  const own=<T extends AudioNode>(node:T)=>{owned.push(node);return node;};
  const get=(id:string)=>{
    const bus=buses.get(id);
    if(!bus)throw Error('Unknown or disposed mixer bus '+id);
    return bus;
  };
  function dispose(){owned.splice(0).forEach(node=>node.disconnect());buses.clear();}
  try{
    for(const route of order){
      const input=own(ctx.createGain()),level=own(ctx.createGain()),duck=own(ctx.createGain());
      let tail:AudioNode=input;
      for(const fx of route.effects??[])tail=tail.connect(createAudioEffect(ctx,fx,own));
      tail.connect(level).connect(duck).connect(route.destination===undefined?out:get(route.destination).input);
      for(const send of route.sends??[]){
        const tap=own(ctx.createGain());
        tap.gain.value=within(send.gain,0,1);
        duck.connect(tap).connect(get(send.to).input);
      }
      buses.set(route.id,{input,level,duck});
    }
  }catch(error){dispose();throw error;}
  const last=new WeakMap<AudioParam,{time:number;value:number}>();
  function ramp(param:AudioParam,target:number,at:number,duration:number){
    const previous=last.get(param);
    if(previous&&previous.time>at)param.cancelAndHoldAtTime(at);
    else param.setValueAtTime(previous?.value??1,at);
    last.set(param,{time:at+duration,value:target});
    if(duration)param.linearRampToValueAtTime(target,at+duration);
    else param.setValueAtTime(target,at);
  }
  return {
    input:(id:string)=>get(id).input,
    snapshot(levels:Readonly<Record<string,number>>,duration:number,at=ctx.currentTime){
      within(at,0,Infinity);within(duration,0,Infinity);
      const values=Object.entries(levels).map(([key,value])=>({gain:get(key).level.gain,target:within(value,0,1)}));
      values.forEach(v=>ramp(v.gain,v.target,at,duration));
    },
    duck(id:string,target:number,attack:number,hold:number,release:number,at=ctx.currentTime){
      [at,attack,hold,release].forEach(n=>within(n,0,Infinity));
      const param=get(id).duck.gain;
      ramp(param,within(target,0,1),at,attack);
      param.setValueAtTime(target,at+attack+hold);
      param.linearRampToValueAtTime(1,at+attack+hold+release);
      last.set(param,{time:at+attack+hold+release,value:1});
    },
    dispose
  };
}

/** Each input is mono. Fold adjacent left/right pairs into stereo on limited devices. */
export function surroundOutput(ctx:BaseAudioContext,count:6|8,destination:AudioNode=ctx.destination){
  const channels=destination.channelCount>=count?count:2;
  const merger=ctx.createChannelMerger(channels);
  merger.connect(destination);
  const inputs=Array.from({length:count},(_,i)=>{
    const gain=ctx.createGain();
    gain.channelCount=1;
    gain.channelCountMode='explicit';
    if(channels===2){
      gain.gain.value=2/count;
      if(i===2||i===3){gain.connect(merger,0,0);gain.connect(merger,0,1);}
      else gain.connect(merger,0,i%2);
    }else gain.connect(merger,0,i);
    return gain;
  });
  return {channels,inputs,dispose(){inputs.forEach(input=>input.disconnect());merger.disconnect();}};
}
