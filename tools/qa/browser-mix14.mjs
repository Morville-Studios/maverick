// Local Chromium only. node tools/qa/browser-mix14.mjs [dist/browser/index.js]
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {withGameBrowser} from './with-game-browser.mjs'

const bundle=readFileSync(process.argv[2]??'dist/browser/index.js')
const server=createServer((req,res)=>{
  if(req.url==='/engine.js'){
    res.writeHead(200,{'content-type':'text/javascript'})
    res.end(bundle)
  }else res.end('<!doctype html><title>Audio qualification</title>')
})

// Synthetic controls only. Render all non-silent samples offline. Never route a
// calibration signal to the user's speakers. Keep matching host listens separate.
async function checkAudio(){
  const m=await import('/engine.js')
  const rate=44100, marker=Math.round(rate/24), stats={rate,marker}
  const log=new m.GameLog('mix',m.GameLogLevels.warn)
  function check(valid,name){
    if(!valid)throw Error(name+' '+JSON.stringify(stats))
  }
  function compare(a,b){
    check(a.length===b.length,'Length mismatch')
    let first=-1,max=0,power=0,peak=0,clipped=0
    for(let i=0;i<a.length;i++){
      const error=Math.abs(a[i]-b[i])
      if(error!==0&&first===-1)first=i
      max=Math.max(error,max)
      power+=error*error
      peak=Math.max(peak,Math.abs(a[i]))
      if(Math.abs(a[i])>1)clipped++
    }
    return {first,max,rms:Math.sqrt(power/a.length),peak,clipped}
  }
  function offlineMixer(context){
    // Same constructor injection as browser-audio-life. Use real browser
    // routing with a sample-addressable destination, including the master.
    const original=window.AudioContext
    try{
      window.AudioContext=class{constructor(){return context}}
      return new m.SoundMixer(log,0)
    }finally{window.AudioContext=original}
  }
  const ctx=new OfflineAudioContext(2,rate,rate), mixer=offlineMixer(ctx)
  try{
    const input=ctx.createBuffer(2,rate,rate)
    for(const c of [0,1]){
      const samples=input.getChannelData(c)
      samples[0]=.75
      samples[rate/4]=c?-.25:.25
      samples[rate/2-1]=.25
      samples[rate/2]=.5
    }
    const options={at:marker/rate,offset:.25,endOffset:.5}
    const clips=[1,.5,1].map(volume=>mixer.schedule(input,{...options,volume}))
    clips[2].cancel()
    const pcm=await ctx.startRendering()
    stats.AU1=[0,1].map(c=>{
      const expected=new Float32Array(rate)
      expected[marker]=c?-.375:.375
      expected[marker+rate/4-1]=.375
      const output=pcm.getChannelData(c)
      const shifted=new Float32Array(rate)
      shifted.set(expected.subarray(0,-1),1)
      return {...compare(output,expected),shift:compare(output,shifted).first}
    })
    check(stats.AU1.every(r=>r.max===0&&r.shift===marker),'Trim, overlap or cancellation')
  }finally{mixer.dispose()}

  // Authored 48 kHz, decoded 44.1 kHz. Intro + 3 complete passes of the
  // exclusive loop, including the equal-power seam onto the lead-in.
  const region={version:1,sampleRate:48000,startFrame:4800,endFrame:14400,crossfadeFrames:480}
  const start=4410,end=13230,fade=441
  const looping=new OfflineAudioContext(2,end+2*(end-start),rate)
  const music=offlineMixer(looping)
  try{
    const source=looping.createBuffer(2,end+5,rate)
    const expected=[0,1].map(c=>{
      const intro=c?-.25:.25,frames=source.getChannelData(c)
      frames.fill(intro,0,start)
      frames.fill(.5,start)
      frames[0]=.75
      frames[start]=-.5
      const samples=new Float32Array(looping.length)
      for(let i=0;i<samples.length;i++){
        const frame=i<end?i:start+(i-end)%(end-start)
        const angle=(frame-end+fade)*Math.PI/(2*(fade-1))
        samples[i]=frame<end-fade?frames[frame]:.5*Math.cos(angle)+intro*Math.sin(angle)
      }
      return samples
    })
    const voice=music.schedule(source,{bus:'music',region})
    const output=await looping.startRendering()
    stats.region=expected.map((data,c)=>compare(output.getChannelData(c),data))
    check(voice&&stats.region.every(r=>r.max<1e-6),'Resampled region')
  }finally{music.dispose()}

  await checkMix(m,rate,marker,stats,compare,check)
  return stats
}

