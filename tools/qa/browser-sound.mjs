// Offline measurement only. Nothing connects to a physical speaker or microphone.
import {browserSession} from './browser-session.mjs'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
async function measure(url){
  const {createMixerGraph,surroundOutput,openSoundInput,dopplerRate,acousticPath,soundVariations}=await import(url)
  function check(pass,label){if(!pass)throw Error(label)}
  const hz=48000
  function impulse(ctx,target,offset=0,level=1){
    const src=ctx.createBufferSource()
    const b=ctx.createBuffer(1,1,hz)
    b.getChannelData(0)[0]=level
    src.buffer=b
    src.connect(target)
    src.start(offset/hz)
  }
  const near=(a,b,tol=1)=>Math.abs(20*Math.log10(Math.abs(a/b)))<=tol
  for(const count of [6,8])for(const channels of [count,2]){
    const ctx=new OfflineAudioContext(channels,2048,hz)
    const router=surroundOutput(ctx,count)
    router.inputs.forEach((input,i)=>impulse(ctx,input,128*i))
    const rendered=await ctx.startRendering()
    for(let i=0;i<count;i++){
      let total=0
      for(let j=0;j<channels;j++){
        const value=rendered.getChannelData(j)[i*128]
        if(count===channels)check(Math.abs(value-Number(i===j))<.001,'channel '+i)
        total+=Math.abs(value)
      }
      check(total>0,'dropped channel')
    }
    router.dispose()
  }
  {
    const ctx=new OfflineAudioContext(1,4096,hz)
    const ir=ctx.createBuffer(1,128,hz)
    ir.getChannelData(0)[0]=.5
    let rejected=false
    try{createMixerGraph(ctx,[{id:'a',destination:'b'},{id:'b',sends:[{to:'a',gain:1}]}])}catch{rejected=true}
    check(rejected,'cycle')
    const graph=createMixerGraph(ctx,[
      {id:'game',destination:'mix',sends:[{to:'echo',gain:.25},{to:'room',gain:.5}],
        effects:[{kind:'eq',hz:2000,db:0}]},
      {id:'mix',effects:[{kind:'compressor',threshold:0},{kind:'limiter',threshold:0}]},
      {id:'echo',effects:[{kind:'delay',seconds:.02}]},
      {id:'room',effects:[{kind:'reverb',impulse:ir}]}])
    impulse(ctx,graph.input('game'),2048,.5)
    const data=(await ctx.startRendering()).getChannelData(0)
    check(near(data[2048],.125),'room '+data[2048])
    const control=new OfflineAudioContext(1,4096,hz)
    const first=control.createDynamicsCompressor(),second=control.createDynamicsCompressor()
    for(const compressor of [first,second]){
      compressor.threshold.value=0
      compressor.knee.value=0
      compressor.ratio.value=compressor===first?4:20
    }
    first.connect(second).connect(control.destination)
    impulse(control,first,2048,.5)
    const ref=(await control.startRendering()).getChannelData(0)
    const peak=ref.indexOf(Math.max(...ref))
    check(near(data[peak],ref[peak]),'dry '+data[peak])
    check(near(Math.max(...data.slice(3007,3010)),.125),'delay')
    graph.dispose()
  }
  {
    const ctx=new OfflineAudioContext(1,50*2048,hz)
    const graph=createMixerGraph(ctx,[{id:'fx'}])
    const src=ctx.createBufferSource()
    src.buffer=ctx.createBuffer(1,ctx.length,hz)
    src.buffer.getChannelData(0).fill(.75)
    src.connect(graph.input('fx'))
    src.start()
    for(let i=0;i<50;i++){
      const t=i*2048
      graph.snapshot({fx:.5},256/hz,t/hz)
      graph.duck('fx',.25,256/hz,256/hz,256/hz,(t+512)/hz)
      graph.snapshot({fx:1},256/hz,(t+1536)/hz)
    }
    const data=(await ctx.startRendering()).getChannelData(0)
    for(let i=0;i<50;i++)for(const [offset,expected] of [[256,.375],[512,.375],[768,.09375],[1024,.09375],[1280,.375],[1792,.75]])
      check(near(data[i*2048+offset],expected,.5),'gain '+i+' '+offset+' '+data[i*2048+offset])
    graph.dispose()
  }
  const rooms=Array.from({length:3},(_,i)=>({min:[i,0,0],max:[i+1,1,1],reverbBus:String(i),gain:.8}))
  for(let i=0;i<100;i++){
    const n=i%11
    const result=acousticPath([i%3+.5,.5,.5],rooms,Array(n).fill({gain:.9}))
    check(near(result.gain,.8*.9**n)&&result.reverbBus===String(i%3),'room')
  }
  for(let i=-20;i<=20;i++){
    check(Math.abs(dopplerRate(i,0)*(343+i)/343-1)<.01,'pitch')
    check(dopplerRate(Infinity,NaN,true)===1,'teleport')
  }
  const ids=['a','b','c','d']
  const make=()=>soundVariations(ids,{seed:17,rate:[.8,1.2],volume:[.3,.8]})
  const a=make(),b=make(),seq=soundVariations(ids,{seed:1,sequential:true}),bag=new Set()
  for(let i=0;i<1000;i++){
    const v=a()
    check(JSON.stringify(v)===JSON.stringify(b())&&v.rate>=.8&&v.rate<=1.2&&v.volume>=.3&&v.volume<=.8,'variation')
    check(seq().id===ids[i%4],'wrap')
    bag.add(v.id)
    if(i%4===3){check(bag.size===4,'coverage');bag.clear()}
  }
  const ctx=new AudioContext()
  const stream=ctx.createMediaStreamDestination().stream
  const input=Object.assign(new EventTarget(),{state:'connected'})
  const midi=Object.assign(new EventTarget(),{inputs:new Map([['port',input]])})
  const events=[]
  let denied=false
  try{await openSoundInput(ctx,{microphone:async()=>{throw Error('denied')}})}catch{denied=true}
  check(denied,'permission')
  const capture=await openSoundInput(ctx,{microphone:async()=>stream,midi:async()=>midi,
    receive:(time,data)=>events.push([time,data[0]])})
  check(capture.source.mediaStream===stream,'stream')
  for(let i=0;i<100;i++)input.dispatchEvent(Object.assign(new Event('midimessage'),{data:new Uint8Array([i])}))
  capture.stop()
  input.dispatchEvent(new Event('midimessage'))
  check(events.length===100&&events.every(([t,id],i)=>i===id&&(!i||events[i-1][0]<=t)),'events')
  check(stream.getTracks().every(t=>t.readyState==='ended'),'track')
  await ctx.close()
  return {channels:[6,8],transitions:50,rooms:100,events:events.length,variations:1000}
}
const source=readFileSync(process.argv[2]??'dist/browser/index.js').toString('base64')
const session=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
try{
  const expression='('+measure+')("data:text/javascript;base64,'+source+'").catch(e=>{throw Error(String(e))})'
  session.socket.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}))
  const signal=AbortSignal.timeout(30000)
  for(;;){
    const msg=JSON.parse((await once(session.socket,'message',{signal}))[0].data)
    if(msg.id!==1)continue
    if(msg.error||msg.result.exceptionDetails)throw Error(msg.error?.message??JSON.stringify(msg.result).slice(0,450))
    console.log(msg.result.result.value)
    break
  }
}finally{session.close()}
