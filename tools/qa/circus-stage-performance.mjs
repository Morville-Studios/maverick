import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'

// Run inside a fresh tab document. Drive the public step method from one RAF.
async function measure(stage,dpr,quick) {
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=()=>1
  window.stageDpr=dpr
  let seed=111
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const game=new window.CircusGame()
  await game.initialize()
  const host=document.querySelector('#game-root')
  host.style.cssText='width:512px;height:480px;border:none'
  const canvas=game.mount(host)
  canvas.focus()
  const id='stage'+stage
  game.Scenes.switchTo(id,game)
  // Preserve deaths and respawns without leaving the requested stage.
  game.store.set('lives',100)
  const update=game.onUpdate.bind(game)
  let simulation=0,ticks=0,peak=0
  const trace=[]
  game.onUpdate=dt=>{
    const start=performance.now()
    update(dt)
    simulation+=performance.now()-start
    ticks++
    if(ticks%60===0)trace.push([ticks,game.Scenes.Current.Id,game.store.get('score'),game.store.get('lives'),game.store.get('bonus')])
    if(game.Scenes.Current.Id!==id)throw Error('Stage changed at tick '+ticks)
  }
  const rows=[]
  let first,previous,begin,png,source,load
  for(;;){
    const now=await new Promise(raf)
    first??=now
    simulation=0
    const capture=!png&&ticks===119
    window.captureNext=capture
    const start=performance.now()
    // Make the reference frame deterministic, then resume real elapsed time.
    game.step(png?(now-previous)/1000:1/60)
    const cpu=performance.now()-start
    load??=performance.now()
    if(capture){
      png=window.actual??canvas.toDataURL()
      source=window.expected
      if(canvas.width!==256*dpr||canvas.height!==240*dpr)throw Error('DPR mismatch '+canvas.width)
    }
    if(png&&now-first>=(quick?1500:10000)){
      begin??=now
      rows.push([now-previous,simulation,cpu-simulation])
      peak=Math.max(peak,performance.memory?.usedJSHeapSize??0)
      if(now-begin>=(quick?500:60000))break
    }
    previous=now
  }
  const gl=game.Viewport.ActiveRenderer==='external'?canvas.getContext('webgl2'):null
  const debug=gl?.getExtension('WEBGL_debug_renderer_info')
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  const renderer=game.Viewport.ActiveRenderer
  game.unmount()
  return {rows,trace,peak,load,png,source,gpu,renderer}
}

export async function runStages(options){
  if(process.argv.includes('--stage-heap'))return retainedHeap(options)
  if(process.argv.includes('--stage-profile'))return profileStages(options)
  const {open,evaluate,results,out,errors}=options
  const native=process.argv.includes('--native')
  const quick=process.argv.includes('--quick')
  const baseline=process.env.MAVERICK_STAGE_REFERENCE
  const pinned=baseline&&JSON.parse(gunzipSync(fs.readFileSync(path.join(baseline,fs.existsSync(path.join(baseline,'compat.json.gz'))?'compat.json.gz':'stages.json.gz'))))
  if(pinned){
    assert.ok(!quick)
    assert.equal(results.browser.product,pinned.browser.product)
    assert.equal(results.hashes['baseline.mjs'],pinned.hashes['baseline.mjs'])
    for(const [key,digest] of Object.entries(pinned.hashes)){
      if(key.startsWith('/circus-before/'))assert.equal(results.hashes[key],digest,key)
    }
  }
  const samples=results.samples=[]
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
  for(const stage of [4,5])for(const dpr of [4,2])for(let pair=0;pair<(quick?1:5);pair++){
    const name='stage'+stage+'-'+dpr
    let reference
    for(const variant of ['before','compat']){
      if(pinned&&variant==='before'){
        const ref=pinned.samples.find(s=>s.pair===pair&&s.stage===stage&&s.dpr===dpr&&s.variant==='before')
        assert.ok(ref&&ref.rows.reduce((sum,row)=>sum+row[0],0)>=60000)
        const buffer=fs.readFileSync(path.join(baseline,name+'.png'))
        assert.equal(digest(buffer),ref.hash)
        reference='data:image/png;base64,'+buffer.toString('base64')
        results.frames[name]=ref.hash
        samples.push(ref)
        continue
      }
      await open('/circus-'+variant+'/index.html?'+name+'-'+pair)
      const {png,source,...sample}=await evaluate('('+measure.toString()+')('+[stage,dpr,quick].join(',')+')')
      const bytes=Buffer.from(png.split(',')[1],'base64')
      const hash=digest(bytes)
      assert.equal(sample.renderer,variant==='before'?'canvas2d':'external')
      if(!results.frames[name]){
        fs.writeFileSync(path.join(out,name+'.png'),bytes)
        results.frames[name]=hash
      }
      if(native&&variant==='compat'){
        const diff=await evaluate('('+compare.toString()+')('+JSON.stringify(reference)+','+JSON.stringify(png)+')')
        sample.diff=diff
        console.log('Native comparison',diff)
        fs.writeFileSync(path.join(out,name+'-native.png'),bytes)
        assert.ok(diff.mean<2&&diff.fraction<.02,name+' native pixels')
      }else{
        assert.equal(hash,results.frames[name],name+' tick 120')
        reference=png
      }
      if(source)assert.equal(source,png)
      if(variant==='compat'){
        const ref=samples.at(-1).trace
        const n=Math.min(ref.length,sample.trace.length)
        assert.deepEqual(sample.trace.slice(0,n),ref.slice(0,n))
      }
      const metrics=[0,1,2].map(i=>{
        const sorted=sample.rows.map(r=>r[i]).sort((a,b)=>a-b)
        return [.5,.95,.99].map(p=>+sorted[Math.floor(p*sorted.length)].toFixed(3))
      })
      samples.push({stage,dpr,pair,variant:native&&variant==='compat'?'native':variant,hash,metrics,...sample})
      console.log(name,pair,samples.at(-1).variant,metrics[0],sample.trace.length)
      assert.deepEqual(errors,[])
      fs.writeFileSync(path.join(out,'stages.json.gz'),gzipSync(JSON.stringify(results)))
    }
  }
}