async function checkTransport(){
  const {SoundMixer,AudioTransport,GameLog,GameLogLevels}=await import('/engine.js')
  const mixer=new SoundMixer(new GameLog('preview',GameLogLevels.warn),0)
  mixer.setBusMuted('master',true)
  const ctx=mixer.outputContext,cue=new AudioTransport(mixer)
  const sleep=ms=>new Promise(ok=>setTimeout(ok,ms))
  let ended=0
  try{
    await mixer.unlock()
    const silent=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    let finish,aborted=false
    const stale=cue.play(signal=>new Promise(resolve=>{
      signal.addEventListener('abort',()=>{aborted=true},{once:true})
      finish=resolve
    }))
    await sleep(10)
    if(!finish)throw Error('Audio did not unlock')
    const onEnded=()=>ended++
    for(let i=0;i<6;i++){
      mixer.setBusMuted('music',i%2===0)
      if(!await cue.play(silent,{bus:'music',loop:true,offset:.5,onEnded}))throw Error('Rematch failed')
      if(mixer.isBusMuted('music')!==(i%2===0))throw Error('Mute lost')
    }
    finish(silent)
    if(await stale||!aborted)throw Error('Stale load')
    cue.seek(.75)
    cue.seek(.25)
    const origin=ctx.currentTime
    await sleep(45)
    const drift=Math.abs(cue.elapsed-.25-(ctx.currentTime-origin))
    if(drift>256/ctx.sampleRate)throw Error('Cue drift '+drift)
    cue.pause()
    const paused=cue.position
    await sleep(35)
    if(cue.position!==paused||!cue.resume())throw Error('Pause/resume')
    if(!await cue.play(silent,{offset:.9,endOffset:.95,onEnded}))throw Error('Playback failed')
    for(let i=0;i<100&&ended===0;i++)await sleep(20)
    await sleep(30)
    if(ended!==1||cue.state!=='stopped'||cue.position!==.95)throw Error('Natural end '+ended)
    return {ended,drift,paused,aborted,rematches:6,sampleRate:ctx.sampleRate}
  }finally{
    mixer.dispose()
    for(let i=0;i<100&&ctx.state!=='closed';i++)await sleep(10)
    if(ctx.state!=='closed')throw Error('Mixer context did not close')
  }
}

