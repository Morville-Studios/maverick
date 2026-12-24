import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import path from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {preview} from 'vite'
import {browserSession} from './browser-session.mjs'

const windows=process.platform==='win32'
async function exercise(url,mobile,disconnect){
  const {socket,close}=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??process.env.EDGE??
    (windows?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
  let serial=0
  const errors=[]
  const pending=new Map()
  socket.onmessage=({data})=>{
    const message=JSON.parse(data)
    if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.exception?.description)
    pending.get(message.id)?.(message)
  }
  function send(method,params={}){
    return new Promise((resolve,reject)=>{
      const id=++serial
      const timer=setTimeout(()=>reject(Error(method+' timed out')),30000)
      pending.set(id,message=>{
        clearTimeout(timer)
        pending.delete(id)
        if(message.error)reject(Error(message.error.message))
        else resolve(message.result)
      })
      socket.send(JSON.stringify({id,method,params}))
    })
  }
  async function read(expression){
    const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description)
    return result.result.value
  }
  async function until(expression){
    for(let i=0;i<200;i++){
      assert.deepEqual(errors,[])
      if(await read(expression))return
      await wait(50)
    }
    console.log(await read("JSON.stringify([document.visibilityState,window.game?.hiddenPause,window.game?.IsPaused,window.game?.frames,window.game?.visits,document.activeElement.tagName])"))
    throw Error('Timeout waiting for '+expression+' at '+url)
  }
  try{
    await send('Runtime.enable')
    await send('Page.enable')
    if(mobile){
      await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
      await send('Emulation.setTouchEmulationEnabled',{enabled:true})
    }
    await send('Page.navigate',{url})
    await until('window.game?.frames>2&&game.visits===1')
    const green=await read(`new Promise(resolve=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      const pixel=new Uint8Array(4)
      let attempts=0
      function sample(){
        gl.readPixels(10,10,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if(pixel[1]>200||++attempts===120)resolve(Array.from(pixel))
        else requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })`)
    assert.ok(green[1]>200&&green[0]<32&&green[2]<32,JSON.stringify(green))
    if(mobile){
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:54,y:54}]})
      await until('game.touches>0')
      await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await until('navigator.serviceWorker.controller!==null')
    }else{
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA'})
      await until('game.keys>0')
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA'})
    }
    await until("game.Sounds.audioTime>0&&game.Sounds.getBusVolume('master')===.42")
    const frames=await read('game.frames')
    await send('Page.setWebLifecycleState',{state:'frozen'})
    await wait(200)
    await send('Page.setWebLifecycleState',{state:'active'})
    const other=await send('Target.createTarget',{url:'about:blank'})
    await send('Page.bringToFront')
    await send('Target.closeTarget',{targetId:other.targetId})
    await until('game.hiddenPause&&!game.IsPaused&&game.frames>'+frames)
    await disconnect?.()
    await send('Page.reload')
    await until('window.game?.visits===2&&game.frames>2')
    console.log(mobile?'Mobile-emulated offline reload':'Desktop reload','passed',green)
  }finally{close()}
}

export async function verifyDelivery(out){
  const exe=path.join(out,windows?'windows/content/probe.exe':'linux/content/probe')
  const child=spawn(exe,['--serve'],{windowsHide:true,stdio:['ignore','pipe','inherit']})
  try{
    const [address]=await once(child.stdout,'data',{signal:AbortSignal.timeout(10000)})
    await exercise(String(address).trim()+'/',false)
  }finally{child.kill()}
  const web=await preview({configFile:false,root:out,build:{outDir:'mobile'},preview:{host:'127.0.0.1',port:0}})
  let closed=false
  const stop=async()=>{if(!closed){closed=true;await web.close()}}
  try{await exercise(web.resolvedUrls.local[0],true,stop)}finally{await stop()}
}
