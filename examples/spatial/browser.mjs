import {loadingProbe} from './loading-probe.mjs'
import {emulateHeadset} from './headset.mjs'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import {preview} from 'vite'
import {output} from './build.mjs'

const tls=process.env.TOWN_CERT && {cert:fs.readFileSync(process.env.TOWN_CERT),key:fs.readFileSync(process.env.TOWN_KEY)}
const portal=process.argv.includes('--portal')
fs.mkdirSync(output,{recursive:true})
const server=await preview({configFile:false,root:path.dirname(output),build:{outDir:portal?path.resolve('docs/tutorial'):output},preview:{host:'127.0.0.1',port:0,https:tls}})
const origin=(tls?'https':'http')+'://127.0.0.1:'+server.httpServer.address().port
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'square-'))
const browser=spawn(process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ['--headless=new',...(process.platform==='win32'?['--edge-skip-compat-layer-relaunch']:[]),'--no-first-run','--no-proxy-server','--disable-background-networking',...(['1','hardware'].includes(process.env.MAVERICK_TEST_GPU)?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true})
let ws
try {
  const file=path.join(profile,'DevToolsActivePort')
  for(let i=0;i<100&&!fs.existsSync(file);i++)await sleep(100)
  const port=fs.readFileSync(file,'utf8').split('\n')[0].trim()
  const tab=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page')
  ws=new WebSocket(tab.webSocketDebuggerUrl)
  await once(ws,'open')
  let n=0
  const pending=new Map(),errors=[],requests=[]
  ws.onmessage=({data})=>{
    const {id,result,error,method,params}=JSON.parse(data)
    if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description)
    if(method==='Runtime.consoleAPICalled'&&params.type==='error')errors.push(params.args.map(x=>x.description||x.value).join(' '))
    if(method==='Network.requestWillBeSent')requests.push(params.request.url)
    pending.get(id)?.(result,error)
  }
  function send(method,params={}){
    return new Promise((ok,no)=>{
      const id=++n,t=setTimeout(()=>no(Error(method+' timeout')),180000)
      pending.set(id,(v,e)=>{clearTimeout(t);pending.delete(id);e?no(Error(e.message)):ok(v)})
      ws.send(JSON.stringify({id,method,params}))
    })
  }
  async function run(expression){
    const {result,exceptionDetails}=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
    if(exceptionDetails)throw Error(exceptionDetails.exception.description)
    return result.value
  }
  async function wait(condition){
    for(let i=0;i<90;i++){
      if(errors.length)throw Error(errors.join('\n'))
      if(await run(condition))return
      await sleep(300)
    }
    throw Error(condition+' '+await run("document.body.innerText.slice(0,300)"))
  }
  for(const domain of ['Page','Network','Runtime'])await send(domain+'.enable')
  const trials=process.argv.includes('--town-trials')
  const stereo=trials||process.argv.includes('--stereo')
  const captureReport=async()=>{
      const anchor=HTMLAnchorElement.prototype,click=anchor.click
      let url
      try{
        anchor.click=function(){url=this.href}
        document.getElementById('report').click()
      }finally{anchor.click=click}
      return (await fetch(url)).json()
  }
  if(stereo)await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+emulateHeadset.toString()+')()'})
  if(tls)await send('Security.setIgnoreCertificateErrors',{ignore:true})
  console.log((await send('Browser.getVersion')).product,origin)
  await send('Emulation.setDeviceMetricsOverride',{width:1120,height:720,deviceScaleFactor:1,mobile:false})
  async function visit(name,ready){
    requests.length=0
    await send('Page.navigate',{url:origin+'/'+name+'/?qa'})
    await sleep(500)
    await wait(ready)
    await sleep(700)
    if(['circus','kungfu','office'].includes(name)){
      await wait("!!document.querySelector('[data-maverick-shell] dialog')")
      const applied=await run(`(()=>{
        const shell=document.querySelector('[data-maverick-shell]')
        shell.querySelector('[aria-label="Graphics settings"]').click()
        const d=shell.querySelector('dialog')
        function change(label,value){
          const input=d.querySelector('select[aria-label="'+label+'"]')
          input.value=value
          input.dispatchEvent(new Event('change'))
        }
        change('Brightness','115')
        const office=location.pathname.startsWith('/office/')
        if(office){
          const canvas=shell.querySelector('canvas')
          const original=canvas.getBoundingClientRect()
          const profile=d.querySelector('select[aria-label="Preview quality"]')
          profile.focus()
          for(const [mode,scale] of [['performance',.65],['balanced',.8],['quality',1],['auto',1]]){
            change('Render scale',String(scale))
            change('Preview quality',mode)
            const rect=canvas.getBoundingClientRect()
            if(Math.abs(canvas.width-original.width*Math.min(2,devicePixelRatio)*scale)>1||
              document.activeElement!==profile||rect.width!==original.width||rect.height!==original.height)
              throw Error('Office profile changed focus or input bounds '+mode)
          }
        }
        change('Render scale','0.65')
        if(office){change('Shadows','false');change('Shading','realistic')}
        else change('Pixel filtering','auto')
        const result=d.open&&shell.querySelector('[data-surface]').style.filter.includes('115')
        const storage='maverick.graphics.'+location.pathname.split('/')[1]
        const saved=JSON.parse(localStorage.getItem(storage))
        d.querySelector('[aria-label="Reset graphics"]').click()
        const reset=JSON.parse(localStorage.getItem(storage))
        d.close()
        return result&&saved.brightness===115&&reset.brightness===100&&saved.scale===.65&&reset.scale===1&&
          (office?saved.profile==='auto'&&reset.profile==='manual'&&saved.shading==='realistic'&&!saved.shadows&&reset.shadows&&reset.shading==='anime':
          saved.filter==='auto'&&reset.filter==='pixelated')
      })()`)
      assert.equal(applied,true)
    }
    const {data}=await send('Page.captureScreenshot')
    fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(data,'base64'))
    assert.deepEqual(errors,[])
    if(['office','town','cinema'].includes(name)){
      const url=origin+(portal?'/models/celia.glb.gz':'/'+name+'/celia.glb')
      assert.equal(requests.filter(u=>u===url).length,1,name+' Celia download')
    }
    if(process.argv.includes('--exports')){
      const report=path.join(output,'inventory.json')
      const inventory=JSON.parse(fs.readFileSync(report))
      const files=inventory[name].files.map(f=>f.file)
      const assets=requests.filter(u=>/^https?:/.test(u)&&u!==origin+'/favicon.ico').map(u=>{
        const url=new URL(u)
        assert.equal(url.origin,origin)
        assert.ok(url.pathname.startsWith('/'+name+'/'),url.pathname)
        const file=url.pathname.slice(name.length+2)||'index.html'
        assert.ok(files.includes(file),file)
        return file
      })
      if(['office','town','cinema'].includes(name))for(const f of ['amara.glb','celia.glb','rowan.glb'])assert.ok(assets.includes(f),name+' '+f)
      inventory[name].requests=[...new Set(assets)]
      fs.writeFileSync(report,JSON.stringify(inventory,null,2))
    }
    console.log(name,requests.filter(s=>s.startsWith(origin)).length,'requests')
  }
  if(process.argv.includes('--lessons')){
    assert.ok(portal,'Use --portal --lessons')
    const {checkLessons}=await import('./lesson-browser.mjs')
    await checkLessons({visit,send,run,wait,errors})
  }else {
  if(process.argv.includes('--exports')){
    for(const name of ['circus','kungfu'])await visit(name,"document.querySelector('#game-root canvas')?.getContext('webgl2')?.drawingBufferWidth>0 && !document.querySelector('[data-maverick-loading]')")
    await send('Page.navigate',{url:origin+'/circus/test/stage-smoke.html?stage=2'})
    await wait("!!document.querySelector('#root canvas')?.getContext('webgl2')?.drawingBufferWidth")
    assert.deepEqual(errors,[])
    await visit('office',"document.querySelector('#status')?.textContent.includes('gold marker') && !document.querySelector('[data-maverick-loading]')")
  }
  if(portal){
    await send('Page.navigate',{url:origin+'/examples'})
    await wait("document.querySelectorAll('article.showcase-card').length===11")
    console.log('Managed launch and scene recovery',await run('('+loadingProbe.toString()+')()'))
    assert.deepEqual(errors,[])
  }
  if(portal&&!process.argv.includes('--loading')){
    for(const [id,name] of [['controller','controller'],['office-3d','office'],['vr-town','town'],['cinema-study','cinema']]){
      assert.equal(await run("document.querySelector('#"+id+" a').href"),origin+'/'+name+'/')
      await wait("document.querySelector('#"+id+" img').naturalWidth>0")
    }
    await visit('office',"document.querySelector('#status')?.textContent.includes('gold marker') && !document.querySelector('[data-maverick-loading]')")
  }
  if(!process.argv.includes('--loading')&&(process.argv.includes('--cinema')||portal||process.argv.includes('--exports'))){
    await visit('cinema',"document.querySelector('canvas')?.dataset.ready==='yes'")
    if(!process.argv.includes('--exports')){
    // A non-manual profile must still share one evaluated frame across panels and captures.
    await run(`(()=>{
      const shell=document.querySelector('[data-maverick-shell]')
      shell.querySelector('[aria-label="Graphics settings"]').click()
      const dialog=shell.querySelector('dialog')
      const profile=dialog.querySelector('select[aria-label="Preview quality"]')
      profile.value='auto'
      profile.dispatchEvent(new Event('change'))
      if(profile.value!=='auto')throw Error('Auto profile unavailable')
      dialog.close()
    })()`)
    const result=await run('probe()')
    console.log(result)
    console.log(await run('finishProbe()'))
    console.log(await run('captureProbe()'))
    assert.deepEqual(errors,[])
    const photo=await send('Page.captureScreenshot')
    fs.writeFileSync(path.join(output,'dusk.png'),Buffer.from(photo.data,'base64'))
    const bounds=await run("document.querySelector('canvas').getBoundingClientRect().toJSON()")
    const card=await send('Page.captureScreenshot',{clip:{x:bounds.x,y:bounds.y,width:bounds.width,height:bounds.height,scale:.72}})
    fs.writeFileSync(path.join(output,'cinema-preview.png'),Buffer.from(card.data,'base64'))
    assert.equal(await run("document.getElementById('listenerModel').value"),'celia')
    for(const id of ['amara','celia']){
      await run(`(()=>{const menu=document.getElementById('listenerModel');menu.value='${id}';menu.dispatchEvent(new Event('change'))})()`)
      assert.deepEqual(errors,[])
    }
    assert.deepEqual(result,{order:true,look:true,seek:true,same:true,cut:'close',override:'reaction'})
    }
  }
  if(!process.argv.includes('--cinema')&&!process.argv.includes('--loading')){
  await visit('town',"Number(document.querySelector('canvas')?.dataset.draws)>0")
  assert(await run('isSecureContext'))
  if(trials){
    await wait("!document.getElementById('enter').disabled")
    const counts=[0,1,3,9,3,3]
    for(const [i,count] of counts.entries()){
      await run("document.getElementById('quality').value='direct';document.getElementById('trialEffects').value='"+(i===4?'off':'on')+"';document.getElementById('trialShadows').value='"+(i===5?'off':'on')+"'")
      await run("delete stereo.eyes;document.getElementById('trial').value='"+count+"';document.getElementById('enter').click()")
      await wait('!!stereo.eyes&&stereo.frames>=8')
      await run("document.getElementById('enter').click()")
      await wait("document.getElementById('enter').textContent==='Enter VR'")
    }
    const result=await run('('+captureReport+')()')
    const settings=result.sessions.map(s=>s.changes[0])
    assert.deepEqual(settings.map(c=>c.initialActors),counts)
    assert.deepEqual(settings.map(c=>c.submittedClips),counts)
    assert.equal(settings[0].sourceSkinnedTriangles,0)
    assert.ok(settings.slice(0,4).every((c,i)=>!i||c.sourceSkinnedTriangles>settings[i-1].sourceSkinnedTriangles))
    assert.ok(settings.every(c=>c.metrics.cpuMs.count>=6&&c.eyes.length===2))
    assert.deepEqual(errors,[])
    assert.deepEqual(settings.map(c=>c.trialEffects),[true,true,true,true,false,true])
    assert.deepEqual(settings.map(c=>c.shadows),[true,true,true,true,true,false])
    assert.equal(settings[4].effect,'off')
    for(const session of result.sessions){
      const segment=session.changes[0]
      assert.equal(segment.motionSamples+segment.reusedSamples,session.drawn*segment.initialActors)
      assert.equal(segment.headMotion,'live')
      assert.equal(session.aggregate.intervalMs.count,session.drawn-1)
      assert.equal(session.completed,true)
    }
    console.log('Town comparison',settings.map(c=>[c.initialActors,c.sourceSkinnedTriangles]))
  }else{
  if(stereo){
    await wait("!document.getElementById('enter').disabled")
    assert.equal(await run("document.getElementById('quality').value"),'auto')
    for(const value of ['1','.8','.65','1.25','direct','auto']){
      await run("delete stereo.eyes; document.getElementById('quality').value='"+value+"'; document.getElementById('enter').click()")
      await wait('!!window.stereo?.eyes')
      const result=await run('stereo')
      console.log(value,result)
      assert.equal(result.error,0)
      assert.ok(result.eyes.every(colors=>colors>100))
      assert.ok(result.widths.includes(Math.round(256*(Number(value)||1))))
      if(Number(value)>=1){
        assert.ok(result.fxaaEyes>=2,'FXAA presented both eyes')
        assert.equal(result.resolvedEye,false,'No multisample eye target')
        assert.equal(await run("document.querySelector('canvas').dataset.aa"),'fxaa')
      }
      if(value==='1'){
        await run("document.getElementById('board').click()")
        const expect=async(key,text)=>wait("document.querySelector('canvas').dataset."+key+"==='"+text+"'")
        await expect('menu','true')
        await run("switchInput('none')")
        await expect('tracking','No input source · Wake a controller')
        await run("switchInput('hand')")
        await expect('controllers','0')
        await expect('hands','1')
        await run("stereo.pinch=true")
        await expect('weather','rain')
        await run("stereo.lost=true")
        await expect('tracking','Tracking lost · Move hands into view')
        await run("stereo.pinch=false;stereo.lost=false")
        await expect('hands','1')
        await run("switchInput('controller')")
        await expect('hands','0')
        await expect('controllers','2')
        for(const [row,column,key,text] of [
          [0,0,'weather','snow'],[0,1,'style','cel'],[0,1,'style','anime'],
          [2,1,'people','4'],[2,0,'people','3'],[1,0,'effect','ripple'],
          [3,1,'aa','fxaa'],[3,1,'aa','none'],[0,1,'style','realistic'],[1,1,'menu','false']
        ]){
          await run('aimAtPanel('+row+','+column+')')
          await expect(key,text)
          // The menu label changes synchronously. Let the headset present
          // the selected preset before another simulated click can replace it.
          if(key==='aa'){
            const selectedAt=await run('stereo.frames')
            await wait('stereo.frames>'+selectedAt)
          }
        }
        for(const style of ['cel','realistic']){
          await run(`(() => {
            const select=document.querySelector('select[aria-label="Shading"]')
            select.value='${style}'
            select.dispatchEvent(new Event('change'))
          })()`)
          await expect('style',style)
        }
        assert.equal(await run("document.getElementById('enter').textContent"),'Exit VR')
      }
      await run("document.getElementById('enter').click()")
      await wait("document.getElementById('enter').textContent==='Enter VR'")
    }
  }
  const clip={x:0,y:66,width:1120,height:526,scale:.65}
  fs.writeFileSync(path.join(output,'gallery.png'),Buffer.from((await send('Page.captureScreenshot',{clip})).data,'base64'))
  const fire=async(i,down=true)=>{
    const target=['local0','ball','pad1'][i]
    await wait(`(()=>{const c=document.querySelector('canvas')
      if(JSON.parse(c.dataset.targets)[${i}]!=='${target}')return false
    const [clientX,clientY]=JSON.parse(c.dataset.points)[${i}]
    const ev={clientX,clientY,pointerId:1}
    c.setPointerCapture=()=>{}
    c.onpointerdown(ev)
    if(!${down})c.onpointerup(ev)
    return true
    })()`)
    return run("document.querySelector('#note').textContent")
  }
  const focus="document.querySelector('canvas').dataset.focus"
  await run(`(()=>{
    const c=document.querySelector('canvas'),[clientX,clientY]=JSON.parse(c.dataset.points)[1]
    c.dispatchEvent(new PointerEvent('pointermove',{clientX,clientY}))
  })()`)
  await wait(focus+"==='[\"ball\"]'")
  await run("document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerleave'))")
  await wait(focus+"==='[]'")
  console.log('Desktop hover selected the visible ball and cleared on exit')
  assert.equal(await fire(0,false),'Hello!')
  await wait("document.querySelector('canvas').dataset.waving==='1'")
  await send('Page.captureScreenshot').then(r=>fs.writeFileSync(path.join(output,'wave.png'),Buffer.from(r.data,'base64')))
  assert.equal(await fire(1),'Release to drop')
  await wait("document.querySelector('canvas').dataset.held==='true'")
  await run("document.querySelector('canvas').onpointerup()")
  await wait("document.querySelector('canvas').dataset.held==='false'")
  assert.match(await fire(2,false),/Moved/)
  await wait("document.querySelector('canvas').dataset.pad==='1'")
  console.log('Desktop wave, pickup, release and teleport passed')
  if(stereo){
    // Stop callbacks after both eyes have drawn, then verify a fresh entry
    // that never receives a frame. The report must distinguish these cases.
    await run("delete stereo.eyes;document.getElementById('enter').click()")
    await wait('!!stereo.eyes')
    await run("setHeadsetVisibility('hidden')")
    await sleep(10500)
    assert.equal(await run("document.getElementById('enter').textContent"),'Exit VR')
    await run("setHeadsetVisibility('visible');stereo.resumedAt=stereo.frames")
    await wait("stereo.frames>=stereo.resumedAt+3")
    await run("stereo.stall=true")
    const recovered="document.getElementById('note').textContent.includes('No tracked frame') && document.getElementById('enter').textContent==='Enter VR'"
    await wait(recovered)
    await run("document.getElementById('enter').click()")
    await wait("document.getElementById('enter').textContent==='Exit VR'")
    await wait(recovered)
    // An unresolved reference space must not be reported as a tracking failure.
    await run("stereo.stall=false;stereo.holdSpace=true;document.getElementById('enter').click()")
    await wait("typeof window.resumeSpace==='function'")
    await wait("document.getElementById('note').textContent.includes('VR setup timed out') && document.getElementById('enter').textContent==='Enter VR'")
    await run("stereo.holdSpace=false;resumeSpace()")
    assert.equal(await run("document.getElementById('enter').textContent"),'Enter VR')
    assert.deepEqual(errors,[])
    console.log('Missing XR frames returned to desktop with a diagnostic')
    const report=await run(`(async()=>{
      const button=document.getElementById('enter')
      navigator.xr.requestSession=async()=>{throw Error('Permission declined')}
      await button.onclick()
      return (${captureReport})()
    })()`)
    if(!portal||report.assetSHA256){
      assert.deepEqual(Object.keys(report.assetSHA256).sort(),['amara.glb','celia.glb','rowan.glb'])
      for(const hash of Object.values(report.assetSHA256))assert.match(hash,/^[0-9a-f]{64}$/)
      for(const session of report.sessions.slice(0,5))for(const segment of session.changes){
        assert.equal(segment.capabilities.backend,'webgl2')
        assert.deepEqual(segment.eyes.map(v=>v.eye),['left','right'])
        assert.ok(segment.eyes.every(v=>v.width===256&&v.renderWidth===Math.round(256*segment.scale)))
        assert.ok(segment.sourceSkinnedTriangles>0)
        assert.equal(segment.metrics.cpuMs.count,segment.drawn-1)
      }
    }
    assert.equal(report.sessions.length,10)
    const [full,balanced,light,sharp,direct,automatic,interrupted,stalled,setup,denied]=report.sessions
    assert.ok(automatic.drawn>0&&automatic.changes.length&&automatic.changes.every(c=>c.direct&&c.scale===1&&c.level))
    assert.equal(full.aggregate.intervalMs.count,full.drawn-1)
    assert.ok(automatic.changes.every(c=>c.targetMs===1000/90&&c.reason&&c.eyes.length===2))
    assert.equal(automatic.completed,true)
    assert.deepEqual(full.changes.map(c=>c.preset),['1','1.25','direct'])
    assert.deepEqual([full,balanced,light,sharp,direct].map(s=>s.changes[0].scale),[1,.8,.65,1.25,1])
    for(const session of report.sessions.slice(0,5)){
      assert.equal(session.error,undefined)
      assert(session.readyMs>=0&&session.firstDrawMs>=session.readyMs)
      assert.equal(session.drawn,session.changes.reduce((n,c)=>n+c.drawn,0))
      assert(session.changes.every(c=>c.drawn>0),JSON.stringify(session.changes))
    }
    assert(Object.keys(full.changes[0].frames).some(key=>key.endsWith('@90')))
    assert.equal(direct.changes[0].direct,true)
    assert.match(interrupted.error,/No tracked frame/)
    assert(interrupted.drawn>0)
    assert.equal(stalled.drawn,0)
    assert.match(stalled.error,/No tracked frame/)
    assert.equal(interrupted.failedPhase,'drawing')
    assert.equal(stalled.failedPhase,'first-frame')
    assert.equal(stalled.firstDrawMs,undefined)
    assert.equal(setup.failedPhase,'setup')
    assert.equal(setup.readyMs,undefined)
    assert.equal(setup.drawn,0)
    assert.equal(denied.failedPhase,'request')
    assert.equal(denied.error,'Permission declined')
    assert.equal(denied.failedPreset,denied.preset)
    assert.equal(denied.drawn,0)
    assert.deepEqual(denied.changes,[])
    assert(await run("!document.getElementById('quality').disabled && !document.getElementById('enter').disabled"))
    console.log('Town timing download separated six settings, live changes, stalls and rejected entry')
  }
  }
  }
  }
}finally{if(ws?.readyState===1)ws.send(JSON.stringify({id:2147483647,method:'Browser.close'}));
  ws?.close();browser.kill();await server.close()}
