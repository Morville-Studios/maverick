import {closeServer} from './with-test-browser.mjs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {serve} from '../../packages/render3d/server.mjs'

// R13-06 and R13-16 share every draw. Set MAVERICK_RENDERER_DIST for an installed archive.
const profiles=['performance','balanced','quality']
const levels=['low','medium','high']
const cases=profiles.flatMap((profile,p)=>levels.map((resolution,r)=>({
  key:profile+'-'+resolution,profile,resolution,scale:[.65,.8,1][r],lamps:[2,4,8][p]
})))

async function exercise({start,other,reload}){
  const {mountGameShell,readGamePreferences,FixedCadence}=await import('/esm/index.js')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const {PreviewQuality3D,FrameProfiler3D,pickVisual3D}=await import('@morvillestudios/maverick/production')
  const check=(ok,label)=>{if(!ok)throw Error(start.key+' '+label)}
  const host=document.createElement('main'),canvas=document.createElement('canvas'),marker=document.createElement('div')
  host.style.cssText='width:640px;height:420px'
  document.body.replaceChildren(host)
  canvas.style.cssText='width:320px;height:180px'
  marker.style.cssText='position:absolute;left:160px;top:90px;width:1px;height:1px'
  const view=createViewport(canvas,{studio:true}),gl=canvas.getContext('webgl2')
  const bank=createCameraBank(view),meter=new FrameProfiler3D(view)
  const defaults=reload?other:start
  check(!!readGamePreferences(start.key)===reload,'unexpected preferences')
  const shell=mountGameShell(host,{storageKey:start.key,initialResolution:defaults.resolution,profile:defaults.profile,
    onSettings:settings=>view.resize(320,180,settings.renderScale)})
  shell.surface.append(canvas,marker)
  view.resize(320,180,shell.settings.renderScale)
  const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.8}
  const lights=Array.from({length:8},(_,i)=>({kind:'point',position:[(i%2?1:-1)*1.4,1,2],intensity:2}))
  const panel={...camera,id:'main',rect:[0,0,1,1],lights}
  const events=[]
  let revision=0
  function select(name,value){
    const control=host.querySelector('[aria-label="'+name+'"]')
    control.value=String(value)
    control.dispatchEvent(new Event('change'))
  }
  async function draw(setting,switchLive=false){
    if(switchLive){
      select('Preview quality',setting.profile)
      select('Render scale',setting.scale)
    }
    const {profile,renderScale}=shell.settings
    check(profile===setting.profile&&renderScale===setting.scale,'wrong effective settings')
    if(switchLive||reload){
      const saved=readGamePreferences(start.key)
      check(saved.profile===profile&&saved.renderScale===renderScale,'wrong stored settings')
    }
    const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
    check(width===320*renderScale&&height===180*renderScale,'wrong viewport')
    const active=PreviewQuality3D.fromProfile(profile).panel(panel,lights.map((_,i)=>i))
    check(active.lights.length===setting.lamps,'wrong light budget')
    const box=canvas.getBoundingClientRect(),aim=marker.getBoundingClientRect()
    check(box.width===320&&box.height===180,'logical size')
    const x=(aim.left-box.left)*width/box.width,y=(aim.top-box.top)*height/box.height
    const cadence=new FixedCadence(1/60)
    for(let tick=1;tick<=3;tick++){
      const [update]=cadence.plan(tick,[{id:'target',protected:true}])
      const data={camera,ambient:.2,nodes:[{id:update.id,shape:'box',position:[(3-update.tick)*.05,0,0],color:0x557788}]}
      let event
      meter.measure(++revision,()=>bank.inspect(data,[active],q=>{
        const center=q.project(camera.target)
        check(center?.inside&&Math.hypot(center.x-x,center.y-y)<1,'marker alignment')
        check(q.width===width&&q.height===height,'panel size')
        const ray=q.ray(x,y)
        const hit=pickVisual3D(view,ray.origin,ray.direction)
        check(hit?.id===update.id,'picking')
        const miss=q.ray(width*.1,height*.1)
        check(!pickVisual3D(view,miss.origin,miss.direction),'pick outside target')
        event=[update.tick,hit.id,update.seconds]
      }))
      check(event,'missing panel event')
      const pixels=new Uint8Array(width*height*4)
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      check(gl.getError()===gl.NO_ERROR,'readback')
      const hash=await crypto.subtle.digest('SHA-256',pixels)
      events.push({key:setting.key,tick,hash:[...new Uint8Array(hash)].join('.'),event,memory:meter.memory()})
      await new Promise(requestAnimationFrame)
    }
  }
  try{
    await draw(start)
    if(!reload){
      await draw(other,true)
      await draw(start,true)
    }
    const {samples,stale}=meter.report()
    check(samples.length===events.length&&!stale,'missing or stale frame')
    return events.map((row,i)=>({...row,draws:samples[i].draws,submit:samples[i].submitMs,gpu:samples[i].gpuMs}))
  }finally{shell.dispose();meter.dispose();bank.dispose();view.dispose()}
}

