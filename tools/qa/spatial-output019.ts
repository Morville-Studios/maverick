import {GameLog,GameLogLevels,SoundMixer} from '@morvillestudios/maverick'

// Analyse the existing Circus jump effect entirely in memory. The second
// output keeps the control path running while the first is disconnected.
export async function check(effect:string){
  const mixer=new SoundMixer(new GameLog('spatial-output',GameLogLevels.warn),0)
  try{
    const ctx=mixer.outputContext
    if(!ctx)throw Error('Web Audio unavailable')
    await mixer.unlock()
    if(ctx.state!=='running')throw Error('Audio context did not start')
    mixer.addSource('jump',effect,{cacheBust:false})
    await mixer.preload('jump')
    const sink=ctx.createGain()
    sink.gain.value=0
    sink.connect(ctx.destination)
    function meter(){
      const split=sink.context.createChannelSplitter(2)
      const channels=[0,1].map(i=>{
        const analyser=sink.context.createAnalyser()
        analyser.fftSize=8192
        split.connect(analyser,i)
        analyser.connect(sink)
        return analyser
      })
      const samples=new Float32Array(8192)
      return {split,peak:()=>channels.map(a=>{
        a.getFloatTimeDomainData(samples)
        let max=0
        for(const x of samples)max=Math.max(max,Math.abs(x))
        return max
      })}
    }
    const capture=meter(),control=meter()
    const off=mixer.connectOutput(capture.split)
    const unwatch=mixer.connectOutput(control.split)
    if(off!==mixer.connectOutput(capture.split))throw Error('Duplicate connection')
    // Keep the analyser graph advancing through silence after disconnection.
    const silent=ctx.createGain()
    silent.gain.value=0
    control.split.connect(silent,0)
    silent.connect(capture.split)
    if(!mixer.setListener3D({position:[0,0,0]}))throw Error('Listener unavailable')
    const voice=mixer.playSpatial3D('jump',[-1,0,0],{loop:true,panning:'equalpower',near:1,far:9})
    if(!voice)throw Error('No voice')
    const settle=()=>new Promise(resolve=>setTimeout(resolve,Math.ceil(8192000/ctx.sampleRate)+220))
    const require=(condition:boolean,label:string)=>{if(!condition)throw Error(label)}
    const near=(a:number,b:number)=>Math.abs(a-b)<.02
    await settle()
    const left=capture.peak()
    require(left[0]>.005&&left[1]<left[0]*.01,'Left ordering '+left)
    voice.move([0,0,-1])
    await settle()
    const center=capture.peak()
    require(near(center[0]/left[0],Math.SQRT1_2)&&near(center[1]/center[0],1),'Center balance '+center)
    voice.move([1,0,0])
    await settle()
    const right=capture.peak()
    require(right[0]<right[1]*.01&&near(right[1]/left[0],1),'Right ordering '+right)
    voice.move([5,0,0])
    await settle()
    const attenuation=capture.peak()[1]/right[1]
    require(near(attenuation,.5),'Distance gain '+attenuation)
    mixer.setListener3D({position:[4,0,0],forward:[0,0,1]})
    await settle()
    const turned=capture.peak()
    require(near(turned[0]/left[0],1)&&turned[1]<turned[0]*.01,'Listener pose '+turned)
    mixer.setBusVolume('master',.5)
    await settle()
    const master=capture.peak()[0]/turned[0]
    require(near(master,.5),'Master gain '+master)
    off();off()
    await settle()
    require(capture.peak().every(v=>v<1e-6)&&near(control.peak()[0]/turned[0],.5)&&voice.active,
      'Disconnect affected control or retained signal')
    const again=mixer.connectOutput(capture.split)
    off()
    await settle()
    require(near(capture.peak()[0]/control.peak()[0],1),'Stale disconnect or doubled gain')
    voice.stop()
    again();again();unwatch()
    silent.disconnect();sink.disconnect()
    return {browser:navigator.userAgent,rate:ctx.sampleRate,left,center,right,turned,attenuation,master}
  }finally{mixer.dispose()}
}
