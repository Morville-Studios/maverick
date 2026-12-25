// Bundle an isolated browser probe using the same build and browser as the QA suite.
import {build} from 'vite'
import {once} from 'node:events'
import {browserSession} from './browser-session.mjs'

const entry=process.argv[2]
if(!entry)throw Error('Pass the path of a browser probe exporting run()')
const result=await build({configFile:false,publicDir:false,logLevel:'error',build:{
  target:'es2022',write:false,lib:{entry,formats:['es']},rollupOptions:{output:{codeSplitting:false}}
}})
const code=[result].flat()[0].output.find(c=>c.isEntry).code
const browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
  ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
try{
  const expression='import("data:text/javascript;base64,'+Buffer.from(code).toString('base64')+'").then(m=>m.run()).catch(e=>({failure:String(e).slice(0,400)}))'
  browser.socket.send(JSON.stringify({method:'Runtime.evaluate',id:1,params:{expression,awaitPromise:true,returnByValue:true}}))
  const signal=AbortSignal.timeout(600000)
  for(;;){
    const message=JSON.parse((await once(browser.socket,'message',{signal}))[0].data)
    if(message.id!==1)continue
    if(message.error||message.result.exceptionDetails)throw Error(message.error?.message??message.result.result.description?.slice(0,400))
    if(message.result.result.value.failure)throw Error(message.result.result.value.failure)
    console.log(message.result.result.value)
    break
  }
}finally{browser.close()}
