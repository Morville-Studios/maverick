// Run after building Management. Drive real keyboard commands in Chromium and Firefox.
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {once} from 'node:events'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'

const font=path.resolve(process.env.MAVERICK_TEST_FONT??'C:/Windows/Fonts/arial.ttf')
const browsers={
  edge:process.env.EDGE??'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  chrome:process.env.MAVERICK_CHROMIUM_PATH??'google-chrome',
  firefox:process.env.FIREFOX_BIN??'C:/Program Files/Mozilla Firefox/firefox.exe'
}
const game=path.resolve('examples/management/dist'), editor=path.resolve('tools/editor')
assert.ok(fs.existsSync(font)&&fs.existsSync(path.join(game,'index.html')),'Build Management and set MAVERICK_TEST_FONT to a local TTF')
const server=createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost').pathname
  const root=url.startsWith('/editor/')?editor:game
  const target=path.resolve(root,url==='/'?'index.html':url.slice(root===editor?8:1))
  const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css'}[path.extname(target)]
  if(!mime||!target.startsWith(root+path.sep)||!fs.existsSync(target)){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Content-Type',mime+'; charset=utf-8')
  res.end(fs.readFileSync(target))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
fs.mkdirSync('.artifacts',{recursive:true})
try{
  for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(browsers)){
    try{await exercise(name)}catch(error){console.error(name,error);process.exitCode=1}
  }
}finally{server.close()}

