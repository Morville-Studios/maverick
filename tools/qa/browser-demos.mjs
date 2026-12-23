// node tools/qa/browser-demos.mjs office=http://localhost:4173/ town=http://localhost:4174/
// Use localhost or another trusted, isolated demo server.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'

const demos=process.argv.slice(2).map(arg=>{
  const separator=arg.indexOf('=')
  assert.ok(separator>0,'Expected demo=url')
  const url=new URL(arg.slice(separator+1))
  assert.ok(['http:','https:'].includes(url.protocol))
  return [arg.slice(0,separator),url]
})
const close=[]
if (!demos.length) {
  const {preview}=await import('vite')
  const start=async root=>{
    const server=await preview({configFile:false,root:path.dirname(path.resolve(root)),build:{outDir:path.resolve(root)},preview:{host:'127.0.0.1',port:0}})
    close.push(()=>server.close())
    return 'http://127.0.0.1:'+server.httpServer.address().port+'/'
  }
  const portal=await start('docs/tutorial')
  demos.push(['controller',new URL('controller/',portal)])
  for(const file of fs.readdirSync('docs/tutorial').filter(file=>/^(02|03|04|05|07|08|09|13|17)-.*\.html$/.test(file)))
    demos.push(['tutorial',new URL(file,portal)])
  const market=await start('examples/management/dist')
  for(const name of ['basic','circus','kungfu'])demos.push([name,new URL('examples/'+name+'/',portal)])
  demos.push(['management',new URL(market)])
  for(const name of ['office','town','cinema'])demos.push([name,new URL(name+'/',portal)])
  const {serve}=await import('../../packages/render3d/server.mjs')
  const stage=await serve()
  close.push(()=>stage.server.close())
  demos.push(['viewport',new URL(stage.url)],['hud',new URL('?game',stage.url)])
}
fs.mkdirSync('.artifacts',{recursive:true})
const profile=fs.mkdtempSync(path.resolve('.artifacts/demo-browser-'))
const binary=process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
  ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
const browser=spawn(binary,['--headless=new','--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-first-run','--remote-debugging-port=0',
  '--user-data-dir='+profile,'--window-size=1220,900','about:blank'],{windowsHide:true,stdio:'ignore'})
let socket,startError,serial=0,loads=0
browser.on('error',error=>{startError=error})
const pending=new Map(),errors=[]
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++serial
    const timeout=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'))},90000)
    pending.set(id,message=>{
      clearTimeout(timeout)
      if(message.error)reject(Error(method+' '+message.error.message))
      else resolve(message.result)
    })
    socket.send(JSON.stringify({id,method,params}))
  })
}
async function evaluate(expression){
  const result=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
  const error=result.exceptionDetails
  if(error)throw Error(error.exception?.description??error.text)
  return result.result.value
}
async function until(expression){
  for(let i=0;i<1200;i++){
    if(errors.length)throw Error(errors.join('\n'))
    if(await evaluate(expression))return
    await wait(50)
  }
  throw Error('Timed out waiting for '+expression+' '+await evaluate('document.body.innerText.slice(-400)'))
}
async function click(label){
  const point=await evaluate(`(() => {
    const button=qaShell.querySelector('button[aria-label="'+${JSON.stringify(label)}+'"]')
    if(!button)return null
    button.scrollIntoView({block:'nearest'})
    const bounds=button.getBoundingClientRect()
    const x=bounds.left+bounds.width/2,y=bounds.top+bounds.height/2
    return button.contains(document.elementFromPoint(x,y))?{x,y}:null
  })()`)
  assert.ok(point,'Button missing or covered: '+label)
  for(const type of ['mousePressed','mouseReleased'])
    await send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1})
}

