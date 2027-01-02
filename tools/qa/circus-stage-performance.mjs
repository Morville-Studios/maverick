import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'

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
  let first,previous,begin,png,load
  for(;;){
    const now=await new Promise(raf)
    first??=now
    simulation=0
    const capture=!png&&ticks===119
    const start=performance.now()
    // Make the reference frame deterministic, then resume real elapsed time.
    game.step(png?(now-previous)/1000:1/60)
    const cpu=performance.now()-start
    load??=performance.now()
    if(capture){
      png=canvas.toDataURL()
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
  const gl=canvas.getContext('webgl2')
  if(!gl||!game.Viewport.Three||host.querySelectorAll('canvas').length!==1)throw Error('Expected one shared WebGL2 surface')
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  const glError=gl.getError()
  game.unmount()
  return {rows,trace,peak,load,png,gpu,glError}
}

export async function runStages(options){
  if(process.argv.includes('--stage-heap'))return retainedHeap(options)
  if(process.argv.includes('--stage-profile'))return profileStages(options)
  const {open,evaluate,results,out,errors}=options
  const quick=process.argv.includes('--quick')
  const samples=results.samples=[]
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
  for(const stage of [4,5])for(const dpr of [4,2])for(let pair=0;pair<(quick?1:5);pair++){
    const name='stage'+stage+'-'+dpr
    const captures={}
    for(const variant of pair%2?['after','before']:['before','after']){
      const key=name+'-'+variant
      await open('/circus-'+variant+'/index.html?'+name+'-'+pair)
      const {png,...sample}=await evaluate('('+measure.toString()+')('+[stage,dpr,quick].join(',')+')')
      const bytes=Buffer.from(png.split(',')[1],'base64')
      const hash=digest(bytes)
      assert.equal(sample.glError,0,key+' WebGL error')
      if(!results.frames[key]){
        fs.writeFileSync(path.join(out,key+'.png'),bytes)
        results.frames[key]=hash
      }
      assert.equal(hash,results.frames[key],key+' at tick 120')
      const metrics=[0,1,2].map(i=>{
        const sorted=sample.rows.map(r=>r[i]).sort((a,b)=>a-b)
        return [.5,.95,.99].map(p=>+sorted[Math.floor(p*sorted.length)].toFixed(3))
      })
      captures[variant]={png,result:{stage,dpr,pair,variant,hash,metrics,...sample}}
      console.log(name,pair,variant,metrics[0],sample.trace.length)
      assert.deepEqual(errors,[])
    }
    const {before,after}=captures
    const diff=await evaluate('('+compare.toString()+')('+JSON.stringify(before.png)+','+JSON.stringify(after.png)+')')
    after.result.diff=diff
    samples.push(before.result,after.result)
    fs.writeFileSync(path.join(out,'stages.json.gz'),gzipSync(JSON.stringify(results)))
    assert.equal(before.result.gpu,after.result.gpu)
    const n=Math.min(before.result.trace.length,after.result.trace.length)
    assert.ok(n>=(quick?1:60),name+' trace too short')
    assert.deepEqual(before.result.trace.slice(0,n),after.result.trace.slice(0,n))
    assert.ok(diff.mean<2&&diff.fraction<=.01,name+' changed pixels '+JSON.stringify(diff))
  }
}

// Decode two saved screenshots after timing. No game frame passes through this surface.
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
  if(a.length!==b.length)throw Error('Mismatched screenshot dimensions')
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
  if(!gl||!game.Viewport.Three)throw Error('Missing shared GPU viewport')
  const methods=['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']
  for(const key of methods){
    const draw=gl[key]
    gl[key]=function(...args){calls++;return draw.apply(this,args)}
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
  for(const stage of [4,5])for(const dpr of [4,2])for(const key of ['before','after']){
    const prefix='/circus-'+key+'/'
    await open(prefix+'index.html')
    await send('HeapProfiler.startSampling',{samplingInterval:32768,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true})
    const data=await evaluate('('+profileStage.toString()+')('+stage+','+dpr+')')
    const {profile}=await send('HeapProfiler.stopSampling')
    const allocations=profile.samples.reduce((sum,s)=>sum+s.size,0)
    const jsGzip=[...routes].filter(([url])=>url.startsWith(prefix)&&url.endsWith('.js'))
      .reduce((sum,[,bytes])=>sum+gzipSync(bytes).length,0)
    const variant=key
    profiles.push({stage,dpr,variant,allocations,jsGzip,...data})
    assert.deepEqual(errors,[])
    console.log(stage,dpr,variant,data.gpu.length,jsGzip)
    fs.writeFileSync(path.join(out,'stage-profile.json'),JSON.stringify(results))
  }
}

// A separate diagnostic. Collection and heap inspection never run during
// frame measurements. Both builds are checked against their own digests.
async function retainedHeap({open,send,evaluate,results,out,errors}){
  const paths=['before','after']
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
    const variant=key
    heap.push({stage,dpr,variant,loaded,readings,released})
    assert.deepEqual(errors,[])
    console.log(stage,dpr,variant,readings[0].usedSize,readings.at(-1).usedSize,released.usedSize)
    fs.writeFileSync(path.join(out,'heap.json'),JSON.stringify(results))
  }
}
