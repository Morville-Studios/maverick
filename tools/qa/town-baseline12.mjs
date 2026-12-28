// Measure the existing exported game in a fresh browser without changing the game.
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

const {chromium}=createRequire(import.meta.url)('playwright')
const [root,output]=process.argv.slice(2)
const server=await preview({configFile:false,build:{outDir:resolve(root)},preview:{host:'127.0.0.1',port:0}})
let browser
try{
  browser=await chromium.launch({channel:'msedge'})
  const page=await browser.newPage({viewport:{width:1120,height:720}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('response',response=>{if(response.status()>=400)console.error(response.status(),response.url())})
  const response=await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/town/?qa')
  assert.equal(response.status(),200)
  await page.waitForFunction(()=>{
    const data=document.querySelector('canvas')?.dataset
    return Number(data?.draws)>0&&Number(data?.people)===3&&
      performance.getEntriesByType('resource').some(r=>r.name.includes('celia-leung.')&&r.name.includes('.glb'))
  },null,{timeout:120000})
  const report=await page.evaluate(async()=>{
    const canvas=document.querySelector('canvas')
    const clock=()=>performance.now()
    const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(clock())))
    const initial=clock()
    const heap=()=>performance.memory?.usedJSHeapSize??null
    const samples=[]
    for(let i=0;i<120;i++)await next()
    const heapBefore=heap()
    let then=clock()
    const start=then
    do{
      const now=await next()
      samples.push(now-then)
      then=now
    }while(then-start<60000)
    const assets=performance.getEntriesByType('resource').filter(r=>r.name.includes('.glb'))
      .map(r=>({name:new URL(r.name).pathname,bytes:r.encodedBodySize,ms:r.duration}))
    const {people,draws,style,weather}=canvas.dataset
    return {browser:navigator.userAgent,width:canvas.width,height:canvas.height,people,draws,style,weather,
      initial,heapBefore,heapAfter:heap(),assets,durationMs:then-start,samples}
  })
  assert.deepEqual(errors,[])
  assert(report.assets.length&&Number(report.people)>0)
  const sorted=report.samples.toSorted((a,b)=>a-b)
  const q=p=>sorted[Math.ceil(sorted.length*p)-1]
  const summary={...report,samples:sorted.length,p50:q(.5),p95:q(.95),p99:q(.99)}
  writeFileSync(output,JSON.stringify(report),{flag:'wx'})
  console.log(JSON.stringify(summary,null,2))
}finally{await browser?.close();await server.close()}