function verify(samples){
  const rows=cases.map(({key,scale,lamps})=>{
    const list=samples.filter(s=>s.key===key)
    assert.equal(list.length,12,key)
    for(const [i,s] of list.entries()){
      assert.equal(s.hash,list[i%3].hash,key+' frame '+i)
      assert.deepEqual(s.event,samples[i%3].event,key+' events')
      assert.ok(s.draws>0)
    }
    const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)]??null
    const gpu=list.map(s=>s.gpu).filter(Number.isFinite)
    return {key,pixels:(320*scale)*(180*scale),lamps,frames:list.length,submitMs:median(list.map(s=>s.submit)),
      gpuMs:median(gpu),gpuSamples:gpu.length,draws:median(list.map(s=>s.draws)),...list[0].memory,
      stalls:list.filter(s=>s.submit>50).length}
  })
  let adjacent=0
  for(const [i,r] of rows.entries()){
    if(i%3){
      assert.ok(r.pixels>rows[i-1].pixels&&r.lamps===rows[i-1].lamps)
      adjacent++
    }
    if(i>=3){
      assert.ok(r.lamps>rows[i-3].lamps&&r.pixels===rows[i-3].pixels)
      const first=key=>samples.find(s=>s.key===key).hash
      assert.notEqual(first(r.key),first(rows[i-3].key))
      adjacent++
    }
  }
  assert.equal(adjacent,12)
  return {adjacent,rows}
}

// Repeat the IDE presentation-only case without inventing resource counters.
async function presentationOnly(){
  const {benchmarkGame}=await import('@morvillestudios/maverick/analysis')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const canvas=document.createElement('canvas')
  document.body.replaceChildren(canvas)
  const view=createViewport(canvas)
  const framesMs=[],profile={mode:'pc',backend:'webgl2',width:320,height:180,hz:60}
  try{
    view.resize(profile.width,profile.height)
    let previous=await new Promise(requestAnimationFrame)
    for(let tick=0;tick<60;tick++){
      view.render({camera:{kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.8},
        nodes:[{id:'target',shape:'box',position:[tick/60,0,0]}]})
      const now=await new Promise(requestAnimationFrame)
      framesMs.push(now-previous)
      previous=now
    }
    const result=await benchmarkGame({engine:'candidate',build:'settings',assets:'primitive',fixture:'box',
      profile,seed:1,tickHz:60,limits:{},run:()=>({raw:['presentation'],outcome:'passed',framesMs,peaks:{}})},
      'low','typical',true)
    const [r]=result.reports
    return {samples:r.samples,outcome:r.outcome,missing:Object.keys(r.metrics).filter(k=>r.metrics[k].value===null).sort(),
      grades:Object.values(r.resources).filter(resource=>resource.grade!==null).length,draft:result.draft}
  }finally{view.dispose()}
}

export async function checkSettingsMatrix(browser,url){
  const page=await browser.newPage(),samples=[]
  try{
    for(const [i,start] of cases.entries()){
      const other=cases[(i+4)%9]
      await page.goto(url+'delivery')
      samples.push(...await page.evaluate(exercise,{start,other,reload:false}))
      await page.reload()
      samples.push(...await page.evaluate(exercise,{start,other,reload:true}))
    }
    const presentation=await page.evaluate(presentationOnly)
    assert.deepEqual(presentation,{samples:60,outcome:'incomplete',grades:0,draft:null,
      missing:['actors','cpu','download','draws','gpu','memory','stalls','startup','triangles']})
    return {...verify(samples),presentation}
  }finally{await page.close()}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {chromium}=createRequire(import.meta.url)('playwright')
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  try{
    const {server,url}=await serve()
    try{console.log(JSON.stringify({browser:browser.version(),...await checkSettingsMatrix(browser,url)}))}
    finally{await closeServer(server)}
  }finally{await browser.close()}
}
