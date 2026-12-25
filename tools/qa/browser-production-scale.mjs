// From the root after the local consumer and spatial archive install checks.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,readFileSync,existsSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {cpus} from 'node:os'

import {checkCelDiagnostics} from '../../packages/render3d/test/cel-diagnostics.js'
const diagnostic=process.argv.includes('--diagnostics')
const profileGPU=process.argv.includes('--gpu-profile')
import {gameplay} from './gameplay-017.mjs'
const simulation=process.argv.includes('--simulation')
const uncapped=process.argv.includes('--uncapped')
const expanded=simulation||process.argv.includes('--gameplay')
const flags=new Set(['--simulation','--gameplay','--uncapped','--gpu-profile','--tiers','--diagnostics','--sustained','--baseline','--walkers','--pacing-only','--include-repeated','--shared-materials','--software','--batch-skins'])
for(const arg of process.argv.slice(2))assert(flags.has(arg),'Unknown benchmark option '+arg)
const baseline=process.argv.includes('--baseline'),walkers=process.argv.includes('--walkers')
const base=baseline?resolve(process.env.MAVERICK_REFERENCE_DIR??'.artifacts/m147/baseline')+'/':'.artifacts/npm/'
const modules=baseline?base+'node_modules/':'examples/spatial/node_modules/'
const detail=process.env.MAVERICK_CROWD_FIXTURES?'crowd':'full'
const models=resolve(process.env.MAVERICK_CROWD_FIXTURES??'docs/tutorial/cinema')
const fixtures=['rowan','amara'].map(id=>({
  id,sha256:createHash('sha256').update(readFileSync(resolve(models,id+'.glb'))).digest('hex')
}))
const engine='@morvillestudios/maverick'
const json=file=>JSON.parse(readFileSync(file))
const pkg=baseline?json(base+'pack.json')[0]:json(base+'release.json').packages.find(p=>p.name===engine)
const archive=readFileSync(base+pkg.filename)
assert.equal(pkg.integrity,'sha512-'+createHash('sha512').update(archive).digest('base64'))
const installed=json(modules+'.package-lock.json').packages['node_modules/'+engine]
assert.equal(installed.integrity,pkg.integrity,'Install the local archive in examples/spatial first')
const entries=json(modules+engine+'/package.json').exports
const imports={three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/','three/src/':'/three/src/'}
if(expanded){
  imports[engine]='/'+engine+'/'+entries['.'].import.default.slice(2)
  imports[engine+'/crowd']='/'+engine+'/'+entries['./crowd'].import.slice(2)
}
for(const key of ['render3d','production','cinematic']){
  imports[engine+'/'+key]='/'+engine+'/'+entries['./'+key].import.slice(2)
}
const sustained=process.argv.includes('--sustained')
const pacing=profileGPU||sustained||walkers||process.argv.includes('--pacing-only')
const repeated=process.argv.includes('--include-repeated')
if(repeated&&!pacing)throw Error('--include-repeated requires --pacing-only')
const sharing=expanded||process.argv.includes('--shared-materials')
const entry=expanded?'('+gameplay.toString()+')('+simulation+','+uncapped+')':process.argv.includes('--tiers')?'('+tierTrial.toString()+')()':diagnostic?'('+checkCelDiagnostics.toString()+")({...(await import('@morvillestudios/maverick/render3d')),...(await import('@morvillestudios/maverick/cinematic'))},'/rowan.glb')":
  '('+trial.toString()+')('+[pacing,sharing,repeated,walkers,sustained,profileGPU,process.argv.includes('--batch-skins')].join(',')+')'
const page='<canvas></canvas><script type="importmap">'+JSON.stringify({imports})+'</script>'+
  '<script type="module">'+entry+'.then(result=>fetch("/result",{method:"POST",body:JSON.stringify(result)}),error=>fetch("/result",{method:"POST",body:JSON.stringify({error:error.stack})}))</script>'
const {promise,resolve:done,reject}=Promise.withResolvers()
const server=createServer((req,res)=>{
  const url=req.url
  if(url==='/result'&&req.method==='POST'){
    let data=''
    req.on('data',d=>data+=d)
    req.on('end',()=>{res.end();done(data)})
    return
  }
  if(url==='/'){res.setHeader('Content-Type','text/html');res.end(page);return}
  const model=['/rowan.glb','/amara.glb'].includes(url)
  const file=model?models+url:modules+url.slice(1)
  if(!model&&(!/^\/(three|@morvillestudios\/maverick\/dist)\/[\w/-]+(?:\.\w+)*\.js$/.test(url)||!existsSync(file))){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Content-Type',model?'model/gltf-binary':'text/javascript')
  res.end(readFileSync(file))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const software=process.argv.includes('--software')
const profile=mkdtempSync(resolve(process.env.MAVERICK_QA_DIR??'.artifacts','production-'))
const binary=process.env.CHROME_BIN??(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
const child=spawn(binary,['--headless',...(process.platform==='win32'?['--edge-skip-compat-layer-relaunch']:[]),'--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-port=0','--disable-background-networking','--no-first-run',
  ...(uncapped?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]),
  ...(profileGPU||process.argv.includes('--batch-skins')?['--enable-webgl-developer-extensions']:[]),
  ...(software?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]),
  '--user-data-dir='+profile,'http://127.0.0.1:'+server.address().port+'/'],{stdio:['ignore','ignore','inherit'],windowsHide:true})
child.on('error',reject)
// Edge can return success from its launcher while the profile is running.
child.on('exit',code=>{if(code)reject(Error('Browser exited '+code))})
const timer=setTimeout(()=>reject(Error('Benchmark timed out')),sustained?1800000:900000)
try{
  const result=JSON.parse(await promise)
  if(result.error)throw Error(result.error)
  const {preview,...report}=result
  if(report.trace){
    report.trace.integrity=pkg.integrity
    const location=resolve(profile,'trace.json')
    writeFileSync(location,JSON.stringify(report.trace))
    const {frames,stalls,...metrics}=report.trace
    report.trace={...metrics,frames:frames.length,stalls:stalls.length,location}
  }
  const still=resolve(profile,'pair.png')
  if(preview)writeFileSync(still,Buffer.from(preview.split(',')[1],'base64'))
  console.log(JSON.stringify({version:pkg.version,integrity:pkg.integrity,cpu:cpus()[0].model.trim(),software,detail,sharing,fixtures,still:preview?still:undefined,...report},null,2))
}finally{
  clearTimeout(timer)
  const portFile=resolve(profile,'DevToolsActivePort')
  if(existsSync(portFile)){
    const [port,endpoint]=readFileSync(portFile,'utf8').trim().split(/\r?\n/)
    const ws=new WebSocket('ws://127.0.0.1:'+port+endpoint)
    ws.onopen=()=>ws.send(JSON.stringify({id:1,method:'Browser.close'}))
    ws.onerror=()=>child.kill()
  }else child.kill()
  server.close()
}

async function trial(pacing,shareActorMaterials,repeated,walkers,sustained,profileGPU,batchActorSkins){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {FrameProfiler3D,CrowdDirector3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank,captureTake}=await import('@morvillestudios/maverick/cinematic')
  const warmup=5,samples=walkers?20:30,captureFrames=240,canvas=document.querySelector('canvas')
  const view=createViewport(canvas,{studio:true,shareActorMaterials,batchActorSkins})
  const meter=new FrameProfiler3D(view,batchActorSkins?360:120),gl=canvas.getContext('webgl2')
  const identity=gl.getExtension('WEBGL_debug_renderer_info')
  const result={batchActorSkins,browser:navigator.userAgent,renderer:identity?gl.getParameter(identity.UNMASKED_RENDERER_WEBGL):null,
    warmup,samples,capabilities:meter.capabilities,assets:[],loads:[],crowds:[],captures:[]}
  const round=v=>Math.round(v*100)/100
  const now=()=>performance.now()
  function summary(array){
    const sorted=[...array].sort((a,b)=>a-b)
    return {p50:round(sorted[Math.ceil(sorted.length*.5)-1]),p95:round(sorted[Math.ceil(sorted.length*.95)-1]),
      p99:round(sorted[Math.ceil(sorted.length*.99)-1]),max:round(sorted.at(-1)),
      over60Hz:sorted.filter(ms=>ms>1000/60).length}
  }
  const pixel=new Uint8Array(4)
  function flush(){
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(gl.getError()!==gl.NO_ERROR||view.status!=='ready')throw Error('Device error')
  }
  function frame(n,i,single=false){
    const width=Math.max(1,Math.ceil(Math.sqrt(n))),rows=Math.ceil(n/width),z=rows*2.5+1
    return {camera:walkers?{kind:'perspective',position:[0,.99,3.2],target:[0,.99,0],fov:.65}:{kind:'perspective',position:[0,z*.55,z],target:[0,1,0],fov:1},
      sun:{position:[3,6,4],intensity:2.75},ambient:2,background:0x475969,nodes:[],
      actors:Array.from({length:n},(_,k)=>({id:'person'+k,asset:!single&&k%2?'amara':'rowan',
        position:walkers?[(k%width-1.5)*.65,0,-Math.floor(k/width)*.85]:[(k%width-(width-1)/2)*2,0,(Math.floor(k/width)-(rows-1)/2)*2],
        motion:{clip:walkers?'walk':'idle',seconds:(i+k)/(walkers?60:24)}}))}
  }
  const ids=['rowan','amara']
  const meshes=new Map()
  async function load(){
    for(const id of ids){
      const start=now(),bytes=await (await fetch('/'+id+'.glb')).arrayBuffer()
      const loaded=now()
      const info=await view.loadGLB(id,bytes)
      meshes.set(id,info.meshes.findIndex(m=>m.skinned))
      result.assets.push({id,bytes:bytes.byteLength,fetchMs:round(loaded-start),decodeMs:round(now()-loaded),joints:info.joints.length})
    }
    const start=now()
    view.render(frame(2,0));flush()
    result.loads.push({firstDrawMs:round(now()-start),...meter.memory()})
  }
  function unload(){
    for(const id of ids)view.unloadGLB(id)
    const stats=view.render(frame(0,0))
    flush()
    const memory=meter.memory()
    if(memory.geometryBytes||memory.textureBytesRGBA8||stats.textures||stats.geometries)
      throw Error('Residual scene resources '+JSON.stringify({stats,memory}))
  }
  view.resize(walkers?480:1920,walkers?600:1080,1)
  try{
    const cancelled=new AbortController()
    const data=await (await fetch('/amara.glb')).arrayBuffer()
    const pending=view.loadGLB('amara',data,cancelled.signal)
    cancelled.abort()
    await pending.then(()=>{throw Error('Cancelled model resolved')},err=>{if(err.name!=='AbortError')throw err})
    await load()
    if(batchActorSkins&&pacing){
      const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(now())))
      let last=await tick()
      result.idle=[]
      for(let i=0;i<60;i++){
        const end=await tick()
        result.idle.push(end-last)
        last=end
      }
      result.width=canvas.width
      result.height=canvas.height
    }
    // Dedicated asynchronous trial. A synchronous loop fills the four pending
    // timer slots during warm-up. Never count those samples as measured frames.
    if(profileGPU){
      const upload=gl.texSubImage2D.bind(gl)
      let bytes=0
      gl.texSubImage2D=(...args)=>{
        if(args[8] instanceof Float32Array)bytes+=args[4]*args[5]*16
        return upload(...args)
      }
      const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      for(const single of [false,true])for(const count of [1,12,50,200]){
        const rows=[]
        for(let i=0;i<warmup+10;i++){
          bytes=0
          meter.measure(i,()=>view.render(frame(count,i,single)))
          let row
          for(let poll=0;poll<10;poll++){
            await tick()
            row=meter.report().samples.at(-1)
            if(row.gpuMs!==null||!meter.capabilities.gpuTimer)break
          }
          if(row.revision!==i||row.stale||!row.draws)throw Error('Invalid GPU sample')
          if(i>=warmup)rows.push({...row,bytes})
        }
        result.crowds.push({count,single,rows})
      }
      gl.texSubImage2D=upload
    }
    if(!profileGPU)for(const single of pacing&&!repeated?[false]:[false,true])for(const count of walkers?[2,12]:[1,2,12,50,100,200]){
      const times=[],poses=new Set(),heads=[],waits=[]
      for(let i=0;i<warmup+samples;i++){
        const start=now()
        meter.measure(i,()=>view.render(frame(count,i,single)))
        const submitted=now()
        flush()
        if(i>=warmup){
          const end=now()
          times.push(end-start)
          waits.push(end-submitted)
        }
        heads.push(JSON.stringify(view.joints('person'+(count-1)).head))
        poses.add(heads[i])
      }
      const history=meter.report().samples.slice(-samples)
      if(!single&&count===(walkers?12:2))result.preview=canvas.toDataURL()
      const {draws,triangles,geometries,textures}=history.at(-1)
      if(!draws||!triangles||poses.size<2||history.some(s=>s.geometries!==geometries||s.textures!==textures))throw Error('Stale pose, unstable allocation count or missing draw at '+count)
      if(count>2&&triangles!==result.crowds.find(row=>row.count===2&&row.single===single).triangles*count/2)throw Error('Incomplete actor submission')
      result.crowds.push({count,single,draws,triangles,geometries,textures,...meter.memory(),
        frameCompletionMs:summary(times),readbackWaitMs:summary(waits),submitMs:summary(history.map(h=>h.submitMs))})
      if(pacing){
        // Hash the final synchronous frame outside both timing windows.
        const rgba=new Uint8Array(canvas.width*canvas.height*4)
        gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
        if(gl.getError()!==gl.NO_ERROR||!rgba.some(Boolean))throw Error('Missing frame')
        const digest=await crypto.subtle.digest('SHA-256',rgba)
        result.crowds.at(-1).sha256=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
        // Compare the same submissions without forcing GPU completion at
        // each draw. Include the interval after the final measured frame.
        const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(now())))
        const intervals=[],cpu=[]
        let start=await next()
        const duration=sustained&&[1,12,50,200].includes(count)&&(!single||count!==1)?60000:0
        // Preserve the frozen synchronous hash frame. Extend only the paced P16 trial.
        const fullStress=batchActorSkins&&count===200
        const settle=fullStress?60:warmup,measured=fullStress?300:samples
        let measuredStart
        for(let i=0;i<settle+measured||start-measuredStart<duration;i++){
          if(i===settle)measuredStart=start
          const before=now()
          const stats=fullStress?meter.measure(i,()=>view.render(frame(count,i,single))):view.render(frame(count,i,single))
          if(i>=settle)cpu.push(now()-before)
          if(stats.draws!==draws||stats.triangles!==triangles||stats.geometries!==geometries||
            stats.textures!==textures||i<heads.length&&JSON.stringify(view.joints('person'+(count-1)).head)!==heads[i])
            throw Error('Paced draw differs at '+count+' actors, frame '+i)
          const end=await next()
          if(i>=settle)intervals.push(end-start)
          start=end
        }
        flush()
        if(intervals.length<measured||cpu.length!==intervals.length||start-measuredStart<duration)throw Error('Incomplete callback trial')
        // The synchronous loop cannot collect delayed GPU queries. Poll after
        // yielding to the browser, without introducing waits into the paced run.
        const resolved=meter.report().samples.slice(-measured)
        const gpu=resolved.flatMap(s=>s.gpuMs===null?[]:[s.gpuMs])
        result.crowds.at(-1).gpuSamples=gpu.length
        result.crowds.at(-1).gpuMs=gpu.length?summary(gpu):null
        result.crowds.at(-1).raw={intervals,cpu,waits,history:resolved}
        result.crowds.at(-1).paced={warmup:settle,measuredMs:round(start-measuredStart),frames:intervals.length,callbackMs:summary(intervals),submitMs:summary(cpu),
          callbacksPerSecond:round(1000*intervals.length/intervals.reduce((a,b)=>a+b,0))}
      }
    }
    if(walkers){
      // Timer results require returning control to the browser. Keep this
      // separate from pacing and synchronous readback, one query per frame.
      const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      await tick()
      result.profile=[]
      for(let i=0;i<20;i++){
        const scene=frame(12,i)
        const id=10000+i
        meter.measure(id,()=>view.render(scene))
        let sample
        for(let poll=0;poll<8;poll++){
          await tick()
          sample=meter.report().samples.at(-1)
          if(sample.gpuMs!==null||!meter.capabilities.gpuTimer)break
        }
        if(sample.stale||sample.revision!==id||sample.draws!==result.crowds.at(-1).draws)
          throw Error('Invalid timer submission')
        result.profile.push(sample)
      }
    }
    if(!pacing){
      // Isolate scheduling and palette copies from the full independent draw
      // measurements. The two sample rigs are read from the active viewport.
      view.render(frame(2,0));flush()
      const skins=new Map(ids.map((id,i)=>{
        const {palette}=view.readPose('person'+i,meshes.get(id))
        return [id,{full:{palette},reduced:{palette}}]
      }))
      result.scheduling=[]
      for(const single of [false,true])for(const mode of ['independent','shared','halfOutside']){
        const director=new CrowdDirector3D({reduceAt:100,impostorAt:200,hysteresis:0,
          poseBudget:200,physicsBudget:0,cacheEntries:0,reducedFps:12})
        const {actors,camera}=frame(200,0,single)
        const group=actors.map(({id,asset,position,motion},i)=>{
          const [x,y,z]=position
          const offset=mode==='halfOutside'&&i>=100?1000:0
          const model=Float32Array.of(1,0,0,0,0,1,0,0,0,0,1,0,x+offset,y,z,1)
          return {id,skin:asset,model,radius:1,motion}
        })
        const assets={skins,sample:({skin})=>skins.get(skin).full.palette}
        const times=[]
        let last
        for(let i=0;i<warmup+samples;i++){
          for(const [k,item] of group.entries())item.motion.seconds=(i+(mode==='independent'?k:k%4))/24
          const start=now()
          last=director.prepare(group,{width:1920,height:1080,camera},assets)
          if(i>=warmup)times.push(now()-start)
          const expected=mode==='halfOutside'?100:200
          if(last.stats.full!==expected||last.culled.length!==200-expected||
            last.stats.samples!==(mode==='independent'?200:4)||last.deferred.length)
            throw Error('Unexpected crowd scheduling '+JSON.stringify(last.stats))
        }
        result.scheduling.push({mode,single,...last.stats,culled:last.culled.length,prepareMs:summary(times)})
        director.reset()
      }
      view.unloadGLB('amara')
      view.render(frame(12,0,true));flush()
      if(!view.joints('person11').head)throw Error('Lost shared model')
      await view.loadGLB('amara',data)
      view.render(frame(12,0));flush()
      if(!view.joints('person11').head)throw Error('Re-equipped actor unavailable')
      unload()
      await load()
      const bank=createCameraBank(view)
      for(const height of [1080,2160]){
        const width=height*16/9,times=[],hashes=new Set()
        view.resize(width,height,1)
        const end=warmup+captureFrames
        const cancel=new AbortController()
        let expected=0,previous=0,start=0
        const plan={bank,width,height,rate:{numerator:24000,denominator:1001},end,
          sample(index){
            const state=frame(2,index)
            start=now()
            return {frame:state,views:[{...state.camera,id:'main',rect:[0,0,1,1]}]}
          },
          write({index,audioStart,audioEnd,images}){
            if(index!==expected++||audioStart!==previous||audioEnd!==(index+1)*2002)throw Error('Recording discontinuity')
            previous=audioEnd
            if(index>=warmup)times.push(now()-start)
            const img=images.beauty
            let h=0
            for(let j=0;j<img.rgba.length;j+=388)h=Math.imul(h,31)+img.rgba[j]|0
            hashes.add(h)
            if(expected===warmup+captureFrames/2)cancel.abort()
          }}
        const first=await captureTake({...plan,start:0,signal:cancel.signal})
        if(first.complete||first.next!==warmup+captureFrames/2)throw Error('Failed to stop')
        const last=await captureTake({...plan,start:first.next})
        if(!last.complete||last.next!==end||expected!==end)throw Error('Failed to resume')
        if(hashes.size<2)throw Error('Static capture')
        result.captures.push({width,height,completed:captureFrames,resumedAt:first.next,audioEnd:previous,frameMs:summary(times),rgbaBytes:width*height*4})
      }
      bank.dispose()
    }
    unload()
    if(walkers)for(let cycle=1;cycle<10;cycle++){await load();unload()}
    if(!pacing&&(result.loads[0].geometryBytes!==result.loads[1].geometryBytes||result.loads[0].textureBytesRGBA8!==result.loads[1].textureBytesRGBA8))throw Error('Changed asset memory on reload')
    result.released=true
  }finally{
    view.dispose()
  }
  if(view.status!=='disposed')throw Error('Viewport disposal failed')
  return result
}