async function checkMix(m,rate,marker,stats,compare,check){
  const create=(length,numberOfChannels=1)=>new AudioBuffer({length,sampleRate:rate,numberOfChannels})
  const samples=(...values)=>Float32Array.from(values)
  const beat=m.mixMonoPCM(6,[
    {start:1,channels:[samples(.5,1,-1),samples(0,.75,-.75)]},
    {start:2,channels:[samples(.5,-.5,.5,.75,-1)]}
  ])
  stats.AU7=compare(beat,samples(0,.25,1,-1,.5,.75))
  check(stats.AU7.max===0,'Mono average, clamp or clipping')

  const ids=['dialogue','music','effects','ambience']
  const buses=ids.map(id=>({id}))
  const base={sampleRate:rate,channels:2,length:rate,buses}
  stats.renders=[]
  function channels(buffer,n){
    check(buffer.numberOfChannels===n&&buffer.sampleRate===rate&&buffer.length===rate,'Format mismatch')
    return Array.from({length:n},(_,i)=>buffer.getChannelData(i))
  }
  async function render(options,signal){
    const plan={...base,...options}, start=performance.now()
    const {master,stems,gain}=await m.renderAudioMix(plan,signal)
    const bytes=plan.channels*rate*4*(1+stems.size)
    stats.renders.push({ms:performance.now()-start,bytes,gain,heap:performance.memory?.usedJSHeapSize})
    return {master:channels(master,plan.channels),
      stems:Object.fromEntries([...stems].map(([key,value])=>[key,channels(value,plan.channels)]))}
  }
  async function hash(data){
    const bytes=await crypto.subtle.digest('SHA-256',data)
    return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
  }
  const buf=create(rate)
  buf.getChannelData(0).fill(.5)
  const bus=ids[0],clip={bus,start:marker,buffer:buf}
  const eightMs=Math.round(.008*rate)
  // Fade controls include a second clip whose attack and release exceed
  // half its length. The middle automation cut retains a precise step.
  const fades=[
    {...clip,length:2048,fadeIn:128,fadeOut:eightMs},
    {...clip,start:marker+2048,length:512,fadeIn:800,fadeOut:800},
    {...clip,start:marker+2560,length:512,fadeIn:0,fadeOut:0,
      automation:[{frame:256,db:20*Math.log10(.5),step:true}]}
  ]
  const expected=new Float32Array(rate)
  for(let i=0;i<2048;i++)expected[marker+i]=.5*Math.min(1,i/128,(2048-i)/eightMs)
  for(let i=0;i<512;i++){
    expected[marker+2048+i]=.5*Math.min(i,512-i)/256
    expected[marker+2560+i]=i<256 ? .5 : .25
  }
  const output=await render({clips:fades,channels:1})
  stats.AU2=compare(output.master[0],expected)
  check(stats.AU2.max<1e-5,'Asymmetric fade, clamp or automation')
  const monoRepeat=await render({clips:fades,channels:1})
  check(compare(output.master[0],monoRepeat.master[0]).max===0,'Mono repeat')

  const impulses=create(512,2)
  for(let c=0;c<2;c++){
    const x=impulses.getChannelData(c)
    x[12]=.25
    x[13]=c?-.5:.5
    x[499]=.75
    x[500]=.125
  }
  const trimmed=await render({clips:[{...clip,buffer:impulses,offset:13,trimEnd:12}]})
  stats.AU1Offline=trimmed.master.map((channel,c)=>{
    const exact=new Float32Array(rate)
    exact.set(impulses.getChannelData(c).subarray(13,500),marker)
    return compare(channel,exact)
  })
  check(stats.AU1Offline.every(r=>r.max===0),'Offline clip trim')

  // Four overlapping buses. A +6.02 dB boost produces 1.5 on the left, so
  // independent stem normalization would fail the reconstruction control.
  const twice=20*Math.log10(2)
  const plan={buses:buses.map((b,i)=>i===0?{...b,db:twice}:b),peak:.98,
    clips:ids.map((bus,i)=>({...clip,bus,length:1024,pan:i%2===0?-1:1}))}
  const original=JSON.stringify(plan)
  const abort=new AbortController()
  abort.abort()
  const cancelled=await render(plan,abort.signal).then(()=>false,error=>error.name==='AbortError')
  check(cancelled,'Offline cancellation')
  const interrupt=new AbortController()
  const pending=render(plan,interrupt.signal)
  interrupt.abort()
  check(await pending.then(()=>false,error=>error.name==='AbortError'),'In-flight cancellation')
  const first=await render(plan),second=await render(plan)
  const solos=await render({...plan,solo:bus})
  const muted=await render({...plan,buses:[{...plan.buses[0],muted:true},...buses.slice(1)],solo:bus})
  const left=solos.master[0][marker],right=solos.master[1][marker]
  stats.AU3={left,right,unchanged:original===JSON.stringify(plan)}
  check(Math.abs(left-.98)<1e-6&&Math.abs(right)<1e-6&&stats.AU3.unchanged,'Boost, pan or mutation')
  check(muted.master.every(arr=>arr.every(v=>v===0)),'Muted solo')
  stats.AU6=[]
  for(let c=0;c<2;c++){
    const sum=new Float32Array(rate)
    for(const id of ids){
      const stem=first.stems[id][c]
      for(let i=0;i<rate;i++)sum[i]+=stem[i]
      check(compare(stem,second.stems[id][c]).max===0,'Stem repeat '+id)
    }
    const target=new Float32Array(rate)
    target.fill(.98*(c?1:1.5)/1.5,marker,marker+1024)
    const a=first.master[c], b=second.master[c]
    const metrics={target:compare(a,target),repeat:compare(a,b),sum:compare(a,sum),hashes:[await hash(a),await hash(b)]}
    stats.AU6.push(metrics)
    check(metrics.target.max<1e-6&&metrics.repeat.max===0&&metrics.sum.max<1e-6,'Master or stem sum')
    check(!a.slice(0,marker).some(Boolean)&&!a.slice(marker+1024).some(Boolean),'Nonzero silence')
  }

  const spatial={near:1,far:5,keys:[
    {frame:0,position:[-1,0,0]},
    {frame:8192,position:[1,0,0]},
    {frame:12288,position:[-1,0,0],step:true},
    {frame:16384,position:[-5,0,0]}
  ]}
  const motion={clips:[{...clip,start:0,spatial}]}
  const [l,r]=(await render(motion)).master
  const repeat=(await render(motion)).master
  const dry=(await render({clips:[{...clip,start:0}],peak:.98})).master
  stats.AU8={start:[l[0],r[0]],moved:[l[10240],r[10240]],cut:[l[12288],r[12288]],
    far:[l[20000],r[20000]]}
  check(l[0]>r[0]&&r[10240]>l[10240]&&l[12288]>r[12288]&&Math.abs(l[20000])+Math.abs(r[20000])<1e-6,
    'Motion, cut or distance')
  check(compare(l,repeat[0]).max===0&&compare(r,repeat[1]).max===0,'Spatial repeat')
  check(dry.every(channel=>channel.every(sample=>sample===.5)),'Dry control or attenuation-only peak')

  // Measure a stationary calibration tone separately from a short final burst.
  // A count of upward crossings in the central interval excludes both edges.
  const tone=create(rate),data=tone.getChannelData(0)
  for(let i=0;i<rate;i++){
    if(i<rate*.85||i>=rate*.98)data[i]=.5*Math.sin(2*Math.PI*250*i/rate)
  }
  const effects=[
    {kind:'eq',mode:'lowshelf',hz:240,db:2},
    {kind:'eq',mode:'peaking',hz:3200,db:3,q:.85},
    {kind:'compressor',threshold:-18,ratio:3,knee:10,attack:.008,release:.13}
  ]
  const wet=(await render({clips:[{...clip,start:0,buffer:tone,effects}],channels:1})).master[0]
  const latency=wet.findIndex(v=>v!==0)-data.findIndex(v=>v!==0)
  const ref=new OfflineAudioContext(1,rate,rate)
  const speaker=new AudioBufferSourceNode(ref,{buffer:tone})
  const bass=new BiquadFilterNode(ref,{type:'lowshelf',frequency:240,gain:2})
  const presence=new BiquadFilterNode(ref,{type:'peaking',frequency:3200,Q:.85,gain:3})
  const compressor=new DynamicsCompressorNode(ref,{threshold:-18,ratio:3,knee:10,attack:.008,release:.13})
  speaker.connect(bass).connect(presence).connect(compressor).connect(ref.destination)
  speaker.start()
  const reference=(await ref.startRendering()).getChannelData(0)
  stats.AU4={latency,fx:compare(wet,data),native:compare(wet,reference),signals:[]}
  check(latency>=0&&stats.AU4.fx.max>0&&stats.AU4.native.max===0,'Voice effects')
  for(const [semitones,tempo] of [[0,1],[12,1],[0,1.25]]){
    const before=performance.now()
    const warped=m.transformVoice(tone,{semitones,tempo})
    const y=warped.getChannelData(0),n=y.length
    const middle=Math.round(n/4),end=Math.round(n*3/4)
    let turns=0,tail=0
    for(let j=middle;j<end;j++)if(y[j-1]<=0&&y[j]>0)turns++
    for(let j=Math.round(n*.98);j<n;j++)tail=Math.max(tail,Math.abs(y[j]))
    const hz=turns*rate/(end-middle),target=250*2**(semitones/12)
    stats.AU4.signals.push({semitones,tempo,hz,target,n,tail,ms:performance.now()-before})
    check(n===Math.round(rate/tempo)&&Math.abs(hz-target)<=2*rate/(end-middle)&&tail>0,
      'Frequency, duration or missing final burst')
  }
}

await withGameBrowser(server,async({open,send,evaluate,errors})=>{
  await open('/')
  const {product}=await send('Browser.getVersion')
  const hash=createHash('sha256').update(bundle).digest('hex')
  console.log('Audio fixture',JSON.stringify({product,hash}))
  const stats=await evaluate('(()=>{const checkMix='+checkMix+'; return ('+checkAudio+')()})()')
  const live=await send('Runtime.evaluate',{expression:'('+checkTransport+')()',awaitPromise:true,
    returnByValue:true,userGesture:true})
  assert.deepEqual(errors,[])
  console.log('Audio result',JSON.stringify({...stats,AU5:live.result.value}))
},{timeout:90000})
