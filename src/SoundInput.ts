/** The application supplies permission requests and an explicit audio destination. No monitoring by default. */
export async function openSoundInput(ctx:AudioContext,request:{
  microphone?:()=>Promise<MediaStream>;
  midi?:()=>Promise<MIDIAccess>;
  receive?:(timestamp:number,bytes:Uint8Array)=>void;
  signal?:AbortSignal;
}){
  let stream:MediaStream|undefined,source:MediaStreamAudioSourceNode|undefined,midi:MIDIAccess|undefined;
  const inputs=new Set<MIDIInput>();
  const message=(e:MIDIMessageEvent)=>{
    if(e.data)request.receive?.(e.timeStamp,e.data.slice());
  };
  function refresh(){
    inputs.forEach(port=>port.removeEventListener('midimessage',message));
    inputs.clear();
    midi?.inputs.forEach(port=>{
      if(port.state==='connected'){
        inputs.add(port);
        port.addEventListener('midimessage',message);
      }
    });
  }
  function stop(){
    request.signal?.removeEventListener('abort',stop);
    midi?.removeEventListener('statechange',refresh);
    midi=undefined;
    refresh();
    source?.disconnect();
    stream?.getTracks().forEach(track=>track.stop());
    stream=undefined;
  }
  try{
    request.signal?.throwIfAborted();
    midi=await request.midi?.();
    request.signal?.throwIfAborted();
    stream=await request.microphone?.();
    request.signal?.throwIfAborted();
    if(stream)source=ctx.createMediaStreamSource(stream);
    midi?.addEventListener('statechange',refresh);
    refresh();
    request.signal?.addEventListener('abort',stop,{once:true});
    return {source,stop};
  }catch(error){stop();throw error;}
}

/** Draw every eligible source once per bag, returning SoundMixer.play parameters. */
export function soundVariations(ids:readonly string[],options:{
  seed:number; sequential?:boolean; rate?:readonly [number,number]; volume?:readonly [number,number];
}){
  const {rate=[1,1],volume=[1,1]}=options;
  if(!ids.length||ids.some(id=>!id)||!Number.isSafeInteger(options.seed)||![...rate,...volume].every(Number.isFinite)||
    rate[0]<=0||volume[0]<0||volume[1]>1||rate[1]<rate[0]||volume[1]<volume[0])throw RangeError('Invalid sound choices');
  let state=options.seed;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const pick=([a,b]:readonly number[])=>a+random()*(b-a);
  const bag:string[]=[];
  return ()=>{
    if(!bag.length){
      bag.push(...ids);
      if(!options.sequential)for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
    }
    return {id:bag.shift()!,rate:pick(rate),volume:pick(volume)};
  };
}
