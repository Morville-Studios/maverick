// node tools/qa/browser-save-slots.mjs [installed package dist/esm/index.js]
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {build} from 'vite'
import {browserSession} from './browser-session.mjs'

mkdirSync('.artifacts',{recursive:true})
const fixture=mkdtempSync(resolve('.artifacts/slot-proof-'))
const profile=mkdtempSync(resolve(fixture,'browser-'))
const entry=resolve(fixture,'game.mjs')
writeFileSync(entry,`
  if(import.meta.env.DEV) void import('./dev-scenarios.mjs')
  export {Game,SaveManager,GameAssetDelivery,createSaveMenu} from 'engine-under-test'
`)
writeFileSync(resolve(fixture,'dev-scenarios.mjs'),`
  window.__MAVERICK_STAGE_JUMP__ = () => fetch('/debug/spawn-cheat')
`)
const result=await build({configFile:false,publicDir:false,mode:'production',
  resolve:{alias:{'engine-under-test':resolve(process.argv[2]??'dist/esm/index.js')}},
  build:{write:false,target:'es2022',lib:{entry,formats:['es']},rollupOptions:{output:{codeSplitting:false}}}})
const output=[result].flat().flatMap(r=>r.output)
for(const file of output){
  assert.doesNotMatch(String(file.code??file.source),/__MAVERICK_STAGE_JUMP__|\/debug\/spawn-cheat|inventoryEditor|jumpToStage/)
  assert.ok(!Object.keys(file.modules??{}).some(name=>/dev-scenarios|maverick-ide|dev-workflow/.test(name)))
}
const engine=output.find(f=>f.isEntry).code
const server=createServer((req,res)=>{
  if(req.url==='/game.js')res.writeHead(200,{'Content-Type':'text/javascript'}).end(engine)
  else if(req.url==='/')res.writeHead(200,{'Content-Type':'text/html'}).end(
    '<!doctype html><title>Saves</title><main style="width:640px;height:360px"></main>')
  else res.writeHead(404).end()
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
try {
  for(const restart of [false,true]){
    const browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
      ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'),false,profile)
    const {socket}=browser
    let serial=0
    function send(method,params={}){
      return new Promise((resolve,reject)=>{
        const id=++serial,timer=setTimeout(()=>reject(Error(method+' timeout')),45000)
        socket.onmessage=({data})=>{
          const msg=JSON.parse(data)
          if(msg.id!==id)return
          clearTimeout(timer)
          if(msg.error)reject(Error(msg.error.message))
          else resolve(msg.result)
        }
        socket.send(JSON.stringify({id,method,params}))
      })
    }
    try {
      await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
      for(let i=0;i<150;i++){
        if((await send('Runtime.evaluate',{expression:'document.title'})).result.value==='Saves')break
        await wait(40)
      }
      const response=await send('Runtime.evaluate',{expression:'('+check.toString()+')('+restart+')',
        returnByValue:true,userGesture:true,awaitPromise:true})
      if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description??response.exceptionDetails.text)
      assert.equal(response.result.value,'ok')
    } finally {
      browser.close()
      await browser.exited
    }
  }
  console.log('Production bundle, save policy, repair, profile choices, process restart and shell-free resume passed')
} finally { server.close() }

async function check(restart){
  const {Game,SaveManager,GameAssetDelivery,createSaveMenu}=await import('/game.js')
  function verify(condition,message){if(!condition)throw Error(message)}
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const gameId='island'
  let progress={stage:restart?0:12},refresh=false,updates=0
  const manager=new SaveManager(gameId)
  const validate=data=>Number.isSafeInteger(data?.stage)
  const slots=manager.slots({validate,manual:3,checkpoint:true,confirmDelete:true,confirmOverwrite:true})
  const capture=()=>progress,restore=data=>{progress=data}
  const saves=createSaveMenu(slots,capture,restore,()=>false)
  const delivery=new GameAssetDelivery({gameId,currentVersion:'1',fetcher:async()=>Response.json({version:'1'}),
    reload:()=>{refresh=true}})
  const repair=()=>delivery.apply({repair:true,checkpoint:()=>slots.save({kind:'checkpoint'},progress).ok})
  const host=document.querySelector('main')
  class Demo extends Game {
    onReady(){}
    onUpdate(){updates++}
    onDraw(){}
    onDisengaged(){}
  }
  const demo=new Demo({name:'Island',viewport:{width:320,height:180}})
  const shell={title:'Island',storageKey:gameId,profile:'auto',independentResolution:true,saves,repair}
  const canvas=demo.mount(host,{shell})
  const get=label=>host.querySelector('[aria-label="'+label+'"]')
  const button=title=>Array.from(host.querySelectorAll('button')).find(el=>el.textContent===title)
  for(let i=0;i<100&&!updates;i++)await frame()
  verify(updates,'Game never started')
  get('Maverick options').click()
  const paused=updates
  await frame();await frame()
  verify(updates===paused&&host.querySelector('dialog').contains(document.activeElement),'Menu pause or keyboard focus')
  if(!restart){
    const change=(target,value)=>{target.value=value;target.dispatchEvent(new Event('change'))}
    for(const scale of ['1','0.8','0.65']){
      change(get('Render scale'),scale)
      for(const mode of ['manual','auto','performance','balanced','quality']){
        change(get('Preview quality'),mode)
        verify(demo.Shell.settings.renderScale===Number(scale)&&demo.Shell.settings.profile===mode,'Profile changed resolution')
      }
    }
    button('Save').click()
    verify(!button('Load').disabled,'Cannot reload a new slot')
    progress={stage:99}
    button('Save').click();button('Delete').click();button('Load').click()
    verify(progress.stage===12,'Confirmation bypass')
    await caches.open(delivery.cacheName)
    get('Repair game files').click()
    for(let i=0;i<120&&!refresh;i++)await frame()
    verify(refresh&&!await caches.has(delivery.cacheName),'Game repair failed')
  } else {
    verify(demo.Shell.settings.profile==='quality'&&demo.Shell.settings.renderScale===.65,'Graphics lost on restart')
    button('Load').click()
    verify(progress.stage===12&&slots.load({kind:'checkpoint'}).value.data.stage===12,'Save lost on process restart')
  }
  get('Close options').click()
  for(let i=0;i<120&&updates===paused;i++)await frame()
  verify(updates>paused&&document.activeElement===canvas,'Game focus or update failed to resume')
  demo.unmount()
  const hardcore=manager.slots({validate})
  demo.mount(host,{shell:{...shell,saves:createSaveMenu(hardcore,capture,restore),
    controls:{graphics:false,audio:false,display:false,repair:false}}})
  verify(!get('Save slot')&&!get('Master volume')&&!get('Maximize')&&!get('Fullscreen')&&
    !get('Render scale')&&!get('Repair game files'),'Disabled controls mounted')
  demo.unmount()
  demo.mount(host,{shell:{...shell,controls:{save:false}}})
  verify(button('Load')&&!button('Save')&&!button('Delete'),'Load only')
  demo.unmount()
  demo.mount(host,{shell:{...shell,controls:{load:false}}})
  verify(!button('Load')&&button('Save'),'Save only')
  demo.unmount()
  demo.mount(host,{shell:false})
  verify(!demo.Shell&&host.children.length===1&&host.firstElementChild.tagName==='CANVAS','Unwanted shell')
  const custom=document.createElement('button')
  custom.textContent='Continue'
  host.appendChild(custom)
  progress={stage:0}
  custom.onclick=()=>{const result=hardcore.load('1');if(result.ok)restore(result.value.data)}
  custom.click()
  verify(progress.stage===0&&!hardcore.save('1',progress).ok,'Custom menu bypassed hardcore')
  custom.onclick=()=>restore(slots.load('1').value.data)
  custom.click()
  verify(progress.stage===12,'Normal mode did not survive hardcore')
  demo.unmount()
  delivery.dispose()
  return 'ok'
}
