import {once} from 'node:events'
import {existsSync,readFileSync} from 'node:fs'
import path from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {withTestBrowser} from './with-test-browser.mjs'

// Share one owned browser, one tab and one debugging connection for a game check.
export async function withGameBrowser(server,check,{flags=[],timeout,requestTimeout=30000}={}){
  const executable=process.env.MAVERICK_CHROMIUM_PATH??process.env.EDGE??
    (process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const args=['--headless=new','--no-first-run','--edge-skip-compat-layer-relaunch','--remote-debugging-port=0',...flags]
  return withTestBrowser(server,args,async(profile,track)=>{
    const signal=AbortSignal.timeout(30000)
    const file=path.join(profile,'DevToolsActivePort')
    while(!existsSync(file))await wait(100,undefined,{signal})
    const port=parseInt(readFileSync(file,'utf8'),10)
    let tab
    while(!tab){
      const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal})).json()
      tab=pages.find(page=>page.type==='page'&&page.webSocketDebuggerUrl)
      if(!tab)await wait(100,undefined,{signal})
    }
    const socket=new WebSocket(tab.webSocketDebuggerUrl)
    track(socket)
    await once(socket,'open',{signal})
    let serial=0
    const pending=new Map(),errors=[]
    const send=(method,params={})=>new Promise((resolve,reject)=>{
      const id=++serial
      const timer=setTimeout(()=>{
        pending.delete(id)
        reject(Error(method+' timed out'))
      },requestTimeout)
      pending.set(id,message=>{
        clearTimeout(timer)
        pending.delete(id)
        const error=message.error??message.result?.exceptionDetails
        if(error)reject(Error(error.exception?.description??error.message??error.text))
        else resolve(message.result)
      })
      socket.send(JSON.stringify({id,method,params}))
    })
    socket.onmessage=({data})=>{
      const message=JSON.parse(data)
      if(message.method==='Runtime.exceptionThrown'){
        const error=message.params.exceptionDetails
        errors.push(error.exception?.description??error.text)
      }
      if(message.method==='Log.entryAdded')console.log(message.params.entry.text)
      pending.get(message.id)?.(message)
    }
    socket.onclose=()=>{
      for(const reply of pending.values())reply({error:{message:'Game test tab closed'}})
    }
    const evaluate=async expression=>(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
    const open=async url=>{
      const target='http://127.0.0.1:'+server.address().port+url
      await send('Page.navigate',{url:target})
      for(let i=0;i<160;i++){
        await wait(100)
        if(await evaluate('location.href==='+JSON.stringify(target)+'&&document.readyState==="complete"'))return
      }
      throw Error('Failed navigation '+url)
    }
    await send('Runtime.enable')
    await send('Page.enable')
    return check({open,send,evaluate,errors})
  },{executable,timeout})
}
