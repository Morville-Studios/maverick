import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import {resolve} from 'node:path'
import {preview} from 'vite'

const forbidden=/maverick-ide|__maverick_ide|tools\/editor|studio-service|node_modules\/\.\./
for(const file of readdirSync('dist/assets'))assert.doesNotMatch(readFileSync('dist/assets/'+file,'utf8'),forbidden)
const server=await preview({preview:{port:0,host:'127.0.0.1',open:false}})
const origin=new URL(server.resolvedUrls.local[0]).origin
mkdirSync('.artifacts',{recursive:true})
const profile=mkdtempSync(resolve('.artifacts/browser-'))
const binary=process.env.CHROME_BIN??process.env.EDGE??(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
const child=spawn(binary,['--headless=new','--edge-skip-compat-layer-relaunch','--no-first-run','--no-proxy-server',
  '--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{windowsHide:true,stdio:'ignore'})
let socket,serial=0
try{
  let port
  for(let i=0;i<100&&!port;i++){
    try{port=readFileSync(profile+'/DevToolsActivePort','utf8').split('\n')[0]}catch{await delay(100)}
  }
  assert.ok(port)
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl)
  await once(socket,'open')
  const errors=[],urls=[],pending=new Map()
  socket.onmessage=({data})=>{
    const message=JSON.parse(data)
    if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.exception?.description)
    if(message.method==='Network.requestWillBeSent')urls.push(message.params.request.url)
    pending.get(message.id)?.(message)
  }
  function send(method,params={}){
    return new Promise((resolve,reject)=>{
      const id=++serial,timer=setTimeout(()=>reject(Error(method+' timed out')),20000)
      pending.set(id,reply=>{
        clearTimeout(timer)
        pending.delete(id)
        if(reply.error)reject(Error(reply.error.message))
        else resolve(reply.result)
      })
      socket.send(JSON.stringify({id,method,params}))
    })
  }
  for(const method of ['Runtime.enable','Network.enable','Page.enable'])await send(method)
  const evalPage=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true})).result.value
  await send('Emulation.setDeviceMetricsOverride',{width:1100,height:800,deviceScaleFactor:1,mobile:false})
  for(const route of ['?demo=1','?demo=1&cancel=1']){
    await send('Page.navigate',{url:origin+'/'+route})
    let stage='',shot=false
    const deadline=Date.now()+150000
    while(Date.now()<deadline){
      await delay(200)
      if(errors.length)throw Error(errors.join('\n'))
      const next=await evalPage('document.querySelector(".hud")?.dataset.missionStage')
      if(next!==stage && next){
        stage=next
        console.log(route,stage)
      }
      if(!shot&&stage&&await evalPage('document.querySelector(".hud")?.dataset.avatar==="celia"')){
        await delay(300)
        console.log(await evalPage('document.querySelector(".hud").getBoundingClientRect().toJSON()'))
        writeFileSync('.artifacts/mission.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'))
        shot=true
      }
      if(stage==='won'&&await evalPage('location.search')===route)break
    }
    assert.ok(shot,'Celia appeared during gameplay')
    assert.equal(stage,'won')
    assert.equal(await evalPage('document.querySelector(".hud").dataset.avatar'),'celia')
    assert.equal(await evalPage('getComputedStyle(document.querySelector(".hud")).display'),'flex')
    assert.equal(await evalPage('document.querySelectorAll("canvas").length'),1)
    assert.equal(await evalPage('document.querySelector(".hud").dataset.events'),'core,relay,detour,portal,cross,intro,west,east,summit')
  }
  assert.ok(urls.some(url=>url.endsWith('/celia.glb')))
  await send('Network.setCacheDisabled',{cacheDisabled:true})
  await send('Network.setBlockedURLs',{urls:['*celia.glb*']})
  await send('Page.navigate',{url:origin+'/?missing-model'})
  for(let i=0;i<100;i++){
    await delay(100)
    if(await evalPage('document.querySelector(".hud")?.dataset.avatar==="robot"'))break
  }
  assert.equal(await evalPage('document.querySelector(".hud")?.dataset.avatar'),'robot')
  assert.equal(await evalPage('document.querySelector(".hud")?.dataset.missionStage'),'core')
  assert.ok(urls.some(url=>url.endsWith('/observatory.json')))
  assert.deepEqual(errors,[])
  for(const url of urls){
    assert.doesNotMatch(url,forbidden)
    assert.ok(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'),url)
  }
  console.log('Dawn Relay passed',new Set(urls))
}finally{
  if(socket?.readyState===1)socket.send(JSON.stringify({id:++serial,method:'Browser.close'}))
  socket?.close()
  child.kill()
  server.httpServer.closeAllConnections()
  server.httpServer.close()
}