async function exercise(name){
  const ff=name==='firefox',profile=fs.mkdtempSync(path.resolve('.artifacts/matrix-'))
  const args=ff?['-headless','-no-remote','-profile',profile,'--remote-debugging-port','0']:
    ['--headless=new','--no-first-run','--disable-background-networking','--user-data-dir='+profile,'--remote-debugging-port=0']
  const child=spawn(browsers[name],[...args,'about:blank'],{windowsHide:true,stdio:['ignore','pipe','pipe']})
  let address,failed,socket,serial=0
  child.on('error',error=>failed=error)
  child.on('exit',code=>failed=Error('Browser exited '+code))
  for(const stream of [child.stdout,child.stderr])stream.on('data',data=>{
    const match=/listening on (ws:\/\/[^\s]+)/i.exec(String(data))
    if(match)address=match[1]
  })
  try{
    for(let i=0;i<300&&!address;i++){
      if(failed)throw failed
      await wait(100)
    }
    assert.ok(address,'Browser control unavailable')
    if(ff)address=new URL('/session',address).href
    else{
      const pages=await (await fetch('http://'+new URL(address).host+'/json/list')).json()
      address=pages.find(p=>p.type==='page').webSocketDebuggerUrl
    }
    socket=new WebSocket(address)
    await once(socket,'open')
    function call(method,params={}){
      return new Promise((resolve,reject)=>{
        const id=++serial
        const timeout=setTimeout(()=>reject(Error('Timed out '+method)),60000)
        socket.onmessage=({data})=>{
          const response=JSON.parse(data)
          if(response.id!==id)return
          clearTimeout(timeout)
          if(response.error)reject(Error(response.message??response.error.message))
          else resolve(response.result)
        }
        socket.send(JSON.stringify({id,method,params}))
      })
    }
    const session=ff?await call('session.new',{capabilities:{}}):await call('Browser.getVersion')
    const context=ff?(await call('browsingContext.create',{type:'tab',background:false})).context:null
    console.log(name,ff?session.capabilities.browserVersion:session.product)
    async function evaluate(expression){
      const params={expression,awaitPromise:true}
      const r=ff?await call('script.evaluate',{...params,target:{context}}):
        await call('Runtime.evaluate',{...params,returnByValue:true})
      if(r.exceptionDetails)throw Error(r.exceptionDetails.text+' '+(r.exceptionDetails.exception?.description??''))
      return r.result.value
    }
    async function until(expression){
      for(let i=0;i<150;i++){
        if(await evaluate(expression))return
        await wait(100)
      }
      throw Error('Waiting for '+expression+' failed. '+await evaluate('document.body.innerText.slice(-250)'))
    }
    async function visit(route){
      const url=origin+route
      if(ff)await call('browsingContext.navigate',{context,url,wait:'complete'})
      else await call('Page.navigate',{url})
      await until('location.href==='+JSON.stringify(url)+' && document.readyState==="complete"')
    }
    async function key(code){
      const value=code==='Tab'?'\uE004':'\uE007'
      if(ff)await call('input.performActions',{context,actions:[{type:'key',id:'keyboard',
        actions:[{type:'keyDown',value},{type:'keyUp',value}]}]})
      else for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{
        type,key:code,code,windowsVirtualKeyCode:code==='Tab'?9:13,text:code==='Enter'&&type==='keyDown'?'\r':''})
    }
    if(ff)await call('browsingContext.activate',{context})
    await visit('/')
    if(ff)await until('document.hasFocus()')
    const host='document.querySelector("#maverick-accessibility")'
    const focus='document.activeElement?.textContent?.trim()'
    async function activate(label){
      for(let i=0;i<32;i++){
        if(await evaluate(focus)===label){
          await key('Enter')
          await wait(120)
          return
        }
        await key('Tab')
      }
      throw Error('Could not reach '+label+' by Tab. '+await evaluate(host+'.textContent'))
    }
    await until(host+'?.textContent.includes("Start")')
    await activate('Start')
    await until(host+'?.textContent.includes("Farm")')
    await activate('Walk to store')
    await until('document.querySelector("[role=status][data-maverick-node=objective]")?.textContent.includes("At store")')
    await activate('Collect')
    await until('document.querySelector("[role=status][data-maverick-node=supplies]")?.textContent.includes("Supplies: 1")')
    await activate('Save')
    await activate('Slot 1')
    await activate('Save')
    await activate('Slot 1')
    const dialog='document.querySelector("[role=dialog]:not([inert])")'
    assert.ok(await evaluate('document.querySelectorAll("[role=dialog]").length===2 && document.querySelectorAll("[role=dialog]:not([inert])").length===1'))
    for(let i=0;i<6;i++){
      await key('Tab')
      assert.ok(await evaluate(dialog+'?.contains(document.activeElement)'),'Focus escaped nested dialog')
    }
    await activate('Cancel')
    assert.equal(await evaluate(focus),'Slot 1')
    await activate('Close')
    assert.equal(await evaluate(focus),'Save')
    for(const [width,height] of [[390,844],[844,390],[1280,720]]){
      if(ff)await call('browsingContext.setViewport',{context,viewport:{width,height}})
      else await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
      await wait(250)
      assert.ok(await evaluate('innerWidth==='+width+' && document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector("canvas").getBoundingClientRect().width<=innerWidth+1'),'Overflow at '+width)
    }
    console.log('Keyboard navigation, live labels, nested focus and 3 viewport sizes passed')
    await visit('/editor/font-studio.html')
    await until('!!document.querySelector("#ttf")?.onchange')
    if(ff){
      const element=(await call('script.evaluate',{target:{context},expression:'document.querySelector("#ttf")',awaitPromise:false})).result
      await call('input.setFiles',{context,element:{sharedId:element.sharedId},files:[font]})
    }else{
      const {root}=await call('DOM.getDocument')
      const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#ttf'})
      await call('DOM.setFileInputFiles',{nodeId,files:[font]})
    }
    await until('document.querySelector("#status").textContent.includes("rendered its preview")')
    assert.ok(await evaluate('[...document.fonts].some(f=>f.status==="loaded"&&f.family.startsWith("maverick-preview-"))'))
    assert.ok(await evaluate('document.querySelector("#canvas").getContext("2d").getImageData(0,64,300,64).data.some((n,i)=>i%4===0&&n>100)'))
    console.log('TrueType file decoded and rendered',path.basename(font))
  }finally{
    socket?.close()
    child.kill()
  }
}
