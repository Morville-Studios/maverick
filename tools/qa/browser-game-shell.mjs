// node tools/qa/browser-game-shell.mjs [path/to/installed/dist/browser/index.js]
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {checkGraphicsLayout,checkShellPreferences} from './shell-preferences.mjs'
import {checkSaveSessions} from './save-sessions.mjs'
import {checkGameRevisions} from './game-revisions.mjs'

const fallback=process.argv.includes('--fallback')
const engine=fs.readFileSync(process.argv.slice(2).find(arg=>arg!=='--fallback')??'dist/browser/index.js')
const server=http.createServer((request,response)=>{
  if(request.url==='/engine.js'){
    response.writeHead(200,{'content-type':'text/javascript'})
    response.end(engine)
  }else{
    response.writeHead(200,{'content-type':'text/html'})
    response.end('<!doctype html><title>Game shell test</title><main style="width:min(640px,95vw);height:360px"></main>')
  }
})
fs.mkdirSync('.artifacts',{recursive:true})
const profile=fs.mkdtempSync(path.resolve('.artifacts/game-shell-'))
const binary=process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
  ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=spawn(binary,['--headless=new','--no-first-run','--remote-debugging-port=0',
  '--user-data-dir='+profile,'--window-size=960,680','about:blank'],{windowsHide:true,stdio:'ignore'})
