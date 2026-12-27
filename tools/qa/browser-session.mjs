import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'

// Discover the endpoint of the browser we started, even with concurrent QA runs.
export async function browserSession(binary,ff=false,profilePath){
  fs.mkdirSync('.artifacts',{recursive:true})
  const profile=profilePath??fs.mkdtempSync(path.resolve('.artifacts/browser-session-'))
  const args=ff?['-headless','-no-remote','-profile',profile,'--remote-debugging-port','0']:
    ['--headless=new','--edge-skip-compat-layer-relaunch','--no-first-run','--disable-background-networking','--user-data-dir='+profile,'--remote-debugging-port=0']
  const child=spawn(binary,[...args,'about:blank'],{windowsHide:true,stdio:['ignore','pipe','pipe']})
  let address,failed,socket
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
      // Chromium can announce DevTools before its initial tab exists.
      const list='http://'+new URL(address).host+'/json/list'
      let tab
      const signal=AbortSignal.timeout(30000)
      while(!tab){
        if(failed)throw failed
        const response=await fetch(list,{signal})
        assert.ok(response.ok,'Browser tab list unavailable')
        const pages=await response.json()
        tab=pages.find(p=>p.type==='page'&&p.webSocketDebuggerUrl)
        if(!tab)await wait(100,undefined,{signal})
      }
      address=tab.webSocketDebuggerUrl
    }
    socket=new WebSocket(address)
    await once(socket,'open',{signal:AbortSignal.timeout(30000)})
    return {socket,close,exited:once(child,'exit')}
  }catch(error){
    close()
    throw error
  }
  function close(){
    if(!ff&&socket?.readyState===WebSocket.OPEN){
      socket.send(JSON.stringify({id:2147483647,method:'Browser.close'}))
      return
    }
    socket?.close()
    child.kill()
  }
}
