// The runner serializes this function into an ephemeral localhost page.
// Evaluate optional operations without installing any runtime startup hooks.
export async function serviceChecks(){
  const {RuntimeDiagnostics,SaveManager,openSaveSession,createMixerGraph,browserGamePipe}=await import('/esm/index.js')
  const {snapshotScreenImage}=await import('/dist/index.js')
  const {PreviewQuality3D}=await import('/dist/production.js')
  const rows=[],timer=new RuntimeDiagnostics()
  const check=(value,label)=>{if(!value)throw Error('Invalid '+label)}
  const waitFor=async promise=>{
    let timeout
    try{
      return await Promise.race([promise,new Promise((_,reject)=>{
        timeout=setTimeout(()=>reject(Error('Service response timeout')),10000)
      })])
    }finally{clearTimeout(timeout)}
  }
  async function probe(name,available,operation,alternative){
    // The blocked arm models host policy denial. No user permissions are modified.
    async function run(blocked){
      try{
        if(blocked)throw new DOMException('Synthetic blocked service','SecurityError')
        if(!available())throw new DOMException('No service','NotSupportedError')
        return {status:'supported',detail:await operation()}
      }catch(error){
        // WebKit on ephemeral profiles can expose OPFS but reject the file operation.
        const storageFailure=name==='Origin-private storage'&&error.name==='UnknownError'
        if(!storageFailure&&!['SecurityError','NotSupportedError','NotAllowedError','QuotaExceededError'].includes(error.name)){
          throw Error(name+' '+error.name+' '+error.message,{cause:error})
        }
        return {status:error.name,detail:await alternative()}
      }
    }
    const result=await timer.timeAsync('script',name,()=>waitFor(run(false)))
    const fallback=name+' denied'
    const blocked=await timer.timeAsync('script',fallback,()=>waitFor(run(true)))
    check(blocked.status==='SecurityError'&&blocked.detail,name+' fallback')
    const costOf=label=>{
      const cost=timer.snapshot().costs.find(entry=>entry.name===label)
      check(cost?.calls===1&&cost.failures===0,label+' timing')
      return Number(cost.totalMs.toFixed(3))
    }
    rows.push({name,...result,blocked:blocked.detail,ms:costOf(name),blockedMs:costOf(fallback)})
  }

  // One colour swatch in memory, no image output.
  const paint=surface=>{
    const ctx=surface.getContext('2d')
    check(ctx,'swatch surface')
    ctx.fillStyle='#11dd22'
    ctx.fillRect(0,0,8,8)
    return surface
  }
  const canvas=paint(Object.assign(document.createElement('canvas'),{width:8,height:8}))
  const verify=source=>{
    const output=document.createElement('canvas').getContext('2d')
    output.drawImage(source,0,0)
    const [r,g,b,a]=output.getImageData(0,0,1,1).data
    check(Math.abs(r-17)<=1&&Math.abs(g-221)<=1&&Math.abs(b-34)<=1&&a===255,'swatch')
    return 'canvas pixel'
  }
  await probe('OffscreenCanvas',()=>!!window.OffscreenCanvas,()=>{
    const surface=paint(new OffscreenCanvas(8,8))
    const bitmap=surface.transferToImageBitmap()
    try{verify(bitmap);return '8x8 transfer'}finally{bitmap.close()}
  },()=>verify(canvas))
  await probe('ImageBitmap',()=>!!window.createImageBitmap,async()=>{
    const snapshot=await snapshotScreenImage(canvas)
    try{verify(snapshot);return '8x8 snapshot'}finally{snapshot.close()}
  },()=>verify(canvas))
  await probe('WebCodecs',()=>!!window.VideoFrame,async()=>{
    const frame=new VideoFrame(canvas,{timestamp:12000})
    try{
      verify(frame)
      check(frame.timestamp===12000,'frame time')
      const vp8=!!window.VideoDecoder&&(await VideoDecoder.isConfigSupported({codec:'vp8'})).supported
      return 'VideoFrame, VP8 config '+String(vp8)
    }finally{frame.close()}
  },()=>verify(canvas))

  async function mix(useWorklet){
    const ctx=new OfflineAudioContext(1,1024,48000)
    const graph=createMixerGraph(ctx,[{id:'fx'}])
    const source=ctx.createConstantSource()
    source.offset.value=.25
    let url,node
    try{
      if(useWorklet){
        if(!ctx.audioWorklet)throw new DOMException('No worklet','NotSupportedError')
        const code='registerProcessor("probe",class extends AudioWorkletProcessor{process(src,dst){if(src[0][0])dst[0][0].set(src[0][0]);return true}})'
        url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
        await ctx.audioWorklet.addModule(url)
        node=new AudioWorkletNode(ctx,'probe')
        source.connect(node)
      }
      const output=node??source
      output.connect(graph.input('fx'))
      source.start()
      const result=await ctx.startRendering()
      check(result.getChannelData(0)[512]===.25,'mixer output')
      return useWorklet?'1024 samples with worklet':'1024 samples with mixer'
    }finally{
      source.disconnect()
      node?.disconnect()
      graph.dispose()
      if(url)URL.revokeObjectURL(url)
    }
  }
  const silent=()=>document.createElement('audio').paused?'paused media':''
  await probe('Web Audio',()=>!!window.OfflineAudioContext,()=>mix(false),silent)
  await probe('AudioWorklet',()=>!!window.OfflineAudioContext&&!!window.AudioWorkletNode,()=>mix(true),
    ()=>window.OfflineAudioContext?mix(false):silent())

  const memory=()=>{
    const data=new Map(),save=new SaveManager('temporary',1,{
      getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)})
    save.save('a',{tick:42})
    check(save.load('a').data.tick===42,'volatile fallback')
    return 'session only'
  }
  await probe('IndexedDB',()=>!!window.indexedDB,async()=>{
    const session=await openSaveSession('service-probe',1,{manual:1,validate:v=>v.tick===42})
    if(!session.ok&&session.reason==='quota')throw new DOMException('Quota','QuotaExceededError')
    check(session.ok,'session open')
    const db=session.value
    try{
      const save=await db.save('1',0,{tick:42})
      check(save.ok&&(await db.load('1')).value.envelope.data.tick===42,'revision')
      check((await db.delete('1',save.value.revision)).ok,'delete')
      return 'revision write/read/delete'
    }finally{db.close()}
  },memory)

  const payload=new TextEncoder().encode('test payload '.repeat(512))
  const exact=bytes=>check(bytes.length===payload.length&&bytes.every((v,i)=>v===payload[i]),'byte round trip')
  await probe('Origin-private storage',()=>!!navigator.storage?.getDirectory,async()=>{
    const root=await navigator.storage.getDirectory()
    const name='service-probe'
    const file=await root.getFileHandle(name,{create:true})
    try{
      if(!file.createWritable)throw new DOMException('Unavailable file writer','NotSupportedError')
      const out=await file.createWritable()
      await out.write(payload)
      await out.close()
      exact(new Uint8Array(await (await file.getFile()).arrayBuffer()))
      return payload.length+' bytes'
    }finally{await root.removeEntry(name)}
  },()=>{
    exact(payload.slice())
    return 'in-memory bytes'
  })
  const online=async()=>{
    const result=await fetch('/service12.js',{cache:'no-store'})
    check(result.ok&&(await result.text()).length,'direct delivery')
    return 'direct fetch'
  }
  await probe('Service workers',()=>!!navigator.serviceWorker,async()=>{
    const registration=await navigator.serviceWorker.register('/service12.js',{scope:'/temporary-services12/'})
    const pipe=new MessageChannel()
    try{
      const worker=registration.installing??registration.waiting??registration.active
      check(worker,'registration')
      if(worker.state!=='activated')await waitFor(new Promise(resolve=>{
        worker.onstatechange=()=>{if(worker.state==='activated')resolve()}
      }))
      const answer=new Promise(resolve=>{pipe.port1.onmessage=e=>resolve(e.data)})
      worker.postMessage('check',[pipe.port2])
      check(await waitFor(answer)==='ready','service message')
      return 'installed, activated and acknowledged'
    }finally{
      pipe.port1.close()
      await registration.unregister()
    }
  },online)
  await probe('Web Locks',()=>!!navigator.locks,async()=>{
    const id='probe'
    await navigator.locks.request(id,async()=>{
      await navigator.locks.request(id,{ifAvailable:true},lock=>check(lock===null,'exclusive lock'))
    })
    return 'exclusive, competing writer declined'
  },()=>rows.find(r=>r.name==='IndexedDB').status==='supported'?'transactional session':memory())

  const quality=new PreviewQuality3D({mode:'performance'})
  await probe('Compression Streams',()=>!!window.CompressionStream&&!!window.DecompressionStream,async()=>{
    const convert=async(data,transform)=>new Uint8Array(await new Response(
      new Blob([data]).stream().pipeThrough(transform)).arrayBuffer())
    const gzip=await convert(payload,new CompressionStream('gzip'))
    exact(await convert(gzip,new DecompressionStream('gzip')))
    check(quality.glbSource('plain','compressed')==='compressed','source selection')
    return payload.length+' to '+gzip.length+' bytes and back'
  },()=>{check(quality.glbSource('plain')==='plain','uncompressed fallback');return 'original bytes'})

  const timed=async()=>{
    const result=await timer.timeAsync('script','local fetch',online)
    return result+' with wall time'
  }
  await probe('Resource Timing',()=>!!performance.getEntriesByType,async()=>{
    await online()
    const entry=performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/service12.js')).at(-1)
    check(entry&&Number.isFinite(entry.duration),'local timing')
    return 'same-origin duration'
  },timed)
  await probe('Navigation Timing',()=>!!performance.getEntriesByType?.('navigation').length,()=>{
    const [entry]=performance.getEntriesByType('navigation')
    check(Number.isFinite(entry.domInteractive),'navigation time')
    return 'DOM interactive'
  },()=>{check(Number.isFinite(performance.now()),'local clock');return 'relative time only'})
  await probe('PerformanceObserver',()=>window.PerformanceObserver?.supportedEntryTypes?.includes('resource'),async()=>{
    let observer
    const ready=new Promise(resolve=>{
      observer=new PerformanceObserver(list=>{
        if(list.getEntries().some(e=>e.name.endsWith('/service12.js')))resolve()
      })
      observer.observe({entryTypes:['resource']})
    })
    try{
      await online()
      await waitFor(ready)
      return 'resource observed'
    }finally{observer.disconnect()}
  },timed)

  const socket=()=>window.WebSocket?'host WebSocket':'local play'
  await probe('WebTransport',()=>!!window.WebTransport,()=>{
    let invalid
    try{invalid=new WebTransport('http://127.0.0.1/')}
    catch(error){
      if(error.name!=='SyntaxError'&&error.name!=='TypeError')throw error
      return 'insecure URL rejected, no HTTP/3 server'
    }
    invalid.close()
    throw Error('Unexpected transport acceptance')
  },socket)
  await probe('WebRTC',()=>!!window.RTCPeerConnection,()=>{
    const peer=new RTCPeerConnection({iceServers:[]})
    try{
      const channel=peer.createDataChannel('probe',{ordered:true})
      try{
        browserGamePipe(channel,{ordered:true,reliable:true,rejected:()=>{}})
      }catch(error){
        check(error.message==='Unexpected game transport settings','unopened channel')
        return 'unopened ordered channel rejected'
      }finally{channel.close()}
      throw Error('Accepted unopened channel')
    }finally{peer.close()}
  },socket)
  return rows
}