async function tierTrial(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {CrowdDirector3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const canvas=document.querySelector('canvas'),view=createViewport(canvas,{studio:true})
  const bank=createCameraBank(view),gl=canvas.getContext('webgl2')
  const camera={kind:'perspective',position:[0,0,0],target:[0,0,-1],fov:1}
  const panels=[{...camera,id:'main',rect:[0,0,1,1]}]
  const width=640,height=360
  let bytes=0
  const upload=gl.texSubImage2D.bind(gl)
  gl.texSubImage2D=(...args)=>{
    if(args[8] instanceof Float32Array)bytes+=args[4]*args[5]*16
    return upload(...args)
  }
  try{
    view.resize(width,height,1)
    await view.loadGLB('rowan',await (await fetch('/rowan.glb')).arrayBuffer())
    const frame={camera,nodes:[],actors:[{asset:'rowan',id:'r',position:[0,-1,-4],
      clipOrder:['walk'],motion:{clip:'walk',seconds:.37}}]}
    await bank.prepareFrameAsync(frame,panels)
    if(!bank.capture(frame,panels,'beauty').rgba.some(v=>v))throw Error('Empty prepared image')
    const matrix=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1])
    const palette=matrix(0,0,0)
    const {SphereGeometry}=await import('three')
    const geometry=new SphereGeometry(.1,16,12)
    const {position,normal,uv}=geometry.attributes
    const weights=new Float32Array(position.count*4)
    for(let i=0;i<weights.length;i+=4)weights[i]=1
    const part={positions:position.array,normals:normal.array,indices:geometry.index.array,
      joints:new Uint16Array(weights.length),weights,uvs:uv.array,color:[1,0,0]}
    geometry.dispose()
    const skin={parts:[part],palette}
    const image=document.createElement('canvas')
    image.width=image.height=8
    image.getContext('2d').fillRect(0,0,8,8)
    const assets={skins:new Map([['rig',{full:skin,reduced:skin}]]),
      sample:({motion})=>matrix(0,motion.seconds*.02,0),impostor:()=>({image,crop:[0,0,8,8]})}
    function makeDraw(z,shared,width,height){
      const director=new CrowdDirector3D({reduceAt:10,impostorAt:20,hysteresis:1,poseBudget:200,
        physicsBudget:0,reducedFps:10,cacheEntries:200})
      const actors=Array.from({length:200},(_,i)=>({id:String(i),skin:'rig',radius:.2,
        model:matrix((i%20-9.5)*.25,(Math.floor(i/20)-4.5)*.25,z),
        motion:{clip:'walk',seconds:shared?0:i/200}}))
      return (frame=0)=>{
        for(let i=0;i<actors.length;i++)actors[i].motion.seconds=frame/60+(shared?0:i/200)
        const {liveGroups,overlay,stats}=director.prepare(actors,{camera,width,height},assets)
        bytes=0
        const {draws,triangles}=view.render({camera,nodes:[],liveGroups,overlays:[overlay]})
        return {...stats,draws,triangles,bytes}
      }
    }
    const draw=(z,shared)=>makeDraw(z,shared,width,height)()
    const independent=draw(-5,false),shared=draw(-5,true),sprites=draw(-25,true)
    view.resize(1920,1080,1)
    const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
    const gameplay=[]
    for(const [tier,render] of [['idle',()=>{}],['independent',makeDraw(-5,false,1920,1080)],
      ['shared',makeDraw(-5,true,1920,1080)],['sprites',makeDraw(-25,true,1920,1080)]]){
      const callbacks=[],cpu=[]
      let start=await next(),last
      for(let i=0;i<70;i++){
        last=render(i)
        const cost=performance.now()-start
        const end=await next()
        if(i>=10){callbacks.push(end-start);cpu.push(cost)}
        start=end
      }
      const p95=xs=>Number(xs.sort((a,b)=>a-b)[56].toFixed(2))
      gameplay.push({tier,p95:p95(callbacks),submitP95:p95(cpu),last})
    }
    // Capability only. No renderer substitution or device allocation during the trial.
    const webgpu={exposed:Boolean(navigator.gpu),adapter:false}
    try{
      const adapter=await navigator.gpu?.requestAdapter()
      if(adapter){
        webgpu.adapter=true
        webgpu.maxTextureDimension2D=adapter.limits.maxTextureDimension2D
        webgpu.timestampQuery=adapter.features.has('timestamp-query')
      }
    }catch(error){webgpu.error=String(error)}
    const result={independent,shared,sprites,webgpu,gameplay}
    if(independent.samples!==200||shared.samples!==1||sprites.impostors!==200||
      sprites.triangles>=independent.triangles||!sprites.draws)throw Error(JSON.stringify(result))
    return result
  }finally{bank.dispose();view.dispose()}
}