async function compare(before,after){
  const pixels=async source=>{
    const image=new Image()
    image.src=source
    await image.decode()
    const canvas=document.createElement('canvas')
    canvas.width=image.width;canvas.height=image.height
    const context=canvas.getContext('2d')
    context.drawImage(image,0,0)
    return context.getImageData(0,0,image.width,image.height).data
  }
  const [a,b]=await Promise.all([pixels(before),pixels(after)])
  let sum=0,large=0
  for(let i=0;i<a.length;i+=4){
    let peak=0
    for(let k=i;k<i+3;k++){
      const delta=Math.abs(a[k]-b[k])
      peak=Math.max(peak,delta)
      sum+=delta
    }
    if(peak>12)large++
  }
  return {mean:sum/(.75*a.length),fraction:large/(a.length/4)}
}

// Extra diagnostics run separately so queries, hooks and heap profiling
// never affect the paired frame measurements.
async function profileStage(stage,dpr) {
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=()=>1
  window.stageDpr=dpr
  let seed=111
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const game=new window.CircusGame()
  await game.initialize()
  const host=document.querySelector('#game-root')
  host.style.cssText='width:512px;height:480px;border:none'
  const canvas=game.mount(host)
  canvas.focus()
  game.Scenes.switchTo('stage'+stage,game)
  game.store.set('lives',100)
  const gl=canvas.getContext('webgl2')
  const api=gl?.getExtension('EXT_disjoint_timer_query_webgl2')
  let calls=0
  const proto=gl?WebGL2RenderingContext.prototype:CanvasRenderingContext2D.prototype
  const methods=gl?['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']:
    ['fillRect','strokeRect','clearRect','drawImage','fillText','strokeText','fill','stroke']
  for(const key of methods){
    const draw=proto[key]
    proto[key]=function(...args){calls++;return draw.apply(this,args)}
  }
  const pending=[],gpu=[],draws=[],input=[]
  let load
  for(let i=0;i<300;i++){
    await new Promise(raf)
    if(api){
      if(gl.getParameter(api.GPU_DISJOINT_EXT)){
        for(const q of pending)gl.deleteQuery(q)
        pending.length=0
      }
      while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
        const q=pending.shift()
        gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
        gl.deleteQuery(q)
      }
      if(i>=100){
        const q=gl.createQuery()
        gl.beginQuery(api.TIME_ELAPSED_EXT,q)
        pending.push(q)
      }
    }
    calls=0
    let event
    if(i>=100&&i%10===0){
      event=new KeyboardEvent(i%20?'keyup':'keydown',{code:'ArrowRight',key:'ArrowRight',bubbles:true})
      canvas.dispatchEvent(event)
    }
    game.step(1/60)
    load??=performance.now()
    if(event)input.push(performance.now()-event.timeStamp)
    if(i>=100){
      if(api)gl.endQuery(api.TIME_ELAPSED_EXT)
      draws.push(calls)
    }
    if(game.Scenes.Current.Id!=='stage'+stage)throw Error('Profile left stage')
  }
  for(const q of pending)gl.deleteQuery(q)
  game.unmount()
  return {load,input,draws,gpu}
}

