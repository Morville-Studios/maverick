import {withTestBrowser} from '../../../tools/qa/with-test-browser.mjs'
import {checkPreviewIsolation} from './preview-capture.mjs'
import {checkRecovery} from './recovery.mjs'
import {reflectionFixture,checkReflections} from './reflection-fixture.mjs'
import {checkCameraPreparation} from './bank-ready.mjs'
import {texturedGLB,testGLB} from './glb-fixture.js'
import {checkPreparation} from './shader-ready.mjs'
import {serve} from '../server.mjs'
import {spawn} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const interchange=process.argv.includes('--interchange')
if(interchange&&!process.env.MAVERICK_GLBS)throw Error('Set MAVERICK_GLBS to the six Blender fixtures')
const delivery=process.argv.includes('--delivery')
const repeated=process.argv.includes('--repeated-actors')
const lightGraph=process.argv.includes('--light-graph')
const suite=process.argv.find(arg=>arg.startsWith('--render-suite='))?.split('=')[1]
if(suite&&!/^[a-z0-9-]+$/.test(suite))throw Error('Unknown render suite')
const worker=suite?'render':lightGraph?'light-graph':repeated?'repeated':delivery?'delivery':interchange?'interchange':process.argv.find(arg=>arg.startsWith('--actor-worker='))?.split('=')[1]
if(process.argv.includes('--actors') && !worker){
  // Each mode owns a fresh browser and GPU context. Reusing a restored context
  // across page navigations can stall some headless browser/driver combinations.
  for(const name of ['baseline','verify','game','studio','cast']){
    console.log('Actor regression worker: '+name)
    const child=spawn(process.execPath,[...process.execArgv,process.argv[1],'--actors','--actor-worker='+name],{stdio:'inherit',env:process.env,windowsHide:true})
    const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve)})
    if(code!==0) process.exit(code??1)
  }
  process.exit(0)
}
let phase='browser startup'
// Forced context restoration of skinned models can stall on some hardware drivers.
// Run the extended actor suite on SwiftShader by default; set MAVERICK_TEST_GPU=hardware
// to exercise the actual GPU. The ordinary browser suite still uses the actual GPU.
const software=delivery||interchange||suite==='basis'&&process.argv.includes('--software-textures')||
  process.argv.includes('--actors') && process.env.MAVERICK_TEST_GPU!=='hardware'
const angles=process.argv.filter(arg=>arg.startsWith('--angle='))
const angle=angles[0]?.slice('--angle='.length)
if(angles.length&&(angles.length!==1||!['replay13','stereo14'].includes(suite)||software||!['d3d11','vulkan'].includes(angle)))
  throw Error('Select one hardware replay13 or stereo14 backend with --angle=d3d11 or --angle=vulkan')
