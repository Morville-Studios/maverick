import {browserSession} from './browser-session.mjs'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'

export async function browserFixture(check){
const encoded=readFileSync(process.argv[2]??'dist/browser/index.js').toString('base64')
const browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
  ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
try{
  const expression='('+check+')("data:text/javascript;base64,'+encoded+'").catch(e=>({error:String(e),step:window.phase,stack:e?.stack?.slice(0,200)}))'
  browser.socket.send(JSON.stringify({method:'Runtime.evaluate',id:1,params:{expression,awaitPromise:true,returnByValue:true}}))
  const signal=AbortSignal.timeout(120000)
  for(;;){
    const message=JSON.parse((await once(browser.socket,'message',{signal}))[0].data)
    if(message.id!==1)continue
    if(message.error||message.result.exceptionDetails)throw Error(message.error?.message??message.result.exceptionDetails?.exception?.description?.slice(0,300)??message.result.exceptionDetails?.text)
    const report=message.result.result.value
    if(report?.error)throw Error(JSON.stringify(report))
    return report
  }
}finally{browser.close()}

}