try{
  const portFile=path.join(profile,'DevToolsActivePort')
  for(let i=0;i<100&&!startError&&!fs.existsSync(portFile);i++)await wait(100)
  if(startError)throw startError
  const port=parseInt(fs.readFileSync(portFile,'utf8'),10)
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json')).json()
  socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject})
  socket.onmessage=({data})=>{
    const message=JSON.parse(data)
    if(message.method==='Page.loadEventFired')loads++
    if(message.method==='Log.entryAdded'&&message.params.entry.level==='error'){
      const {url,text}=message.params.entry
      if(!url?.endsWith('/favicon.ico'))console.error(text,url)
    }
    if(message.method==='Runtime.exceptionThrown'){
      const error=message.params.exceptionDetails
      errors.push(error.exception?.description??error.text)
    }
    pending.get(message.id)?.(message)
    pending.delete(message.id)
  }
  console.log((await send('Browser.getVersion')).product)
  await send('Log.enable')
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setFocusEmulationEnabled',{enabled:true})
  for (const [name,url] of demos) {
    console.log('Checking',name,url.href)
    const office=/^office(3d)?$/i.test(name)
    if(office)url.searchParams.set('test','1')
    if(name==='basic')await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    const before=loads
    const navigation=await send('Page.navigate',{url:url.href})
    assert.ok(!navigation.errorText,navigation.errorText)
    for(let i=0;i<1200&&before===loads;i++)await wait(50)
    assert.ok(loads>before,'Navigation failed')
    if(name==='tutorial'){
      await until("document.querySelectorAll('.demo-canvas-wrap canvas').length>0 && !document.querySelector('[data-maverick-loading]')")
      await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
      assert.ok(await evaluate("Array.from(document.querySelectorAll('.demo-canvas-wrap')).every(root=>root.querySelector('canvas')?.getContext('webgl2')?.drawingBufferWidth>0)"))
      assert.deepEqual(errors,[])
      continue
    }
    await until("!!document.querySelector('[data-maverick-shell] canvas') && !document.querySelector('[data-maverick-loading]')")
    if(name==='hud')await until("document.querySelector('#stats').textContent.includes('ready')")
    if(office)await until("!!window.__officeTest")
    if(/^cinema$/i.test(name))await until("!!document.querySelector('canvas[data-ready=yes]')")
    if(/^town$/i.test(name))await until("/VR|headset/.test(document.getElementById('support')?.textContent)")
    await evaluate(`(()=>{
      window.qaShell=document.querySelector('[data-maverick-shell]')
      window.qaCanvas=qaShell.querySelector('canvas')
      window.qaBar=qaShell.querySelector('[data-maverick-bar]')
      window.qaDialog=qaShell.querySelector('dialog')
      window.qaMode=qaDialog.querySelector('[aria-label="Shading"]')
      window.qaVisible=el=>{
        if(!el)return false
        const b=el.getBoundingClientRect()
        return b.width>0&&b.height>0&&getComputedStyle(el).visibility==='visible'
      }
    })()`)
    const windowed="!document.fullscreenElement && !qaShell.hasAttribute('data-full') && qaVisible(qaBar) && qaVisible(qaCanvas)"
    await until(windowed)
    assert.equal(await evaluate("document.querySelectorAll('[data-maverick-shell]').length"),1)
    assert.equal(await evaluate("qaShell.querySelectorAll('canvas:not([hidden])').length"),1)
    // Three.js tags its own display canvas. Check ownership before probing a
    // context so this test cannot accidentally create one on an unused canvas.
    assert.match(await evaluate("qaCanvas.dataset.engine || ''"),/^three\.js r\d+$/,name+' missing Three.js')
    assert.ok(await evaluate("!!(window.qaGL=qaCanvas.getContext('webgl2'))"),name+' missing shared WebGL2 surface')
    if(['controller','circus','kungfu'].includes(name)||office){
      await evaluate(`(()=>{
        window.pad={id:'Xbox test',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],
          buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
        Object.defineProperty(navigator,'getGamepads',{value:()=>pad.connected?[pad]:[]})
        qaCanvas.focus()
      })()`)
      if(name==='controller'){
        await until("document.querySelector('#status').textContent.includes('Xbox test')")
        assert.ok(await evaluate('document.hasFocus()'),'Controller input requires an active page')
        await evaluate('pad.axes[0]=1')
        await until("document.getElementById('score').textContent.startsWith('1 /')")
        await evaluate('pad.axes.fill(1);pad.buttons.forEach(b=>{b.value=1;b.pressed=true})')
        await until("document.querySelectorAll('.key.down').length===17")
        await evaluate('pad.axes.fill(-1);pad.buttons.forEach(b=>{b.value=0;b.pressed=false})')
        await until("document.querySelectorAll('.key.done').length===17")
        await evaluate('pad.axes.fill(0)')
        await until("document.querySelector('#progress').textContent==='20 / 20 checked'")
        const unplug=async()=>{
          await evaluate('pad.connected=false')
          await until("document.querySelector('#device').options.length===0 && !document.querySelector('.key.down')")
        }
        await unplug()
        await evaluate("pad.id='DualSense test';pad.connected=true")
        await until("document.querySelector('.key').textContent.includes('Cross') && document.querySelector('#progress').textContent==='0 / 20 checked'")
        await evaluate('pad.buttons[6].value=.35;pad.buttons[7].value=.75;pad.buttons[7].pressed=true')
        await until("document.querySelectorAll('.key small')[6].textContent==='35%' && document.querySelectorAll('.key small')[7].textContent==='75%'")
        await unplug()
        await evaluate("pad.buttons.forEach(b=>{b.value=0;b.pressed=false});pad.id='Xbox test';pad.connected=true")
        await until("document.querySelector('#status').textContent.includes('Xbox test') && document.querySelector('#progress').textContent==='20 / 20 checked'")
        await evaluate("document.querySelector('#layout').value='ps'")
        await until("document.querySelector('.key').textContent.includes('Cross')")
        await evaluate("document.querySelector('#reset').click()")
        await until("document.querySelector('#progress').textContent==='0 / 20 checked'")
      }else if(!office){
        const status="document.getElementById('status').textContent"
        await until(status+".includes('A / Cross')")
        await evaluate('pad.buttons[0].pressed=true')
        await until(status+(name==='circus'?".includes('Select a stage')":".includes('STAGE')"))
        await evaluate('pad.connected=false')
      }else{
        const checkFocus = async () => assert.ok(await evaluate(`(() => {
          const {camera,actors} = __officeTest.frame()
          const [x,y,z] = actors[0].position
          const radius = Math.hypot(...camera.position.map((v,i)=>v-camera.target[i]))
          return camera.target[0]===x && camera.target[2]===z &&
            Math.abs(camera.target[1]-y-.98)<1e-6 && Math.abs(radius-__officeTest.camera.distance)<1e-6
        })()`),'Office camera lost the hero')
        await checkFocus()
        await evaluate('window.startX=__officeTest.world.player.x;pad.axes[0]=.45')
        await until('Math.abs(__officeTest.world.player.x-startX)>.02')
        assert.equal(await evaluate('__officeTest.world.player.running'),false)
        await evaluate('window.beforeLook={...__officeTest.camera};pad.axes=[1,0,.7,-.7]')
        await until('__officeTest.world.player.running && __officeTest.camera.yaw<beforeLook.yaw && __officeTest.camera.distance<beforeLook.distance')
        await checkFocus()
        await evaluate('pad.axes=[0,0,0,-1]')
        await until('__officeTest.camera.distance===5')
        await checkFocus()
        await evaluate('pad.axes[3]=1')
        await until('__officeTest.camera.distance===27')
        await checkFocus()
        await evaluate('pad.axes=[0,0,.05,-.05];window.stopped={...__officeTest.camera};window.t0=__officeTest.world.time')
        await until('__officeTest.world.time>t0+.1')
        assert.ok(await evaluate('__officeTest.camera.yaw===stopped.yaw && __officeTest.camera.distance===stopped.distance'))
        await evaluate('Object.assign(__officeTest.camera,beforeLook);pad.axes[0]=1')
        await until('__officeTest.world.player.running')
        await evaluate('pad.axes[0]=0;pad.buttons[14].pressed=true')
        await until('__officeTest.world.player.moving && !__officeTest.world.player.running')
        await evaluate('pad.buttons[2].pressed=true')
        await until('__officeTest.world.player.y>0')
        await evaluate('pad.connected=false')
        await until('__officeTest.world.player.y===0 && !__officeTest.world.player.moving')
        const results=await evaluate(`(()=>{
          const {game,world,state}=__officeTest
          const layer=()=>game.Scenes.LayerIds.at(-1)
          const press=button=>game.Scenes.dispatchInput({type:'gamepad',index:0,button})
          const original={x:world.player.x,z:world.player.z,heading:world.player.heading}
          state.muted=true
          Object.assign(world.player,{x:5,z:0})
          const staff=world.people
          world.people=[]
          press(0)
          const far=layer()
          if(far!=='hud') throw Error('Dialogue opened out of range')
          const jokes=[]
          for(const npc of staff){
            world.people=[{...npc,x:0,z:0}]
            Object.assign(world.player,{x:0,z:1,heading:0})
            press(0)
            if(layer()!=='hud') throw Error('Talked to worker behind hero')
            world.player.heading=Math.PI
            press(0)
            const actors=__officeTest.frame().actors
            if(actors[1].rotation[1]!==0 || actors[0].rotation[1]!==Math.PI)
              throw Error('Conversation partners did not face each other')
            jokes.push([state.speaker===npc.id,state.line])
            game.onDraw(0)
            press(0)
            if(layer()!=='hud') throw Error('Wrong coworker action')
          }
          world.people=[]
          Object.assign(world.player,{x:-1.25,z:1.7,heading:0})
          press(0)
          if(layer()!=='hud') throw Error('Talked to guide behind hero')
          world.player.heading=Math.PI
          press(0)
          const guide=state.speaker
          press(0)
          const playing=layer()
          game.onDraw(0)
          state.target=5
          press(0)
          const missed=state.score
          state.target=65
          press(0)
          const scored=state.score
          press(9)
          const pause=layer()
          press(1)
          press(1)
          const back=layer()
          world.people=staff
          Object.assign(world.player,original)
          return {far,jokes,guide,playing,missed,scored,pause,back}
        })()`)
        assert.equal(results.far,'hud')
        assert.ok(results.jokes.every(([ok,line],i)=>ok && line && line!==results.jokes[i-1]?.[1]))
        assert.deepEqual([results.guide,results.playing,results.missed,results.scored,results.pause,results.back],
          ['guide','monitor',0,1,'pause','hud'])
      }
      console.log('Simulated gamepad passed',name)
    }
    if(name==='basic'){
      // A static sky makes changes attributable to player input.
      await until("qaCanvas.getAttribute('aria-label')?.includes('fireworks')")
      await wait(150)
      const frame=()=>evaluate('qaCanvas.toDataURL()')
      const initial=await frame()
      await wait(150)
      assert.ok(await frame()===initial,'Reduced motion should stop automatic bursts')
      await evaluate(`(()=>{
        window.moonPixel=()=>{
          const p=new Uint8Array(4)
          qaGL.readPixels(Math.floor(qaCanvas.width*757/960),Math.floor(qaCanvas.height*(1-112/540)),1,1,qaGL.RGBA,qaGL.UNSIGNED_BYTE,p)
          return p[0]
        }
        window.lit=moonPixel()
        document.querySelector('#moonlight').value='85'
      })()`)
      await until('moonPixel() < lit - 30')
      await evaluate("document.querySelector('#moonlight').value='-35'")
      await until('moonPixel()===lit')
      assert.equal(await frame()===initial,true,'Moon lighting changed the static particles or backdrop')
      console.log('3D moon lighting changed and returned under the same 2D particle layer')
      const point=await evaluate("(()=>{const r=qaCanvas.getBoundingClientRect();return {x:r.left+r.width*.33,y:r.top+r.height*.26}})()")
      for(const type of ['mousePressed','mouseReleased'])
        await send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1})
      await wait(150)
      const tapped=await frame()
      assert.ok(tapped!==initial,'Tap did not launch fireworks')
      for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key:' ',code:'Space',windowsVirtualKeyCode:32})
      await wait(150)
      assert.ok(await frame()!==tapped,'Space did not launch fireworks')
      await send('Emulation.setEmulatedMedia',{features:[]})
    }
    if(name==='town'){
      const frame=async()=> (await send('Page.captureScreenshot',{format:'png'})).data
      const select=async(selector,value)=>evaluate(`(()=>{
        const el=document.querySelector('${selector}')
        el.value='${value}'
        el.dispatchEvent(new Event('change'))
        return el.value
      })()`)
      for(const type of ['rain','snow','wind','petals','']){
        assert.equal(await select('#weather',type),type)
        await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
      }
      await evaluate("document.querySelector('#effects').open=true")
      for(const type of ['fire','smoke','explosion','magic','fireworks']){
        await select('#controls select',type)
        assert.equal(await evaluate('qaCanvas.dataset.effect'),type)
      }
      await evaluate("document.querySelector('#replay').click();document.querySelector('#reset').click();document.querySelector('#effects').open=false")
      assert.equal(await evaluate('qaCanvas.dataset.effect'),'fountain')
      await evaluate("document.querySelector('#parade').click()")
      await until("Number(qaCanvas.dataset.marchers)>30")
      const initial=await frame()
      await evaluate("document.querySelector('#break').click()")
      assert.equal(await evaluate("document.querySelector('#break').textContent"),'Restore crate')
      await wait(380)
      assert.ok(initial!==await frame())
      await evaluate("document.querySelector('#break').click()")
    }
    if(name==='cinema'){
      assert.match(await evaluate("document.querySelector('#guide').textContent"),/Wide · anime.*Speaker · realistic.*Reaction · cel/)
      for(const set of ['room','roof']){
        const guide=await evaluate(`(()=>{const s=document.getElementById('set');s.value='${set}';s.dispatchEvent(new Event('change'));return document.getElementById('guide').textContent})()`)
        assert.ok(guide.includes(set==='room'?'Wide · realistic':'Wide · anime'))
      }
    }
    await click('Graphics settings')
    await until("qaDialog.open && qaVisible(qaDialog.querySelector('[aria-label=\"Render scale\"]'))")
    if(name==='kungfu'||name==='circus'){
      const filters=await evaluate(`(()=>{
        const select=qaDialog.querySelector('[aria-label="Pixel filtering"]')
        return ['auto','pixelated'].map(value=>{
          select.value=value
          select.dispatchEvent(new Event('change'))
          return getComputedStyle(qaCanvas).imageRendering
        })
      })()`)
      assert.deepEqual(filters,['auto','pixelated'])
    }
    if(office||/^(town|cinema|room|viewport|hud)$/i.test(name)){
      assert.ok(await evaluate("qaVisible(qaMode)"),'Shading selector missing')
      const choices=await evaluate("Array.from(qaMode.options,o=>o.value)")
      for(const look of ['realistic','cel','anime'])assert.ok(choices.includes(look),look)
      const result=await evaluate(`(()=>{
        // Keep all camera samples on one simulation tick. WebGL must be read in the draw task.
        const office=window.__officeTest
        const gl=office&&qaCanvas.getContext('webgl2')
        const samples=[]
        for(const look of ['realistic','cel','anime']){
          qaMode.value=look
          qaMode.dispatchEvent(new Event('change',{bubbles:true}))
          if(qaMode.value!==look)throw Error('Selection lost for '+look)
          if(!office)continue
          office.game.onDraw(0)
          const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
          const rgba=new Uint8Array(w*h*4)
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
          if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failed for '+look)
          const pixels=[]
          for(let y=Math.floor(h*.2);y<h*.8;y+=5)for(let x=Math.floor(w*.2);x<w*.8;x+=5){
            const i=(x+y*w)*4
            pixels.push((rgba[i]<<16)|(rgba[i+1]<<8)|rgba[i+2])
          }
          if(new Set(pixels).size<8)throw Error('Blank office frame for '+look)
          samples.push(pixels)
        }
        return samples.flatMap((a,i)=>samples.slice(i+1).map(b=>a.filter((v,j)=>v!==b[j]).length/a.length))
      })()`)
      if(office){
        assert.equal(result.length,3)
        assert.ok(result.every(n=>n>.01),'Shading did not change Office pixels '+JSON.stringify(result))
        console.log('Office differing sampled pixel fractions (realistic/cel, realistic/anime, cel/anime)',result)
      }
    }
    await click('Close options')
    await until('!qaDialog.open')
    await click('Maximize')
    await until("qaShell.hasAttribute('data-full') && !qaVisible(qaBar) && qaVisible(qaCanvas)")
    const type=await evaluate("document.fullscreenElement===qaShell?'native fullscreen':'viewport fallback'")
    await click('Maverick options')
    await until('qaDialog.open')
    if(office)assert.equal(await evaluate('qaMode.value'),'anime')
    await click('Windowed')
    await until(windowed+' && !qaDialog.open')
    assert.equal(await evaluate("qaShell.querySelectorAll('canvas:not([hidden])').length"),1)
    assert.ok(await evaluate("qaCanvas.isConnected && qaCanvas===qaShell.querySelector('canvas') && qaCanvas.getContext('webgl2')===qaGL && !qaGL.isContextLost()"),name+' replaced the canvas or context')
    if(office)assert.equal(await evaluate("document.querySelectorAll('canvas').length"),1)
    assert.deepEqual(errors,[])
    console.log('Passed',name,type,'and windowed return')
  }
}finally{
  socket?.close()
  browser.kill()
  for(const stop of close)await stop()
}
