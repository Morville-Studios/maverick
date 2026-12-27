// node tools/qa/browser-delivery11.mjs <generated-game/dist> [installed browser bundle]
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {browserSession} from './browser-session.mjs'

const root=process.argv[2]
const engine=readFileSync(process.argv[3]??'dist/browser/index.js')
const version=JSON.parse(readFileSync(join(root,'version.json')))
const files=new Map(),trace=[]
function asset(id,rev=1){
  const bytes=JSON.stringify({id,rev})
  const path='/stages/'+createHash('sha256').update(bytes).digest('hex')
  files.set(path,bytes)
  return path
}
const shared=asset('shared'),stages=Array.from({length:100},(_,i)=>asset(i)),updated=asset(0,2)
let pointerChecks=0,served=0
const server=createServer((request,response)=>{
  const {pathname,searchParams}=new URL(request.url,'http://localhost')
  const send=(type,data,cache='no-cache')=>response.writeHead(200,{'Content-Type':type,'Cache-Control':cache}).end(data)
  if(files.has(pathname)){
    trace.push(pathname)
    return send('application/json',files.get(pathname),'public,max-age=31536000,immutable')
  }
  if(pathname==='/test')return send('text/html','<!doctype html><title>Stages</title>')
  if(pathname==='/engine.js')return send('text/javascript',engine)
  if(pathname==='/version.json'&&searchParams.has('_t'))pointerChecks++
  if(pathname==='/')served++
  const file=pathname==='/'?'index.html':pathname.slice(1)
  if(file==='version.json'||version.startup.some(entry=>entry.url===file)){
    const type=file.endsWith('.html')?'text/html':file.endsWith('.js')?'text/javascript':
      file.endsWith('.png')?'image/png':'application/json'
    return send(type,readFileSync(join(root,file)))
  }
  response.writeHead(404).end()
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
let browser
try{
  browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??process.env.EDGE??
    (process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
  const {socket}=browser
  let id=0
  async function send(method,params){
    socket.send(JSON.stringify({method,id:++id,params}))
    const signal=AbortSignal.timeout(30000)
    for(;;){
      const msg=JSON.parse((await once(socket,'message',{signal}))[0].data)
      if(msg.id!==id)continue
      if(msg.error||msg.result.exceptionDetails)
        throw Error(msg.error?.message??msg.result.exceptionDetails.exception?.description)
      return msg.result.result?.value
    }
  }
  const evaluate=expression=>send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
  async function until(predicate){
    for(let i=0;i<250;i++){
      if(await predicate())return
      await wait(40)
    }
    throw Error('Timed out: '+predicate+' '+await evaluate('document.body.innerText.slice(-200)'))
  }
  await send('Page.navigate',{url:origin+'/test'})
  await until(()=>evaluate("document.title==='Stages'"))
  await evaluate('('+setup+')('+JSON.stringify({shared,stages,updated,gameId:version.gameId})+')')
  assert.deepEqual([...trace].sort(),[shared,stages[0]].sort())
  assert.equal(await evaluate('go(1)'),1)
  assert.equal(await evaluate('go(0)'),1)
  assert.deepEqual(trace.slice(2),[stages[1]])
  assert.equal(await evaluate('revise()'),2)
  assert.deepEqual(trace.slice(3),[updated])
  assert.equal(await evaluate('offline()'),true)
  assert.equal(await evaluate('updateAtCheckpoint()'),true)
  assert.deepEqual(trace.slice(3),[updated])
  await send('Page.navigate',{url:origin+'/'})
  await until(()=>pointerChecks>=3&&evaluate("!!document.querySelector('details button') && !!document.querySelector('canvas')"))
  assert.equal(await evaluate("document.querySelector('meta[name=game-build]').content"),version.version)
  assert.equal(await evaluate(`(()=>{
    const button=Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Repair / Refresh Game Assets')
    if(!button)return false
    window.confirm=()=>true
    button.click()
    return true
  })()`),true)
  await until(()=>served===2&&pointerChecks>=5)
  const cache=JSON.stringify('maverick:assets:'+encodeURIComponent(version.gameId))
  assert.equal(await evaluate(`(async()=>{
    const {SaveManager}=await import('/engine.js')
    return new SaveManager('fixture').load('checkpoint').data.stage===1 &&
      localStorage.getItem('sound')==='on' && await caches.has('other') && !await caches.has(${cache})
  })()`),true)
  console.log({stages:stages.length,first:2,warm:0,edited:1,pointerChecks,served,build:version.version})
}finally{
  browser?.close()
  server.close()
}

async function setup({shared,stages,updated,gameId}){
  const {LoadingSession,SaveManager,GameAssetDelivery}=await import('/engine.js')
  const session=new LoadingSession({quickPlay:true})
  let active
  window.go=async index=>{
    const id='stage'+index
    await session.run(id,batch=>{
      batch.json(id,stages[index])
      batch.json(id+'-alias',stages[index])
    },undefined,batch=>batch.json('shared',shared)).ready
    if(active)session.releaseScene(active)
    if(!session.has('shared')||session.has(active)||session.get(id)!==session.get(id+'-alias'))
      throw Error('Managed lease or alias failure')
    active=id
    return session.get(id).rev
  }
  window.revise=()=>{
    session.releaseScene(active)
    active=undefined
    stages[0]=updated
    return window.go(0)
  }
  await window.go(0)
  window.offline=async()=>{
    const options={gameId,currentVersion:'1'}
    const file={url:updated,sha256:updated.split('/').pop()}
    const first=new GameAssetDelivery(options)
    await first.readAsset(file)
    first.dispose()
    const second=new GameAssetDelivery({...options,fetcher:async()=>{throw Error('offline')}})
    const bytes=await second.readAsset(file)
    second.dispose()
    return JSON.parse(new TextDecoder().decode(bytes)).rev===2
  }
  window.updateAtCheckpoint=async()=>{
    const events=[]
    const delivery=new GameAssetDelivery({
      gameId,currentVersion:'previous',requireManifest:true,
      reload(){events.push('reload')}
    })
    const declined=await delivery.apply({checkpoint:()=>false})
    const result=await delivery.apply({checkpoint:update=>{
      if(!update.updateAvailable)return false
      new SaveManager('fixture').save('checkpoint',{stage:1})
      events.push('save')
      return true
    }})
    delivery.dispose()
    return declined==='deferred'&&result==='refreshing'&&events.join()==='save,reload'
  }
  await caches.open('other')
  localStorage.setItem('sound','on')
}
