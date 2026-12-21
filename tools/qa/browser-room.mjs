// node tools/qa/browser-room.mjs <fresh Three project> [first.glb second.glb]
// The test writes the startup room and the build output in the supplied fixture.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'

assert.ok(process.argv[2], 'Pass a disposable generated Three project')
const root=fs.realpathSync(process.argv[2])
const manifest=process.argv[3]?.endsWith('manifest.json')?fs.realpathSync(process.argv[3]):null
const build=manifest&&JSON.parse(fs.readFileSync(manifest,'utf8'))
function files(tier){
  return build.entries.filter(e=>e.lod===tier).map(e=>{
    assert.match(e.file,/^[\w-]+(?:\.[\w-]+)?\.glb$/)
    return fs.realpathSync(path.join(path.dirname(manifest),e.file))
  })
}
const actors=manifest?[manifest,...files('gameplay')]:['amara','rowan'].map((name,index)=>fs.realpathSync(process.argv[index+3]??'docs/tutorial/office/'+name+'.glb'))
assert.ok(!fs.existsSync(path.join(root,'public/room.json')),'Use a fresh project without an existing room')
const {createServer,preview}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')).href)
const profile=fs.mkdtempSync(path.join(root,'.room-browser-'))
const config={root,configFile:path.join(root,'vite.config.cjs'),logLevel:'error'}
const address={host:'127.0.0.1',port:0}
let dev,built,browser,socket,startError
const pending=new Map(),errors=[]
let serial=0
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++serial
    const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'))},300000)
    pending.set(id,message=>{
      clearTimeout(timer)
      if(message.error)reject(Error(method+' '+message.error.message))
      else resolve(message.result)
    })
    socket.send(JSON.stringify({id,method,params}))
  })
}
async function evaluate(expression){
  const result=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
  if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text)
  return result.result.value
}
async function until(expression,timeout=90000){
  const deadline=Date.now()+timeout
  while(Date.now()<deadline){
    if(errors.length)throw Error(errors.join('\n'))
    const status=await evaluate(`document.querySelector('#status[data-error=true]')?.textContent`)
    if(status)throw Error(status)
    if(await evaluate(expression))return
    await wait(150)
  }
  throw Error('Timed out: '+expression+' '+await evaluate(`JSON.stringify({body:document.body.innerText.slice(-300),canvas:document.querySelectorAll('#game-root canvas').length,glb:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.glb')).length,draws:window.roomDraws,particles:window.particleDraws})`))
}
async function click(id){
  await evaluate(`(()=>{const element=document.getElementById(${JSON.stringify(id)});if(!element||element.disabled)throw Error('Unavailable '+${JSON.stringify(id)});element.click()})()`)
}
async function navigate(url){
  const loaded=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Failed to load '+url)),60000)
    const listener=event=>{
      if(JSON.parse(event.data).method!=='Page.loadEventFired')return
      socket.removeEventListener('message',listener);clearTimeout(timer);resolve()
    }
    socket.addEventListener('message',listener)
  })
  await send('Page.navigate',{url})
  await loaded
}
const origin=server=>'http://127.0.0.1:'+server.httpServer.address().port
try{
  dev=await createServer({...config,optimizeDeps:{include:['@morvillestudios/maverick/cinematic']},server:{...address,hmr:false}})
  await dev.listen()
  const binary=process.env.MAVERICK_CHROMIUM_PATH??process.env.EDGE??(process.platform==='win32'
    ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
  browser=spawn(binary,['--headless=new','--no-first-run','--remote-debugging-port=0',
    '--enable-unsafe-swiftshader','--use-angle=swiftshader','--user-data-dir='+profile,'about:blank'],
    {windowsHide:true,stdio:'ignore'})
  browser.on('error',error=>{startError=error})
  const portFile=path.join(profile,'DevToolsActivePort')
  for(let i=0;i<150&&!startError&&!fs.existsSync(portFile);i++)await wait(100)
  if(startError)throw startError
  const port=parseInt(fs.readFileSync(portFile,'utf8'),10)
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json')).json()
  socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject})
  socket.onmessage=event=>{
    const message=JSON.parse(event.data)
    if(message.method==='Runtime.exceptionThrown'){
      const detail=message.params.exceptionDetails
      errors.push(detail.exception?.description??detail.text)
    }
    if(pending.has(message.id)){pending.get(message.id)(message);pending.delete(message.id)}
  }
  console.log((await send('Browser.getVersion')).product)
  await send('Page.enable');await send('Runtime.enable')
  await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:profile})
  await send('Emulation.setDeviceMetricsOverride',{width:1000,height:600,deviceScaleFactor:1,mobile:false})
  const url=origin(dev)+'/tools/editor/room-studio.html'
  await navigate(url)
  await until("document.querySelector('#status')?.textContent.includes('Starter room')")
  const count="document.querySelectorAll('#tree button').length"
  await evaluate(`(()=>{
    const shading=[...document.querySelectorAll('#fields label')].find(l=>l.firstChild.textContent==='Shading').querySelector('select')
    shading.value='anime';shading.dispatchEvent(new Event('change'))
  })()`)
  await click('add-effect')
  await evaluate(`(()=>{const preset=document.querySelector('#fields [aria-label="Effect"]');preset.value='snow';preset.dispatchEvent(new Event('change'))})()`)
  assert.equal(await evaluate("document.querySelector('#fields [aria-label=Effect]').value"),'snow')
  const baseline=await evaluate(count)
  await click('box');assert.equal(await evaluate(count),baseline+1)
  await evaluate("[...document.querySelectorAll('#fields button')].find(b=>b.textContent==='Duplicate subtree').click()")
  assert.equal(await evaluate(count),baseline+2)
  await click('undo')
  assert.equal(await evaluate(count),baseline+1)
  await click('stairs')
  assert.equal(await evaluate("Array.from(document.querySelectorAll('#terrain button')).filter(b=>b.textContent==='B').length"),1)
  await click('undo')
  await click('crossing')
  const stacked="[...document.querySelectorAll('#terrain button')].find(b=>b.title.startsWith('X 4, Z 3 '))"
  assert.equal(await evaluate("document.querySelector('#deck').value"),'2')
  assert.equal(await evaluate(stacked+'.textContent'),'4.5')
  await evaluate("document.querySelector('#brush').value='Erase';"+stacked+".click()")
  assert.equal(await evaluate(stacked+'.textContent'),'○')
  assert.match(await evaluate(stacked+'.title'),/Deck 1 at 2\.1 m/)
  await click('undo')
  assert.equal(await evaluate(stacked+'.textContent'),'4.5')
  await click('undo')
  await click('undo');assert.equal(await evaluate(count),baseline)
  await click('redo');assert.equal(await evaluate(count),baseline+1)
  const {root:documentNode}=await send('DOM.getDocument')
  const {nodeId}=await send('DOM.querySelector',{nodeId:documentNode.nodeId,selector:'#files'})
  await send('DOM.setFileInputFiles',{nodeId,files:actors})
  await until(count+'==='+ (baseline+3)+" && !document.querySelector('#save').disabled")
  const setup=await evaluate(`(()=>{
    const buttons=[...document.querySelectorAll('#tree button')].slice(-2)
    const choose=index=>[...document.querySelectorAll('#tree button')].slice(-2)[index].click()
    const control=()=>[...document.querySelectorAll('#fields label')].find(l=>l.firstChild.textContent==='Behavior').querySelector('select')
    choose(0)
    const first=control().value
    choose(1)
    const select=control()
    select.value='patrol';select.dispatchEvent(new Event('change'))
    return [first, control().value]
  })()`)
  assert.deepEqual(setup,['player','patrol'])
  await click('save')
  await until("document.getElementById('status').textContent.startsWith('Saved')")
  await click('open')
  await until("document.getElementById('status').textContent==='Room reopened'")
  await navigate(url)
  await until("document.getElementById('status')?.textContent==='Room reopened'")
  assert.equal(await evaluate(count),baseline+3)
  const tick="Number(document.getElementById('metrics').textContent.split(' ')[1])"
  await evaluate("document.getElementById('breakpoint').value='3'")
  await click('play')
  await until("document.getElementById('status').textContent==='Paused at tick 3'")
  assert.equal(await evaluate(tick),3)
  await evaluate("document.getElementById('breakpoint').value=''")
  await click('stop')
  await click('step');assert.equal(await evaluate(tick),1)
  await click('play')
  await send('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyD',key:'d'})
  await until(tick+'>5')
  await send('Input.dispatchKeyEvent',{type:'keyUp',code:'KeyD',key:'d'})
  await click('play')
  const paused=await evaluate(tick)
  await click('step');assert.equal(await evaluate(tick),paused+1)
  await click('stop');assert.equal(await evaluate(tick),0)
  console.log('Imported and reopened both actors, verified player and patrol, Play, pause, Step and Stop')
  await click('export')
  await until("document.getElementById('status').textContent.includes('Exported checked web ZIP')",180000)
  const zip=path.join(profile,'room.zip')
  for(let i=0;i<200&&!fs.existsSync(zip);i++)await wait(100)
  const archive=fs.readFileSync(zip)
  assert.equal(archive.readUInt32LE(0),0x04034b50)
  const room=JSON.parse(fs.readFileSync(path.join(root,'dist/room.json'),'utf8'))
  assert.deepEqual(room.actors.map(a=>a.control),['player','patrol'])
  assert.equal(room.assets.length,2)
  assert.equal(room.shading.look,'anime')
  assert.equal(room.particles[0].preset,'snow')
  for(const asset of room.assets)assert.ok(archive.includes(Buffer.from('models/'+asset.sha256+'.glb')))
  if(manifest){
    await evaluate("document.body.insertAdjacentHTML('beforeend','<input type=file multiple hidden id=variants>')")
    const {root:doc}=await send('DOM.getDocument')
    const {nodeId}=await send('DOM.querySelector',{nodeId:doc.nodeId,selector:'#variants'})
    await send('DOM.setFileInputFiles',{nodeId,files:[manifest,...files('crowd')]})
  }
  const probe=path.join(root,'room-take.mjs')
  fs.copyFileSync(new URL('./room-take.mjs',import.meta.url),probe,fs.constants.COPYFILE_EXCL)
  try{
    const take=await evaluate("import('/room-take.mjs').then(m=>m.verifyTake("+JSON.stringify(room)+"))")
    assert.deepEqual(take,{events:1,restores:2,accepted:[107,108,109],complete:true})
    console.log('Two-actor dialogue, camera cut, seek, skip, 1080p resume and 4K readback passed')
    // Leave the editor before removing its dynamically imported verification module.
    await navigate('about:blank')
  }finally{fs.unlinkSync(probe)}
  built=await preview({...config,preview:address})
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.roomDraws=0
    const gl=WebGL2RenderingContext.prototype
    window.particleDraws=0
    for(const name of ['drawElements','drawArrays','drawElementsInstanced']){
      const original=gl[name]
      gl[name]=function(...args){
        window.roomDraws++
        if(name==='drawElementsInstanced'&&args[4]===720)window.particleDraws++
        return original.apply(this,args)
      }
    }
  `})
  await navigate(origin(built)+'/')
  await until("document.querySelectorAll('#game-root canvas').length===1 && performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.glb')).length===2 && window.roomDraws>0 && window.particleDraws>0",180000)
  assert.equal(await evaluate("document.querySelectorAll('[data-maverick-shell] [data-options]').length"),1)
  const before=await evaluate('window.roomDraws')
  await until('window.roomDraws>'+before)
  assert.equal(await evaluate("document.querySelector('#game-root canvas').getContext('webgl2').getError()"),0)
  assert.deepEqual(errors,[])
  console.log('Checked web ZIP and preview rendered both imported models',archive.length,'bytes')
}finally{
  socket?.close();browser?.kill()
  await built?.close()
  await dev?.close()
}