let socket,startError,serial=0
browser.on('error',error=>{startError=error})
const pending=new Map(),errors=[]
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++serial
    const timeout=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'))},15000)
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
  for(let i=0;i<100;i++){
    if(errors.length)throw Error(errors.join('\n'))
    if(await evaluate(expression))return
    await wait(50)
  }
  throw Error('Timed out waiting for '+expression+' '+await evaluate("JSON.stringify([document.fullscreenEnabled,document.fullscreenElement===frame,bar.offsetHeight,shell.fullscreen,frame.outerHTML.slice(0,90),document.hasFocus(),shell.settings])"))
}
async function click(label){
  const point=await evaluate(`(() => {
    const button=document.querySelector('button[aria-label="'+${JSON.stringify(label)}+'"]')
    if(!button)return null
    const bounds=button.getBoundingClientRect()
    const x=bounds.left+bounds.width/2,y=bounds.top+bounds.height/2
    return button.contains(document.elementFromPoint(x,y))?{x,y}:null
  })()`)
  assert.ok(point,'Button missing or covered: '+label)
  for(const type of ['mousePressed','mouseReleased'])
    await send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1})
}
async function escape(){
  for(const type of ['keyDown','keyUp'])
    await send('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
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
    if(message.method==='Log.entryAdded')console.log(message.params.entry.text)
    if(message.method==='Runtime.exceptionThrown'){
      const error=message.params.exceptionDetails
      errors.push(error.exception?.description??error.text)
    }
    pending.get(message.id)?.(message)
    pending.delete(message.id)
  }
  console.log((await send('Browser.getVersion')).product)
  await send('Log.enable')
  await send('Runtime.enable')
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
  await until("document.querySelector('main')!==null")
  await evaluate(`(async()=>{
    const {mountGameShell,Game}=await import('/engine.js')
    class Demo extends Game {
      onReady(){ this.elapsed=0 }
      onDisengaged(){}
      onUpdate(dt){ this.elapsed+=dt }
      onDraw(dt){
        this.elapsed+=dt
        this.Viewport.Canvas2DContext.fillStyle='#ff0000'
        this.Viewport.Canvas2DContext.fillRect(0,0,320,180)
      }
    }
    if(${fallback})Element.prototype.requestFullscreen=()=>Promise.reject(new Error('Fullscreen disabled'))
    window.host=document.querySelector('main')
    window.changes=[]
    window.menus=[]
    window.setup=()=>{
      window.shell=mountGameShell(host,{title:'Test',onSettings:s=>changes.push({...s}),onMenuChange:open=>menus.push(open)})
      window.game=new Demo({name:'Test',viewport:{width:320,height:180}})
      window.canvas=game.mount(shell.surface)
      window.frame=host.querySelector('[data-maverick-shell]')
      window.bar=frame.querySelector('[data-maverick-bar]')
    }
    setup()
  })()`)
  const windowed='!document.fullscreenElement && bar.offsetHeight>0 && canvas.clientWidth>0'
  const fullscreen=(fallback?'!document.fullscreenElement && shell.fullscreen':'document.fullscreenElement===frame')+' && !bar.offsetHeight && frame.contains(canvas)'
  const opened="!!frame.querySelector('dialog[open]')"
  const closed="!frame.querySelector('dialog[open]')"
  await until(windowed)
  await click('Maverick options')
  await until(opened)
  await evaluate(`(()=>{
    const volume=frame.querySelector('input[aria-label="Master volume"]')
    volume.value='37'
    volume.dispatchEvent(new Event('input',{bubbles:true}))
    const scale=frame.querySelector('select[aria-label="Render scale"]')
    scale.value='0.75'
    scale.dispatchEvent(new Event('change',{bubbles:true}))
  })()`)
  assert.equal(await evaluate('changes.at(-1).master'),.37)
  assert.equal(await evaluate('shell.settings.master'),.37)
  assert.equal(await evaluate('changes.at(-1).renderScale'),.75)
  await escape()
  await until(closed)
  await until('menus.at(-1)===false')
  assert.deepEqual(await evaluate('menus.slice(-2)'),[true,false])
  await click('Graphics settings')
  await until("document.activeElement.getAttribute('aria-label')==='Render scale'")
  await click('Close options')
  await until(closed)
  await click('Audio settings')
  await until("document.activeElement.getAttribute('aria-label')==='Master volume'")
  await click('Close options')
  await until(closed)
  await click('Maximize')
  await until(fullscreen)
  await click('Maverick options')
  await until(opened)
  assert.equal(await evaluate(`frame.querySelector('input[aria-label="Master volume"]').value`),'37')
  await click('Windowed')
  await until(windowed)
  if(await evaluate(opened))await escape()
  await until(closed)
  await click('Maximize')
  await until(fullscreen)
  if(fallback)await escape()
  else await evaluate('document.exitFullscreen()')
  await until(windowed)
  await click('Maverick options')
  await until(opened)
  await evaluate('game.unmount();shell.dispose();shell.dispose()')
  assert.equal(await evaluate('host.children.length'),0)
  await evaluate(`
    window.canvas=game.mount(host,{shell:true})
    window.frame=host.querySelector('[data-maverick-shell]')
    window.bar=frame.querySelector('[data-maverick-bar]')
  `)
  await until(windowed)
  assert.equal(await evaluate("host.querySelectorAll('canvas').length"),1)
  await click('Maverick options')
  await until(opened)
  assert.equal(await evaluate('game.step(.05)'),0)
  await evaluate('game.pause();window.pausedAt=game.elapsed')
  await evaluate(`(()=>{
    for(const [label,value,event] of [['Master volume','.42','input'],['Render scale','0.5','change']]){
      const control=frame.querySelector('[aria-label="'+label+'"]')
      control.value=label==='Master volume'?'42':value
      control.dispatchEvent(new Event(event))
    }
  })()`)
  assert.equal(await evaluate("game.Sounds.getBusVolume('master')"),.42)
  assert.equal(await evaluate('canvas.width'),160)
  assert.deepEqual(await evaluate("(()=>{const gl=canvas.getContext('webgl2'),p=new Uint8Array(4);gl.readPixels(80,45,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return Array.from(p)})()"),[255,0,0,255])
  assert.ok(await evaluate('game.IsPaused && game.elapsed===pausedAt'))
  const logical=await evaluate(`(()=>{
    const rect=canvas.getBoundingClientRect()
    return game.Viewport.clientToLogical(rect.x+rect.width/2,rect.y+rect.height/2)
  })()`)
  assert.ok(Math.abs(logical.x-160)<.01&&Math.abs(logical.y-90)<.01)
  await click('Close options')
  await until(closed)
  assert.ok(await evaluate('game.IsPaused && game.elapsed===pausedAt'))
  await evaluate('game.Viewport.resize(200,200)')
  await until('canvas.clientWidth>0 && canvas.clientWidth===canvas.clientHeight')
  await evaluate('game.unmount()')
  assert.equal(await evaluate('host.children.length'),0)
  await evaluate(`(async()=>{
    const {mountGameShell}=await import('/engine.js')
    window.runs=[]
    const task=(signal,progress)=>new Promise((resolve,reject)=>{
      runs.push({signal,progress,resolve,reject})
      progress('Memory E')
    })
    const deviceScore={run:task,runVR:task}
    const hidden=mountGameShell(host,{deviceScore,controls:{graphics:false}})
    if(host.querySelector('[aria-label="Test device"]'))throw Error('Graphics disabled')
    hidden.dispose()
    window.shell=mountGameShell(host,{deviceScore,controls:{audio:false}})
    window.frame=host.querySelector('[data-maverick-shell]')
    window.scoreText=()=>frame.querySelector('fieldset').textContent
    window.scoreAction=label=>frame.querySelector('button[aria-label="'+label+'"]')
  })()`)
  await click('Graphics settings')
  await until('frame.querySelector("dialog").open')
  assert.equal(await evaluate('runs.length'),0)
  await click('Test device')
  assert.ok(await evaluate(`scoreAction('Test in VR').disabled && scoreText().includes('Memory E')`))
  await click('Cancel test')
  assert.ok(await evaluate('runs[0].signal.aborted'))
  await evaluate("runs[0].resolve({summary:'stale',details:[]})")
  await until("!!scoreAction('Test device')")
  await click('Test in VR')
  await evaluate(`runs[1].resolve({summary:'Below minimum',details:['Graphics E','<b>CPU D</b>']})`)
  await until("scoreText().includes('VR · Below minimum')")
  await evaluate("runs[0].progress('stale');runs[1].progress('stale')")
  assert.ok(await evaluate(`!scoreText().includes('stale') && scoreText().includes('<b>CPU D</b>') && !frame.querySelector('fieldset b')`))
  await evaluate("scoreAction('Test device').click();runs[2].reject(Error('No timer'))")
  await until("scoreText().includes('Unverified') && scoreText().includes('Graphics E')")
  await evaluate("scoreAction('Test device').click();scoreAction('Reset graphics').click()")
  assert.ok(await evaluate("runs[3].signal.aborted && !scoreText().includes('Graphics E')"))
  await evaluate("runs[3].resolve({summary:'stale',details:[]})")
  await until("!!scoreAction('Test device')")
  await evaluate("scoreAction('Test device').click()")
  await escape()
  await until('runs[4].signal.aborted')
  await evaluate("runs[4].reject(Error('Aborted'))")
  await click('Graphics settings')
  await until("!!scoreAction('Test device')")
  await evaluate("scoreAction('Test in VR').click();shell.dispose()")
  assert.ok(await evaluate('runs[5].signal.aborted && !host.children.length'))
  await evaluate("runs[5].reject(Error('Disposed'))")
  await checkGraphicsLayout(send,evaluate)
  await checkShellPreferences(send,evaluate)
  await checkSaveSessions(evaluate)
  await checkGameRevisions(evaluate)
  assert.deepEqual(errors,[])
  console.log(fallback?'Viewport fallback':'Native fullscreen','options, Escape, settings and remount passed.')
}finally{
  socket?.close()
  browser.kill()
  server.close()
}

