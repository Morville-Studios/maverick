// Run after build. Optional argument points at the installed package browser entry.
import {browserSession} from './browser-session.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {once} from 'node:events'

async function run(url){
  const {runBrowserJobs}=await import(url)
  const tasks=Array.from({length:1000},(_,i)=>({id:String(i),input:i,dependsOn:i>=16?[String(i-16),String(i-15)]:[]})).reverse()
  function solve({input,dependencies}){
    if(dependencies.some(n=>!Number.isFinite(n)))throw Error('Read before ready')
    return (input+dependencies.reduce((a,b)=>a+b,0))%100000
  }
  const expected=JSON.stringify([...await runBrowserJobs(tasks,solve)])
  const workerURL=URL.createObjectURL(new Blob(['onmessage=e=>postMessage(('+solve+')(e.data))'],{type:'text/javascript'}))
  let started=0
  const worker=()=>{started++;return new Worker(workerURL)}
  const fail=()=>{throw Error('Unexpected fallback')}
  try{
    for(const count of [2,4]){
      const actual=await runBrowserJobs(tasks,fail,{worker,count})
      if(JSON.stringify([...actual])!==expected)throw Error('Mismatched results')
    }
    const controller=new AbortController()
    const pending=runBrowserJobs(tasks,fail,{worker,signal:controller.signal})
    controller.abort()
    try{ await pending; throw Error('Cancellation failed') }catch(error){ if(error.name!=='AbortError')throw error }
    const fallback=await runBrowserJobs(tasks,solve,{worker:()=>{throw Error('Unavailable')}})
    if(JSON.stringify([...fallback])!==expected)throw Error('Invalid serial fallback')
    tasks.at(-1).dependsOn=['999']
    try{await runBrowserJobs(tasks,fail,{worker});throw Error('Accepted invalid graph')}catch(error){if(!/cycle/.test(error.message))throw error}
    return {started,jobs:tasks.length,agent:navigator.userAgent}
  }finally{ URL.revokeObjectURL(workerURL) }
}

const encoded=readFileSync(process.argv[2]??'dist/browser/index.js').toString('base64')
const browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
  ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
try{
  const expression='('+run+')("data:text/javascript;base64,'+encoded+'")'
  browser.socket.send(JSON.stringify({method:'Runtime.evaluate',id:1,params:{expression,awaitPromise:true,returnByValue:true}}))
  const signal=AbortSignal.timeout(30000)
  for(;;){
    const message=JSON.parse((await once(browser.socket,'message',{signal}))[0].data)
    if(message.id!==1)continue
    if(message.error||message.result.exceptionDetails)throw Error(message.error?.message??message.result.result.description?.slice(0,400))
    const report=message.result.result.value
    assert.equal(report.started,8)
    console.log(report)
    break
  }
}finally{browser.close()}
