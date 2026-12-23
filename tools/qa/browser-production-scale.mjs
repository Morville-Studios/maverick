// From the root after the local consumer and spatial archive install checks.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,readFileSync,existsSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {cpus} from 'node:os'

const flags=new Set(['--pacing-only','--include-repeated','--shared-materials','--software'])
for(const arg of process.argv.slice(2))assert(flags.has(arg),'Unknown benchmark option '+arg)
const modules='examples/spatial/node_modules/'
const detail=process.env.MAVERICK_CROWD_FIXTURES?'crowd':'full'
const models=resolve(process.env.MAVERICK_CROWD_FIXTURES??'docs/tutorial/cinema')
const fixtures=['rowan','amara'].map(id=>({
  id,sha256:createHash('sha256').update(readFileSync(resolve(models,id+'.glb'))).digest('hex')
}))
const engine='@morvillestudios/maverick'
const json=file=>JSON.parse(readFileSync(file))
const pkg=json('.artifacts/npm/release.json').packages.find(p=>p.name===engine)
const archive=readFileSync('.artifacts/npm/'+pkg.filename)
assert.equal(pkg.integrity,'sha512-'+createHash('sha512').update(archive).digest('base64'))
const installed=json(modules+'.package-lock.json').packages['node_modules/'+engine]
assert.equal(installed.integrity,pkg.integrity,'Install the local archive in examples/spatial first')
const entries=json(modules+engine+'/package.json').exports
const imports={three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/','three/src/':'/three/src/'}
for(const key of ['render3d','production','cinematic']){
  imports[engine+'/'+key]='/'+engine+'/'+entries['./'+key].import.slice(2)
}
const pacing=process.argv.includes('--pacing-only')
const repeated=process.argv.includes('--include-repeated')
if(repeated&&!pacing)throw Error('--include-repeated requires --pacing-only')
const sharing=process.argv.includes('--shared-materials')
const page='<canvas></canvas><script type="importmap">'+JSON.stringify({imports})+'</script>'+
  '<script type="module">('+trial.toString()+')('+pacing+','+sharing+','+repeated+').then(result=>fetch("/result",{method:"POST",body:JSON.stringify(result)}),error=>fetch("/result",{method:"POST",body:JSON.stringify({error:error.stack})}))</script>'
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
const child=spawn(binary,['--headless=new','--disable-background-networking','--no-first-run',
  ...(software?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]),
  '--user-data-dir='+profile,'http://127.0.0.1:'+server.address().port+'/'],{stdio:'ignore',windowsHide:true})
child.on('error',reject)
child.on('exit',code=>reject(Error('Browser exited '+code)))
const timer=setTimeout(()=>reject(Error('Benchmark timed out')),900000)
try{
  const result=JSON.parse(await promise)
  if(result.error)throw Error(result.error)
  const {preview,...report}=result
  const still=resolve(profile,'pair.png')
  writeFileSync(still,Buffer.from(preview.split(',')[1],'base64'))
  console.log(JSON.stringify({version:pkg.version,integrity:pkg.integrity,cpu:cpus()[0].model.trim(),software,detail,sharing,fixtures,still,...report},null,2))
}finally{
  clearTimeout(timer);child.kill();server.close()
}

async function trial(pacing,shareActorMaterials,repeated){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {FrameProfiler3D,CrowdDirector3D}=await import('@morvillestudios/maverick/production')
  const {createCameraBank,captureTake}=await import('@morvillestudios/maverick/cinematic')
  const warmup=5,samples=30,captureFrames=240,canvas=document.querySelector('canvas')
  const view=createViewport(canvas,{studio:true,shareActorMaterials})
  const meter=new FrameProfiler3D(view),gl=canvas.getContext('webgl2')
  const identity=gl.getExtension('WEBGL_debug_renderer_info')
  const result={browser:navigator.userAgent,renderer:identity?gl.getParameter(identity.UNMASKED_RENDERER_WEBGL):null,
    warmup,samples,assets:[],loads:[],crowds:[],captures:[]}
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
    return {camera:{kind:'perspective',position:[0,z*.55,z],target:[0,1,0],fov:1},
      sun:{position:[3,6,4],intensity:2.75},ambient:2,background:0x475969,nodes:[],
      actors:Array.from({length:n},(_,k)=>({id:'person'+k,asset:!single&&k%2?'amara':'rowan',
        position:[(k%width-(width-1)/2)*2,0,(Math.floor(k/width)-(rows-1)/2)*2],
        motion:{clip:'idle',seconds:(i+k)/24}}))}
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
  view.resize(1920,1080,1)
  try{
    const cancelled=new AbortController()
    const data=await (await fetch('/amara.glb')).arrayBuffer()
    const pending=view.loadGLB('amara',data,cancelled.signal)
    cancelled.abort()
    await pending.then(()=>{throw Error('Cancelled model resolved')},err=>{if(err.name!=='AbortError')throw err})
    await load()
    for(const single of pacing&&!repeated?[false]:[false,true])for(const count of [1,2,12,50,100,200]){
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
      if(!single&&count===2)result.preview=canvas.toDataURL()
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
        for(let i=0;i<heads.length;i++){
          const before=now()
          const stats=view.render(frame(count,i,single))
          if(i>=warmup)cpu.push(now()-before)
          if(stats.draws!==draws||stats.triangles!==triangles||stats.geometries!==geometries||
            stats.textures!==textures||JSON.stringify(view.joints('person'+(count-1)).head)!==heads[i])
            throw Error('Paced draw differs at '+count+' actors, frame '+i)
          const end=await next()
          if(i>=warmup)intervals.push(end-start)
          start=end
        }
        flush()
        if(intervals.length!==samples||cpu.length!==samples)throw Error('Incomplete callback trial')
        result.crowds.at(-1).paced={callbackMs:summary(intervals),submitMs:summary(cpu),
          callbacksPerSecond:round(1000*samples/intervals.reduce((a,b)=>a+b,0))}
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
    if(!pacing&&(result.loads[0].geometryBytes!==result.loads[1].geometryBytes||result.loads[0].textureBytesRGBA8!==result.loads[1].textureBytesRGBA8))throw Error('Changed asset memory on reload')
    result.released=true
  }finally{
    view.dispose()
  }
  if(view.status!=='disposed')throw Error('Viewport disposal failed')
  return result
}