async function profileStages({open,send,evaluate,results,out,errors,routes}){
  await send('Network.enable')
  await send('Network.setCacheDisabled',{cacheDisabled:true})
  const profiles=results.profiles=[]
  for(const stage of [4,5])for(const dpr of [4,2])for(const key of ['before','compat']){
    const prefix='/circus-'+key+'/'
    await open(prefix+'index.html')
    await send('HeapProfiler.startSampling',{samplingInterval:32768,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true})
    const data=await evaluate('('+profileStage.toString()+')('+stage+','+dpr+')')
    const {profile}=await send('HeapProfiler.stopSampling')
    const allocations=profile.samples.reduce((sum,s)=>sum+s.size,0)
    const jsGzip=[...routes].filter(([url])=>url.startsWith(prefix)&&url.endsWith('.js'))
      .reduce((sum,[,bytes])=>sum+gzipSync(bytes).length,0)
    const variant=key==='compat'&&process.argv.includes('--native')?'native':key
    profiles.push({stage,dpr,variant,allocations,jsGzip,...data})
    assert.deepEqual(errors,[])
    console.log(stage,dpr,variant,data.gpu.length,jsGzip)
    fs.writeFileSync(path.join(out,'stage-profile.json'),JSON.stringify(results))
  }
}

// A separate diagnostic. Collection and heap inspection never run during
// frame measurements. The optional prior build must match the archive.
async function retainedHeap({open,send,evaluate,results,out,routes,errors,root}){
  assert.ok(process.argv.includes('--native'))
  const prior=process.env.MAVERICK_PRIOR_BUILD
  const paths=['before','compat']
  if(prior){
    const baseline=JSON.parse(gunzipSync(fs.readFileSync(path.join(root,'docs/benchmarks/mav111/l2/native.json.gz'))))
    assert.equal(results.browser.product,baseline.browser.product)
    for(const [url,digest] of Object.entries(baseline.hashes)){
      if(!url.startsWith('/circus-compat/'))continue
      const data=fs.readFileSync(path.join(prior,url.slice(1)))
      assert.equal(createHash('sha256').update(data).digest('hex'),digest)
      const key=url.replace('/circus-compat/','/circus-prior/')
      routes.set(key,data)
      results.hashes[key]=digest
    }
    paths.splice(1,0,'prior')
  }
  const sample=async()=>{
    await send('HeapProfiler.collectGarbage')
    const {usedSize,backingStorageSize}=await send('Runtime.getHeapUsage')
    return {usedSize,backingStorageSize}
  }
  const heap=results.heap=[]
  for(const stage of [4,5])for(const dpr of [4,2])for(const key of paths){
    await open('/circus-'+key+'/index.html')
    const loaded=await sample()
    await evaluate(`(async()=>{
      window.nextFrame=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=()=>1
      window.stageDpr=${dpr}
      let seed=111
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      const game=window.testGame=new window.CircusGame()
      await game.initialize()
      const host=document.querySelector('#game-root')
      host.style.cssText='width:512px;height:480px;border:none'
      game.mount(host).focus()
      game.Scenes.switchTo('stage${stage}',game)
      game.store.set('lives',100)
    })()`)
    const readings=[]
    for(let i=0;i<6;i++){
      const {id,peak}=await evaluate(`(async()=>{
        let peak=0
        for(let j=0;j<100;j++){
          await new Promise(window.nextFrame)
          testGame.step(1/60)
          peak=Math.max(peak,performance.memory.usedJSHeapSize)
        }
        return {id:testGame.Scenes.Current.Id,peak}
      })()`)
      assert.equal(id,'stage'+stage)
      readings.push({...await sample(),peak})
    }
    await evaluate("testGame.unmount();delete window.testGame")
    const released=await sample()
    const variant=key==='compat'?'native':key
    heap.push({stage,dpr,variant,loaded,readings,released})
    assert.deepEqual(errors,[])
    console.log(stage,dpr,variant,readings[0].usedSize,readings.at(-1).usedSize,released.usedSize)
    fs.writeFileSync(path.join(out,'heap.json'),JSON.stringify(results))
  }
}
