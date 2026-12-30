import {withTestBrowser} from '../../tools/qa/with-test-browser.mjs'
import {loadingProbe} from './loading-probe.mjs'
import {emulateHeadset} from './headset.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import {preview} from 'vite'
import {output} from './build.mjs'

const tls=process.env.TOWN_CERT && {cert:fs.readFileSync(process.env.TOWN_CERT),key:fs.readFileSync(process.env.TOWN_KEY)}
const portal=process.argv.includes('--portal')
fs.mkdirSync(output,{recursive:true})
const server=await preview({configFile:false,root:path.dirname(output),build:{outDir:portal?path.resolve('docs/tutorial'):output},preview:{host:'127.0.0.1',port:0,https:tls}})
const origin=(tls?'https':'http')+'://127.0.0.1:'+server.httpServer.address().port
await withTestBrowser(server,
  ['--headless=new',...(process.platform==='win32'?['--edge-skip-compat-layer-relaunch']:[]),'--no-first-run','--no-proxy-server','--disable-background-networking',...(['1','hardware'].includes(process.env.MAVERICK_TEST_GPU)?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--remote-debugging-port=0'],async(profile,track)=>{
  const file=path.join(profile,'DevToolsActivePort')
  for(let i=0;i<100&&!fs.existsSync(file);i++)await sleep(100)
  const port=fs.readFileSync(file,'utf8').split('\n')[0].trim()
  const tab=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page')
  const ws=track(new WebSocket(tab.webSocketDebuggerUrl))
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
  const originalTrial=trials&&process.argv.includes('--original')
  const device=process.argv.includes('--device-score')
  const townOnly=device||trials||process.argv.includes('--detail')||process.argv.includes('--town-only')
  const stereo=device||trials||process.argv.includes('--stereo')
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
  if(townOnly)await send('Page.addScriptToEvaluateOnNewDocument',{source:`{
    if(!${stereo})Object.defineProperty(navigator,'xr',{value:{isSessionSupported:async()=>false}})
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,options){
      if(type==='webgl2'&&this===document.querySelector('canvas')&&!window.firstTownContext)
        window.firstTownContext={aa:options?.antialias,xr:!!options?.xrCompatible}
      return get.apply(this,arguments)
    }
  }`})
  if(tls)await send('Security.setIgnoreCertificateErrors',{ignore:true})
  console.log((await send('Browser.getVersion')).product,origin)
  await send('Emulation.setDeviceMetricsOverride',{width:1120,height:720,deviceScaleFactor:1,mobile:false})
  if(process.argv.includes('--stereo')&&townOnly&&!originalTrial){
    // Enter while the close desktop camera's upgrade is still queued. Hold
    // the reference space so no headset frame can request a different tier.
    const script=await send('Page.addScriptToEvaluateOnNewDocument',{source:`
      addEventListener('DOMContentLoaded',()=>{
        stereo.holdSpace=true
        document.getElementById('closeUp').checked=true
        const canvas=document.querySelector('canvas')
        const observer=new MutationObserver(()=>{
          if(!canvas.dataset.draws)return
          observer.disconnect()
          document.getElementById('enter').click()
        })
        observer.observe(canvas,{attributes:true,attributeFilter:['data-draws']})
      })`})
    await send('Page.navigate',{url:origin+'/town/?qa'})
    await wait("typeof window.resumeSpace==='function'")
    await sleep(600)
    assert.equal(await run("document.querySelector('canvas').dataset.following"),'true')
    assert.deepEqual(requests.filter(u=>u.includes('/tiers/')&&u.endsWith('.glb')),
      [origin+'/town/tiers/celia-leung.crowd.glb'],'Desktop upgrade leaked into XR setup')
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier})
    // Unload the held session before clearing requests for the normal visit.
    await send('Page.navigate',{url:'about:blank'})
    await wait("location.href==='about:blank'")
    // Restore a cold visit in this test's temporary profile and loopback origin.
    await send('Storage.clearDataForOrigin',{origin,storageTypes:'cache_storage'})
  }
  async function visit(name,ready){
    requests.length=0
    await send('Page.navigate',{url:origin+'/'+name+(originalTrial&&name==='town'?'/?models=original':'/?qa')})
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
      if(name==='town'&&townOnly)
        assert.deepEqual(await run('window.firstTownContext'),{aa:!stereo,xr:stereo})
      const url=origin+(portal?'/models/celia.glb.gz':'/'+name+'/celia.glb')
      assert.equal(requests.filter(u=>u===url).length,name==='town'&&!originalTrial?0:1,name+' original Celia download')
      if(name==='town'&&!originalTrial){
        const tiers=requests.filter(u=>u.includes('/tiers/')&&u.endsWith('.glb'))
        assert.equal(tiers[0],origin+'/town/tiers/celia-leung.crowd.glb')
        assert.ok(!tiers.some(u=>u.includes('cinematic')))
      }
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
      if(['office','town','cinema'].includes(name))for(const f of ['amara.glb',name==='town'?'tiers/celia-leung.crowd.glb':'celia.glb','rowan.glb'])assert.ok(assets.includes(f),name+' '+f)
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
  if(portal&&!townOnly){
    await send('Page.navigate',{url:origin+'/examples'})
    await wait("document.querySelectorAll('article.showcase-card').length===12")
    console.log('Managed launch and scene recovery',await run('('+loadingProbe.toString()+')()'))
    assert.deepEqual(errors,[])
  }
  if(portal&&!townOnly&&!process.argv.includes('--loading')){
    for(const [id,name] of [['controller','controller'],['office-3d','office'],['vr-town','town'],['signal-run','signal-run'],['cinema-study','cinema']]){
      assert.equal(await run("document.querySelector('#"+id+" a').href"),origin+'/'+name+'/')
      await wait("document.querySelector('#"+id+" img').naturalWidth>0")
    }
    requests.length=0
    await send('Page.navigate',{url:origin+'/signal-run/'})
    const hud="document.querySelector('#signal-run')?.dataset"
    const vr="document.querySelector('#room-vr')"
    await wait(hud+"?.step==='0' && !document.querySelector('[data-maverick-loading]')")
    async function cue(code,step){
      const key=code==='Space'?' ':code.slice(-1).toLowerCase()
      const event={code,key,windowsVirtualKeyCode:key.toUpperCase().charCodeAt(0)}
      await send('Input.dispatchKeyEvent',{type:'keyDown',...event})
      await wait(hud+".step==='"+step+"'")
      await send('Input.dispatchKeyEvent',{type:'keyUp',...event})
      await wait(hud+".held===''")
    }
    await cue('KeyD',1)
    await cue('KeyW',2)
    await cue('Space',3)
    if(stereo){
      await wait(vr+" && !"+vr+".hidden")
      // Simulate a headset browser discarding unsupported dynamic viewport units.
      await run(`(()=>{
        const host=document.querySelector('#game-root')
        host.style.removeProperty('height')
        const sheet=document.querySelector('style').sheet
        for(let i=sheet.cssRules.length-1;i>=0;i--){
          const rule=sheet.cssRules[i]
          if(rule.conditionText?.includes('dvh'))sheet.deleteRule(i)
          else if(rule.style?.height.includes('dvh'))rule.style.removeProperty('height')
        }
      })()`)
      await wait(`(()=>{
        const button=document.querySelector('#room-vr'),rect=button.getBoundingClientRect()
        const canvas=document.querySelector('#game-root canvas').getBoundingClientRect()
        return canvas.height>200&&rect.top>=0&&rect.bottom<=innerHeight&&
          document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)===button
      })()`)
      await run("stereo.initialVisibility='visible-blurred';"+vr+".click()")
      await wait(vr+".textContent==='Exit VR' && stereo.eyes?.length===2")
      assert.ok(await run("stereo.error===0 && stereo.eyes.every(count=>count>1)"))
      await run("delete stereo.initialVisibility;setHeadsetVisibility('visible');stereo.focusedAt=stereo.frames")
      await wait("stereo.frames>=stereo.focusedAt+3")
      await run(vr+".click()")
      await wait(vr+".textContent==='Enter VR'")
      await run("stereo.stall=true;"+vr+".click()")
      await wait("document.querySelector('#room-backend').textContent.includes('No stereo frame')")
      await run("stereo.stall=false")
      await wait(vr+".textContent==='Enter VR'")
    }
    assert.equal(await run(hud+".checkpoint"),'3')
    await cue('KeyA',4)
    await cue('KeyS',5)
    await cue('Space',6)
    await cue('Space',0)
    assert.equal(await run('scrollY'),0)
    assert.equal(new Set(requests.filter(url=>url.startsWith(origin+'/signal-run/models/')&&url.endsWith('.glb'))).size,2)
    assert.deepEqual(requests.filter(url=>/^https?:/.test(url)&&!url.startsWith(origin+'/signal-run/')&&url!==origin+'/favicon.ico'),[])
    assert.deepEqual(errors,[])
    console.log('Signal Run completed and restarted',stereo?'with stereo entry and desktop return':'on desktop')
    await visit('office',"document.querySelector('#status')?.textContent.includes('gold marker') && !document.querySelector('[data-maverick-loading]')")
    const {checkShowcase}=await import('./showcase-browser.mjs')
    await checkShowcase({send,run,wait,origin,errors})
  }
  if(!townOnly&&!process.argv.includes('--loading')&&(process.argv.includes('--cinema')||portal||process.argv.includes('--exports'))){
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
  if(device){
    await run(`document.querySelector('[aria-label="Graphics settings"]').click()`)
    const start=label=>run(`document.querySelector('dialog [aria-label="${label}"]').click()`)
    for(const label of ['Test device','Test in VR']){
      await start(label)
      await wait(`!!document.querySelector('dialog [aria-label="Cancel test"]')`)
      await wait(`!document.querySelector('dialog [aria-label="Cancel test"]')`)
      const text=await run("document.querySelector('dialog fieldset:last-of-type').innerText")
      console.log(text)
      assert.match(text,label==='Test device'?/Screen · \d+ × \d+ · 60 Hz/:/VR framebuffer · 512 × 256 · 90 Hz/)
      const current=text.slice(text.lastIndexOf(label))
      for(const name of ['CPU','Graphics','Memory'])assert.ok(current.includes(name+' · '))
      await run("document.querySelector('dialog fieldset:last-of-type').scrollIntoView({block:'center'})")
      const shot=await send('Page.captureScreenshot')
      fs.writeFileSync(path.join(output,label==='Test device'?'device-screen.png':'device-stereo.png'),Buffer.from(shot.data,'base64'))
    }
    assert.ok(await run('stereo.eyes.length===2 && stereo.eyes.every(value=>value>1)'))
    await run("document.querySelector('dialog').close()")
    await run("document.getElementById('right').click()")
    await wait("document.querySelector('canvas').dataset.targets!==undefined")
    assert.deepEqual(errors,[])
  }else if(process.argv.includes('--detail')){
    const data="document.querySelector('canvas').dataset"
    assert.ok(Number(await run(data+'.boardClearance'))>0,'Town Hall sign can obstruct the follow camera')
    await wait(data+".targets && JSON.parse("+data+".targets)[3]==='board'")
    const [x,y]=await run("JSON.parse("+data+".points)[3]")
    for(const type of ['mousePressed','mouseReleased'])
      await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})
    await wait(data+".menu==='true'")
    await run("document.getElementById('board').click()")
    await wait(data+".menu==='false'")
    await wait(data+".basketShadows==='3'")
    for(const enabled of [false,true]){
      await run(`(()=>{
        document.querySelector('[data-maverick-shell] [aria-label="Graphics settings"]').click()
        const shadows=document.querySelector('dialog select[aria-label="Shadows"]')
        shadows.value='${enabled}'
        shadows.dispatchEvent(new Event('change'))
        shadows.closest('dialog').close()
      })()`)
      await wait(data+".basketShadows==='"+(enabled?3:0)+"'")
    }
    await run("document.getElementById('closeUp').click()")
    await wait(data+".following==='true'")
    await run(`(()=>{
      const c=document.querySelector('canvas'),r=c.getBoundingClientRect()
      c.dispatchEvent(new PointerEvent('pointermove',{clientX:r.x+r.width/2,clientY:r.y+r.height*.6}))
    })()`)
    await wait(data+".focus==='[0]'")
    assert.equal(await run(data+'.celiaTop'),'undefined','Hover replaced the authored outfit')
    await run("document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerleave'))")
    await run("document.getElementById('portrait').click()")
    await wait("document.querySelector('canvas').dataset.portrait==='balanced'")
    // Pick the displayed walker after the stream switches and before the
    // next animation frame draws the replacement.
    await run(`(()=>{
      const detail=document.getElementById('detail')
      const observer=new MutationObserver(()=>{
        if(!detail.textContent.includes(' · rts · '))return
        observer.disconnect()
        const c=document.querySelector('canvas'),r=c.getBoundingClientRect()
        const e={pointerId:1,clientX:r.x+r.width/2,clientY:r.y+r.height*.6}
        c.setPointerCapture=()=>{}
        c.onpointerdown(e)
        c.onpointerup(e)
        delete c.setPointerCapture
        window.swapNote=document.getElementById('note').textContent
      })
      observer.observe(detail,{childList:true})
    })()`)
    for(let pass=0;pass<3;pass++){
      for(const mode of ['performance','quality']){
        await run(`(()=>{
          const shell=document.querySelector('[data-maverick-shell]')
          shell.querySelector('[aria-label="Graphics settings"]').click()
          const dialog=shell.querySelector('dialog')
          const profile=dialog.querySelector('select[aria-label="Preview quality"]')
          profile.value='${mode}'
          profile.dispatchEvent(new Event('change'))
          dialog.close()
        })()`)
        await wait("document.getElementById('detail').textContent.includes(' · "+(mode==='performance'?'rts':'gameplay')+" · ')")
        if(pass===0&&mode==='performance'){
          assert.equal(await run('window.swapNote'),'Hello!','Visible walker lost during detail change')
          await run("document.getElementById('closeUp').click()")
          await wait(data+".following==='false'")
        }
        await run('new Promise(resolve=>requestAnimationFrame(()=>resolve(true)))')
        const report=await run('('+captureReport+')()')
        assert.equal(report.characterQuality.at(-1).profile,mode)
        assert.ok(report.characterQuality.at(-1).actors.length)
        const model=report.adaptive
        assert.equal(model.residency.entries,1)
        assert.equal(model.residency.references,1)
        assert.ok(model.history.every(h=>h.overlap<=40*1024**2))
      }
    }
    for(const tier of ['crowd','rts','gameplay'])
      assert.equal(requests.filter(u=>u.endsWith('celia-leung.'+tier+'.glb')).length,1)
    assert.ok(!requests.some(u=>u.includes('cinematic.glb')))
    requests.length=0
    await run("document.getElementById('portrait').click()")
    await wait("document.querySelector('canvas').dataset.portrait==='original'")
    await run("document.querySelector('#modelLink').click()")
    await wait("location.search==='?models=original' && Number(document.querySelector('canvas')?.dataset.draws)>0")
    assert.equal(requests.filter(u=>/\/celia\.glb(\.gz)?$/.test(u)).length,1)
    assert.ok(!requests.some(u=>u.includes('/tiers/')))
    assert.deepEqual(errors,[])
    console.log('Three adaptive cycles, warm reuse, memory limits and original-only comparison passed')
  }else if(trials){
    await wait("!document.getElementById('enter').disabled")
    const counts=[0,1,3,6,9,3,3]
    for(const [i,count] of counts.entries()){
      await run("document.getElementById('quality').value='direct';document.getElementById('trialEffects').value='"+(i===5?'off':'on')+"';document.getElementById('trialShadows').value='"+(i===6?'off':'on')+"'")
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
    assert.ok(settings.slice(0,5).every((c,i)=>!i||c.sourceSkinnedTriangles>settings[i-1].sourceSkinnedTriangles))
    assert.ok(settings.every(c=>c.metrics.cpuMs.count>=6&&c.eyes.length===2))
    assert.deepEqual(errors,[])
    assert.deepEqual(settings.map(c=>c.trialEffects),[true,true,true,true,true,false,true])
    assert.deepEqual(settings.map(c=>c.shadows),[true,true,true,true,true,true,false])
    assert.equal(settings[5].effect,'off')
    for(const c of settings){
      assert.equal(c.modelSet,originalTrial?'original':'adaptive')
      if(!originalTrial&&c.initialActors)assert.equal(c.celia,c.initialActors===9?'rts':'crowd')
    }
    assert.equal(settings[2].sourceSkinnedTriangles,settings[5].sourceSkinnedTriangles)
    assert.equal(settings[2].sourceSkinnedTriangles,settings[6].sourceSkinnedTriangles)
    fs.writeFileSync(path.join(output,'comparison-'+result.modelSet+'.json'),JSON.stringify(result,null,2))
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
    await run(`
      navigator.xr.requestSession=async()=>{throw Error('Permission declined')}
      document.getElementById('enter').click()
    `)
    await wait("document.getElementById('note').textContent.includes('Permission declined') && !document.getElementById('enter').disabled")
    const report=await run('('+captureReport+')()')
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
    const installed=JSON.parse(fs.readFileSync(new URL('./node_modules/@morvillestudios/maverick/package.json',import.meta.url),'utf8'))
    assert.equal(report.build,installed.version)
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
})
