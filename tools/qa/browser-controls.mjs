// Run from the engine root after npm run build.
import {browserSession} from './browser-session.mjs'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const wav='/examples/kungfu/src/content/audio/sfx-jump.wav'
const files=new Map([
  ['/', ['text/html','<!doctype html><title>Controls</title><body></body>']],
  ['/engine.js',['text/javascript',readFileSync('dist/browser/index.js')]],
  [wav,['audio/wav',readFileSync('.'+wav)]]
])
const app=createServer((req,res)=>{
  const file=files.get(req.url)
  if(!file){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':file[0]}).end(file[1])
})
app.listen(0,'127.0.0.1')
await once(app,'listening')
let browser
try {
  browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??process.env.EDGE??
    (process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
  const {socket}=browser
  let serial=0
  function send(method,params={}){
    return new Promise((resolve,reject)=>{
      const id=++serial,timer=setTimeout(()=>reject(Error(method+' timeout')),30000)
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
  await send('Page.navigate',{url:'http://127.0.0.1:'+app.address().port+'/'})
  for(let i=0;i<100;i++){
    const r=await send('Runtime.evaluate',{expression:'document.title'})
    if(r.result.value==='Controls')break
    await new Promise(resolve=>setTimeout(resolve,50))
  }
  const result=await send('Runtime.evaluate',{expression:'('+check.toString()+')()',returnByValue:true,userGesture:true,awaitPromise:true})
  if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text)
  assert.equal(result.result.value,'ok')
  console.log('Accessibility options, subtitles, remount and spatial audio passed')
}finally{
  browser?.close()
  await app.close()
}

async function check(){
  const {mountGameShell,SoundMixer,GameLog}=await import('/engine.js')
  const host=document.createElement('div')
  host.style.cssText='width:390px;height:600px'
  document.body.appendChild(host)
  const options={storageKey:'settings',accessibility:{reducedMotion:false}}
  const shell=mountGameShell(host,options)
  const set=(name,value)=>{
    const select=host.querySelector('select[aria-label="'+name+'"]')
    select.value=value
    select.dispatchEvent(new Event('change'))
  }
  host.querySelector('[data-options]').click()
  const caption=host.querySelector('[data-subtitles]')
  shell.setSubtitle('Hello <b>world</b>')
  if(caption.innerHTML.includes('<b>')||caption.hidden)throw Error('Unsafe subtitle')
  set('Subtitles','false')
  set('Interface size','2')
  set('Reduced motion','true')
  const dialog=host.querySelector('dialog')
  if(!caption.hidden||getComputedStyle(dialog).fontSize!=='28px'||dialog.scrollWidth>dialog.clientWidth)throw Error('Invalid accessibility layout')
  host.querySelector('[aria-label="Reset graphics"]').click()
  shell.dispose()
  const restored=mountGameShell(host,options)
  const {uiScale,subtitles,reducedMotion}=restored.settings
  if(uiScale!==2||subtitles!==false||!reducedMotion)throw Error('Lost preferences')
  restored.dispose()
  if(host.childElementCount!==0)throw Error('Leaked shell')
  const mixer=new SoundMixer(new GameLog('spatial'),0)
  try{
    mixer.setBusMuted('master',true)
    await mixer.unlock()
    mixer.addSource('jump','/examples/kungfu/src/content/audio/sfx-jump.wav')
    await mixer.preload()
    if(!mixer.setListener3D({position:[1,3,2]}))throw Error('No listener')
    const handle=mixer.playSpatial3D('jump',[4,3,2],{loop:true,near:1,far:10})
    if(!handle)throw Error('Missing 3D audio')
    handle.move([3,1,1])
    handle.setEnvironment({lowpassHz:600,gain:0.8})
    mixer.stopAll()
    if(handle.active)throw Error('Leaked source')
  }finally{mixer.dispose()}
  return 'ok'
}
