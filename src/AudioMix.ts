import {createAudioEffect, type BusEffect} from './MixerGraph';
import {checkPoint, configurePanner, setListener, type Listener3D, type SoundPoint3D} from './SpatialAudio';
export {transformVoice} from './VoiceStretch';

/** Times on the output clock are integer frames. Offset and trimEnd use input frames. */
export interface AudioMixClip {
  buffer: AudioBuffer;
  bus: string;
  start: number;
  offset?: number;
  trimEnd?: number;
  length?: number;
  db?: number;
  pan?: number;
  muted?: boolean;
  fadeIn?: number;
  fadeOut?: number;
  automation?: readonly {frame:number;db:number;step?:boolean}[];
  effects?: readonly BusEffect[];
  spatial?: {near?:number;far?:number;keys:readonly {frame:number;position:SoundPoint3D;step?:boolean}[]};
}
export interface AudioMixBus {
  id:string;
  db?:number;
  muted?:boolean;
  effects?:readonly BusEffect[];
}
export interface AudioMixPlan {
  sampleRate:number;
  length:number;
  channels:1|2;
  buses:readonly AudioMixBus[];
  clips:readonly AudioMixClip[];
  solo?:string;
  listener?:Listener3D;
  /** Attenuate only. Stems use the same gain as the master. */
  peak?:number;
}

function frame(value:number) {
  if(!Number.isSafeInteger(value)||value<0)throw RangeError('Invalid audio frame');
  return value;
}
function level(db=0) {
  if(!Number.isFinite(db)||db>96)throw RangeError('Invalid audio dB');
  return 10**(db/20);
}

/** Average each source then clip the final sum, retaining exact sample offsets. */
export function mixMonoPCM(length:number,clips:readonly {start:number;channels:readonly Float32Array[]}[],signal?:AbortSignal) {
  signal?.throwIfAborted();
  const out=new Float32Array(frame(length));
  for(const {start,channels} of clips){
    signal?.throwIfAborted();
    const count=channels.length;
    if(!count||channels.some(c=>c.length!==channels[0].length))throw RangeError('Invalid PCM channels');
    const n=Math.min(length-frame(start),channels[0].length);
    for(const channel of channels)for(let i=0;i<n;i++)out[start+i]+=channel[i]/count;
  }
  for(let i=0;i<length;i++)out[i]=Math.max(-1,Math.min(1,out[i]));
  return out;
}

// The browser may choose a different summation order for more than two inputs.
function sum(ctx:BaseAudioContext,nodes:AudioNode[],to:AudioNode) {
  while(nodes.length>2) {
    const next:AudioNode[]=[];
    for(let i=0;i<nodes.length;i+=2) {
      if(i+1===nodes.length){next.push(nodes[i]);break;}
      const pair=ctx.createGain();
      nodes[i].connect(pair);
      nodes[i+1].connect(pair);
      next.push(pair);
    }
    nodes=next;
  }
  for(const node of nodes)node.connect(to);
}
function through(ctx:BaseAudioContext,node:AudioNode,effects?:readonly BusEffect[]) {
  for(const effect of effects??[])node=node.connect(createAudioEffect(ctx,effect));
  return node;
}

function cue(ctx:OfflineAudioContext,c:AudioMixClip,limit:number) {
  const rate=ctx.sampleRate,start=frame(c.start),offset=frame(c.offset??0);
  const available=c.buffer.length-offset-frame(c.trimEnd??0);
  const n=Math.min(frame(c.length??limit),limit-start,Math.round(available*rate/c.buffer.sampleRate));
  if(n<=0||c.muted)return;
  const source=ctx.createBufferSource();
  // Fractional positions from converting offsets to seconds can leak adjacent
  // samples. Trim on the PCM grid before the browser resamples the clip.
  let anchor=start;
  if(c.buffer.sampleRate===rate)while(anchor>0&&anchor/rate*rate!==anchor)anchor--;
  const padding=start-anchor;
  if(offset||c.trimEnd||padding){
    const input=c.buffer;
    source.buffer=ctx.createBuffer(input.numberOfChannels,available+padding,input.sampleRate);
    for(let i=0;i<input.numberOfChannels;i++)
      source.buffer.getChannelData(i).set(input.getChannelData(i).subarray(offset,offset+available),padding);
  }else source.buffer=c.buffer;
  const gain=ctx.createGain(),amp=level(c.db),time=start/rate,end=(start+n)/rate;
  const attack=Math.min(frame(c.fadeIn??0),n/2),release=Math.min(frame(c.fadeOut??0),n/2);
  gain.gain.setValueAtTime(attack?0:amp,time);
  if(attack)gain.gain.linearRampToValueAtTime(amp,(start+attack)/rate);
  if(release){
    gain.gain.setValueAtTime(amp,(start+n-release)/rate);
    gain.gain.linearRampToValueAtTime(0,end);
  }
  let tail:AudioNode=through(ctx,source,c.effects).connect(gain);
  if(c.automation?.length){
    const envelope=ctx.createGain();
    envelope.gain.setValueAtTime(1,time);
    let previous=-1;
    for(const key of c.automation){
      if(frame(key.frame)<=previous)throw RangeError('Gain keys must increase');
      previous=key.frame;
      const t=(start+key.frame)/rate,g=level(key.db);
      if(key.step||!key.frame)envelope.gain.setValueAtTime(g,t);
      else envelope.gain.linearRampToValueAtTime(g,t);
    }
    tail=tail.connect(envelope);
  }
  if(c.spatial){
    const {near,far,keys}=c.spatial;
    if(c.pan!==undefined||keys[0]?.frame!==0)throw RangeError('Spatial sound requires a first position and no stereo pan');
    const p=ctx.createPanner();
    configurePanner(p,near,far);
    let previous=-1;
    for(const key of keys){
      if(frame(key.frame)<=previous)throw RangeError('Position keys must increase');
      previous=key.frame;
      checkPoint(key.position);
      const t=(start+key.frame)/rate;
      [p.positionX,p.positionY,p.positionZ].forEach((param,i)=>{
        if(key.step||!key.frame)param.setValueAtTime(key.position[i],t);
        else param.linearRampToValueAtTime(key.position[i],t);
      });
    }
    tail=tail.connect(p);
  }else if(c.pan!==undefined){
    if(!(c.pan>=-1&&c.pan<=1))throw RangeError('Invalid pan');
    const pan=ctx.createStereoPanner();
    pan.pan.value=c.pan;
    tail=tail.connect(pan);
  }
  source.start(anchor/rate);
  source.stop(end);
  return tail;
}