const {server,url:base}=await serve()
await withTestBrowser(server,
 ['--headless',...(process.platform==='win32'?['--edge-skip-compat-layer-relaunch']:[]),'--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding',
 ...(angle?['--use-angle='+angle]:[]),
 ...(suite==='lifespan12'?['--autoplay-policy=no-user-gesture-required']:[]),
 '--enable-gpu',...(suite||repeated||lightGraph?['--enable-webgl-developer-extensions']:[]),...(software?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]),
 '--window-size=900,850','--remote-debugging-port=0'],async(profile,track)=>{
  const portFile=profile+'/DevToolsActivePort'
  for(let i=0;i<100&&!fs.existsSync(portFile);i++)await wait(100)
  const port=Number(fs.readFileSync(portFile,'utf8').split('\n')[0])
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  const ws=track(new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl))
  await new Promise(r=>ws.onopen=r)
  ws.addEventListener('message',event=>{
    const msg=JSON.parse(event.data)
    if(msg.method!=='Runtime.consoleAPICalled') return
    const message=msg.params.args[0]?.value
    if(msg.params.type==='error')console.error(msg.params.args.map(a=>a.value).join(' '))
    if(typeof message==='string' && message.startsWith('[actor-test] ')) {
      phase=message.slice('[actor-test] '.length)
      console.log('  '+phase)
    }
  })
  let seq=0
  const send=(method,params={})=>new Promise((ok,fail)=>{
    const id=++seq
    const handler=e=>{
      const msg=JSON.parse(e.data)
      if(msg.id!==id)return
      ws.removeEventListener('message',handler)
      if(msg.error)fail(Error(msg.error.message))
      else if(msg.result.exceptionDetails)fail(Error(msg.result.exceptionDetails.exception.description))
      else ok(msg.result)
    }
    ws.addEventListener('message',handler)
    ws.send(JSON.stringify({id,method,params}))
  })
  await send('Network.enable')
  await send('Runtime.enable')
  await send('Network.setCacheDisabled',{cacheDisabled:true})
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
  async function page(mode){
    const url=base+mode
    await send('Page.navigate',{url})
    for(let i=0;i<400;i++){
      await wait(50)
      if(await evaluate('location.href==='+JSON.stringify(url)+'&&document.readyState==="complete"'))break
    }

  }
  if(suite){
    phase=suite
    const {check}=await import('./render-'+suite+'.mjs')
    const isolated=suite==='workers12'&&process.argv.includes('--isolated')
    await page(isolated?'delivery?isolated':'delivery')
    const input=suite==='workers12'?await (await import('./render-workers12.mjs')).fixture(isolated):
      suite==='geometry-grid13'?Object.fromEntries(fs.readFileSync(
        new URL('../../../docs/benchmarks/geometry-grid13.csv',import.meta.url),'utf8'
      ).trim().split(/\r?\n/).slice(1).map(row=>{
        const [,asset,,,,,,digest]=row.split(',')
        return [asset,digest]
      })):
      suite==='ownership13'?(await import('./render-ownership13.mjs')).fixture():
      suite==='blend13'?{normalized:process.argv.includes('--normalized')}:
      suite==='preview13'?{passes:process.argv.includes('--passes'),short:process.argv.includes('--smoke'),
        stable:process.argv.includes('--stable-preview'),replay:process.argv.includes('--preview-replay')}:
      suite==='combined13'?{profile:process.argv.includes('--profile'),compareBatches:process.argv.includes('--compare-batches'),
        sharedViewWork:process.argv.includes('--shared-view-work'),
        plainBatches:process.argv.includes('--plain-batches'),tints:process.argv.includes('--tint-batches'),
        count:process.argv.includes('--solo')?1:6,
        off:process.argv.find(arg=>arg.startsWith('--off='))?.slice(6)}:
      suite==='facial12'?(await import('./render-facial12.mjs')).fixture(process.argv.includes('--baseline11')):
      suite==='overdraw12'?Buffer.from(testGLB(0,0,{name:'card',alphaMode:'BLEND',pbrMetallicRoughness:{metallicFactor:0,baseColorFactor:[.45,.32,.24,.7]}})).toString('base64'):
      suite==='shadow12'?(await import('./render-shadow12.mjs')).fixture():
      ['video11','take12','take13'].includes(suite)?fs.readFileSync(new URL('./numbered11.webm',import.meta.url)).toString('base64'):
      ['material11','portrait13'].includes(suite)?Buffer.from(testGLB(0,0,{name:'face',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,baseColorFactor:[.45,.32,.24,1]}})).toString('base64'):
      suite==='attachments11'?Buffer.from(testGLB()).toString('base64'):
      suite==='video19'?fs.readFileSync(new URL('./frames019.webm',import.meta.url)).toString('base64'):
      suite==='stereo14'?Buffer.from(testGLB(.2,1,{name:'card',alphaMode:'BLEND',doubleSided:true,
        pbrMetallicRoughness:{baseColorFactor:[.55,.25,.08,.7],metallicFactor:0,roughnessFactor:.38}})).toString('base64'):
      (suite==='morph-cost'||suite==='shape-cache')&&process.argv.includes('--all-frames')?true:['deformation','replay13','ink14'].includes(suite)?Buffer.from(testGLB(.2,1)).toString('base64'):suite==='skins'?Buffer.from(testGLB(0,0,{name:'veil',alphaMode:'BLEND',
      pbrMetallicRoughness:{baseColorFactor:[.3,.5,1,.25]}})).toString('base64'):undefined
    const cpu=process.env.MAVERICK_CPU_PROFILE
    if(cpu){
      await send('Profiler.enable')
      await send('Profiler.start')
    }
    const shapes=fs.existsSync(resolve(process.env.MAVERICK_RENDERER_DIST??'dist/render3d','actor-shape-pass.js'))
    const args=suite==='ink14'?[input,process.argv.find(arg=>arg.startsWith('--ink-cost='))?.slice(11)]:
      suite==='stereo14'?[input,process.argv.includes('--delivery-size')?1920:192,process.argv.includes('--stereo-forward')?'forward':process.argv.includes('--stereo-reverse')?'reverse':null,angle,process.argv.includes('--precise-stereo'),process.argv.includes('--trace-stereo'),process.argv.includes('--buffered-stereo')]:
      suite==='density13'?[process.argv.includes('--pictures'),
      process.argv.includes('--time-native')?1:process.argv.includes('--time-half') ? 0.5 : null]:
      suite==='replay13'?[input,process.argv.includes('--offline-capture'),process.argv.includes('--trace-smoke'),angle]:
      suite==='portrait13'?[input,process.argv.includes('--baseline11')]:
      ['shadow13','joint13'].includes(suite)?[process.argv.includes('--baseline11')]:
      suite==='cost13'?[process.argv.includes('--smoke'),process.argv.includes('--enhanced'),
        process.argv.find(arg=>arg.startsWith('--clock='))?.slice(8)]:
      suite==='presentation12'?[!process.argv.includes('--diagnostic-control'),process.argv.includes('--trial12')]:
      suite==='basis'?[process.argv.includes('--native-only'),process.argv.includes('--brotli')]:
      suite==='room-transitions12'?[(await import('./room-character-trace.mjs')).roomCharacterTrace,
      JSON.parse(fs.readFileSync(resolve(process.env.MAVERICK_ROOT??'.','docs/tutorial/town/tiers/manifest.json'),'utf8')),
      process.argv.includes('--smoke')]:
      suite==='variants12'?[process.argv.includes('--baseline11'),process.argv.includes('--trial12')]:
      suite==='steady12'?[process.argv.includes('--characters'),process.argv.includes('--smoke'),process.argv.includes('--table')]:
      suite==='session11'?[process.argv.includes('--pair')]:
      suite==='readiness12'?[process.argv.includes('--reverse'),process.argv.includes('--smoke'),
        process.argv.includes('--trial12'),process.argv.includes('--overlap'),process.argv.includes('--early-depth'),
        process.argv.includes('--shadow-only'),process.argv.includes('--share-materials'),process.argv.includes('--matched-depth'),
        process.argv.includes('--handoff'),process.argv.includes('--lifetime'),process.argv.includes('--dual'),
        process.argv.includes('--uniforms'),process.argv.includes('--looks'),process.argv.includes('--integrated')]:
      suite==='celia-warm11'?[process.argv.includes('--reverse'),process.argv.includes('--trace-gl')]:
      suite==='speech11'?[!!process.env.MAVERICK_SPEECH_FIXTURE]:
      suite==='iris11'?[process.argv.includes('--pictures')]:
      suite==='parity19'?[process.argv.includes('--visual-only')]:
      suite==='portrait11'?[process.argv.includes('--baseline11')]:suite==='table-bounce'?[process.argv.includes('--baseline018'),process.argv.includes('--pictures'),process.argv.includes('--stability')]:
      suite==='independent19'?[process.argv.includes('--baseline018'),process.argv.includes('--shadows')]:suite==='morph-cost'?[!!input,null,shapes]:
      suite==='parts'||suite==='local-poses'?[shapes]:input===undefined?[]:[input]
    const report=await evaluate('('+check.toString()+')(...'+JSON.stringify(args)+')')
    if(suite==='replay13'&&process.argv.includes('--trace-smoke')){
      console.log(JSON.stringify(report))
      assert.deepEqual(report.frames.map(frame=>frame.index),[18,40,47,103,3084,3701,1192,213,1132])
      assert.deepEqual(report.frames.map(frame=>frame.count),[128,128,128,128,128,128,512,512,512])
      for(const frame of report.frames){
        assert.equal(frame.before,0,'Inputs changed before smoke at '+frame.index)
        assert.equal(frame.after,0,'Smoke changed at '+frame.index)
        assert.equal(frame.final,0,'Final image changed at '+frame.index)
      }
      return
    }
    if(suite==='density13'&&report.pictures){
      fs.mkdirSync('.artifacts/density13',{recursive:true})
      for(const [key,data] of Object.entries(report.pictures))
        fs.writeFileSync(resolve('.artifacts/density13',key+'.png'),Buffer.from(data.split(',')[1],'base64'))
      delete report.pictures
    }
    if(suite==='iris11'&&report.compared){
      const names=['webgl-open','webgl-blink','webgpu-open','webgpu-blink']
      if(report.images.length)fs.mkdirSync('.artifacts',{recursive:true})
      report.images.forEach((data,i)=>fs.writeFileSync(resolve('.artifacts','iris11-'+names[i]+'.png'),
        Buffer.from(data.split(',')[1],'base64')))
      delete report.images
    }
    if(cpu){
      const {profile}=await send('Profiler.stop')
      fs.writeFileSync(cpu,JSON.stringify(profile),{flag:'wx'})
      await send('Profiler.disable')
    }
    if(suite==='table-bounce'&&report.pictures){
      for(const name of Object.keys(report.pictures)){
        const png=report.pictures[name].split(',')[1]
        fs.writeFileSync(resolve('.artifacts','bounce-'+(args[2]?'11':args[0]?'0181':'019')+'-'+name+'.png'),Buffer.from(png,'base64'))
      }
      delete report.pictures
    }
    console.log(JSON.stringify(report))
  }
  if(lightGraph){
    const {checkLightGraph}=await import('./light-graph.mjs')
    await page('delivery')
    const {checkMaterials}=await import('./material-probe.js')
    await evaluate("(async()=>{ const {createDefaultContainer,write,VK_FORMAT_BC3_UNORM_BLOCK,VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK}=await import('/addons/libs/ktx-parse.module.js');await ("+checkMaterials.toString()+")({...await import('/dist/index.js'),...await import('/dist/gpu-texture.js')})})()")
    const rig=Buffer.from(testGLB(.2,1)).toString('base64')
    const report=await evaluate('('+checkLightGraph.toString()+')('+JSON.stringify(rig)+')')
    console.log('Lighting and shaders',JSON.stringify(report))
    const reflections=await evaluate('('+checkReflections.toString()+')('+JSON.stringify(reflectionFixture())+')')
    console.log('Reflected actors',reflections.map(r=>[r.mode,r.n,r.guestPositive.x,r.guestNegative.x]))
  }
  if(repeated){
    const {repeatedCast}=await import('./repeated-cast.mjs')
    await page('delivery')
    const veil=Buffer.from(testGLB(0,0,{name:'veil',alphaMode:'BLEND',pbrMetallicRoughness:{baseColorFactor:[.3,.5,1,.25]}})).toString('base64')
    const report=await evaluate('('+repeatedCast.toString()+')('+JSON.stringify(veil)+','+process.argv.includes('--reverse')+','+process.argv.includes('--no-readback')+')')
    assert.equal(report.tests.reduce((n,row)=>n+row.comparisons,0),58)
    console.log('Repeated actors',JSON.stringify(report))
  }
  if(delivery){
    phase='Exposure, frames and particle passes'
    await page('delivery')
    const report=await evaluate("import('/delivery.js').then(m=>m.verify()).catch(e=>({error:e.stack}))")
    console.log(report)
    assert.equal(report?.passed,true,report?.error)
  }
  if(interchange){
    phase='Blender interchange'
    await page('interchange')
    const report=await evaluate("import('/interchange.js').then(m=>m.verify())")
    console.log(JSON.stringify(report,null,2))
    assert.equal(report.length,3)
    for(const item of report)assert.ok(item.jointDriftMm<2,item.id+' joint drift '+item.jointDriftMm+' mm')
  }
  for(const mode of (!worker || worker==='baseline' ? ['', '?game'] : [])){
    phase='viewport '+(mode||'standalone')
    await page(mode)
    for(let i=0;i<400;i++){
      if(await evaluate("document.querySelector('#stats')?.textContent.includes('ready')"))break
      await wait(50)
    }
    if(!mode)assert.equal(await evaluate('('+checkPreparation.toString()+')()'),true)
    if(!mode){
      const rig=Buffer.from(testGLB(.7,.8)).toString('base64')
      const alphaRig=Buffer.from(testGLB(.7,.8,{alphaMode:'BLEND',pbrMetallicRoughness:{baseColorFactor:[1,.5,.2,.75]}})).toString('base64')
      const report=await evaluate('('+checkCameraPreparation.toString()+')('+JSON.stringify(alphaRig)+','+JSON.stringify(Buffer.from(texturedGLB()).toString('base64'))+')')
      console.log('Camera preparation',report)
      assert.equal(report.retry.linked,0)
      const reflections=await evaluate('('+checkReflections.toString()+')('+JSON.stringify(reflectionFixture())+')')
      console.log('Reflections',JSON.stringify(reflections))
      assert.equal(reflections.length,4)
      const pooled=await evaluate('('+checkReflections.toString()+')('+JSON.stringify(reflectionFixture())+',true)')
      assert.equal(pooled.length,4)
      const recovery=await evaluate('('+checkRecovery.toString()+')('+JSON.stringify(rig)+','+JSON.stringify(Buffer.from(texturedGLB()).toString('base64'))+')')
      console.log('Recovery',recovery)
      assert.equal(recovery.cycles,10)
      const isolation=await evaluate('('+checkPreviewIsolation.toString()+')()')
      console.log('Preview isolation',isolation)
      assert.equal(isolation.hashes.length,6)
    }
    const read=()=>evaluate("document.querySelector('#stats').textContent")
    const first=await read()
    assert.match(first,/ready/)
    let advancing=first
    for(let i=0;i<100 && advancing===first;i++){await wait(100); advancing=await read()}
    assert.notEqual(first,advancing)
    await evaluate("document.querySelector('#play').click();const slider=document.querySelector('#time');slider.value='120';slider.dispatchEvent(new Event('input'))")
    await wait(250)
    assert.match(await read(),/Frame 120 /)
    // Both modes use Maverick's shell and share the renderer loaded by the engine.
    for(const file of ['/engine.js','/dist/index.js','/three.module.js']){
      const count=await evaluate("performance.getEntriesByType('resource').filter(r=>new URL(r.name).pathname==="+JSON.stringify(file)+").length")
      assert.equal(count,1,file+' should load exactly once')
    }
    assert.equal(await evaluate("document.querySelectorAll('main canvas').length"),1)
    const hud=await evaluate(`new Promise(resolve=>requestAnimationFrame(()=>{
      const c=document.querySelector('#world'), gl=c.getContext('webgl2'), pixel=new Uint8Array(4)
      gl.readPixels(Math.floor(24*c.width/960),c.height-1-Math.floor(26*c.height/540),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      resolve(Array.from(pixel))
    }))`)
    if(mode)assert.ok(hud[1]>190 && hud[1]>hud[0]+25,'Missing teal HUD '+hud)
    console.log(mode||'standalone',await read(),hud)
    fs.writeFileSync('.artifacts/'+(mode?'game':'preview')+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'))
    if(!mode){
      console.log(await evaluate("import('/probe.js').then(m=>m.verify())"))
      console.log(await evaluate("import('/studio-optics.js').then(m=>m.verifyStudio())"))
    }
  }
  if(process.argv.includes('--actors')){
    const modeByWorker={verify:'?verify',game:'?game&verify',studio:'?verify&studio'}
    for(const mode of (modeByWorker[worker]?[modeByWorker[worker]]:[])){
      phase='actor verification '+mode
      console.log('Checking '+phase+(software?' (software WebGL)':''))
      await page(mode)
      for(let i=0;i<100&&!await evaluate('!!window.actorChecks');i++)await wait(50)
      const results=await evaluate('window.actorChecks')
      for(const id of ['rowan','amara']){
        const {png,...summary}=results[id]
        fs.writeFileSync('.artifacts/'+(mode.includes('game')?'game':mode.includes('studio')?'studio':'standalone')+'-'+id+'.png',Buffer.from(png,'base64'))
        console.log(mode,id,summary)
      }
      console.log('blend',results.blending)
      if(results.ms)console.log(mode,'median batched ms per animated frame',results.ms)
    }
    if(worker==='cast'){
    phase='two-character preview'
    console.log('Checking '+phase)
    // Keep the interactive cast check lightweight under software rendering;
    // shadows were checked in the full-size viewport and actor probes above.
    if(software) await send('Emulation.setDeviceMetricsOverride',{width:400,height:360,deviceScaleFactor:1,mobile:false})
    await page(software?'?cast=both&no-shadows':'?cast=both')
    for(let i=0;i<400;i++){
      if(await evaluate("document.querySelector('#stats').textContent.includes('102040 triangles')"))break
      await wait(80)
    }
    assert.match(await evaluate("document.querySelector('#stats').textContent"),/102040 triangles/)
    await evaluate("document.querySelector('#play').click();document.querySelector('#time').value=14;document.querySelector('#time').dispatchEvent(new Event('input'))")
    await wait(300)
    fs.writeFileSync('.artifacts/cast.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'))
    await evaluate("document.querySelector('#bones').click();document.querySelector('#mix').value=85;document.querySelector('#mix').dispatchEvent(new Event('input'))")
    await wait(250)
    assert.match(await evaluate("document.querySelector('#stats').textContent"),/51 draws/)
    fs.writeFileSync('.artifacts/bones.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'))
    }
  }
}, {timeout:suite==='crowd'?1800000:600000,phase:()=>phase})