/** Bounce all routed stems on a shared clock and sum in declared bus order. */
export async function renderAudioMix(plan:AudioMixPlan,signal?:AbortSignal) {
  signal?.throwIfAborted();
  const {channels,length,sampleRate,buses,solo,peak=1}=plan;
  const ids=new Set(buses.map(bus=>bus.id));
  if(!frame(length)||length>0xffffffff||![1,2].includes(channels)||!ids.size||
     ids.size!==buses.length||ids.size*channels>32||buses.some(b=>!b.id.trim())||
     !Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>96000||
     !(peak>0&&peak<=1)||(solo!==undefined&&!ids.has(solo))||
     plan.clips.some(c=>!ids.has(c.bus)))throw RangeError('Invalid mix routing or format');
  const total=channels*buses.length;
  const ctx=new OfflineAudioContext(total,length,sampleRate);
  if(plan.listener)setListener(ctx.listener,plan.listener);
  const output=ctx.createChannelMerger(total);
  ctx.destination.channelInterpretation='discrete';
  output.connect(ctx.destination);
  buses.forEach((bus,index)=>{
    const input=ctx.createGain();
    input.channelCountMode='explicit';
    input.channelCount=channels;
    const nodes:AudioNode[]=[];
    if(!bus.muted&&(!solo||bus.id===solo))for(const c of plan.clips){
      if(c.bus!==bus.id)continue;
      const src=cue(ctx,c,length);
      if(src)nodes.push(src);
    }
    sum(ctx,nodes,input);
    const gain=ctx.createGain();
    gain.gain.value=level(bus.db);
    const split=ctx.createChannelSplitter(channels);
    through(ctx,input,bus.effects).connect(gain).connect(split);
    for(let i=0;i<channels;i++)split.connect(output,i,index*channels+i);
  });
  // Web Audio has no cancelRendering. Detach immediately and discard late completion.
  const raw=await new Promise<AudioBuffer>((resolve,reject)=>{
    const cancel=()=>{output.disconnect();reject(signal?.reason);};
    signal?.addEventListener('abort',cancel,{once:true});
    ctx.startRendering().then(resolve,reject).finally(()=>signal?.removeEventListener('abort',cancel));
  });
  signal?.throwIfAborted();
  const master=ctx.createBuffer(channels,length,sampleRate);
  const stems=new Map<string,AudioBuffer>();
  buses.forEach(({id},index)=>{
    const stem=ctx.createBuffer(channels,length,sampleRate);
    for(let c=0;c<channels;c++)stem.getChannelData(c).set(raw.getChannelData(index*channels+c));
    stems.set(id,stem);
  });
  function combine(gain:number) {
    let max=0;
    for(let c=0;c<channels;c++){
      const mix=master.getChannelData(c);
      mix.fill(0);
      for(const stem of stems.values()){
        const samples=stem.getChannelData(c);
        for(let i=0;i<length;i++){
          if(gain!==1)samples[i]*=gain;
          mix[i]+=samples[i];
        }
      }
      for(let i=0;i<length;i++)max=Math.max(max,Math.abs(mix[i]));
    }
    return max;
  }
  const max=combine(1);
  if(!Number.isFinite(max))throw RangeError('Non-finite PCM');
  const gain=plan.peak!==undefined&&max>peak?peak/max:1;
  if(gain!==1)combine(gain);
  return {master,stems,gain};
}
