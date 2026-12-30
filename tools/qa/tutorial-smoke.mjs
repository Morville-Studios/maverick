import {closeServer} from './with-test-browser.mjs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'

const pages=['index.html','01-quick-start.html','05-camera2d.html','07-isometric-and-pathfinding.html',
  '08-input-controls.html','12-web-audio.html','15-cache-busting-and-updates.html']

export async function tutorialSmoke(chromium){
  const server=await preview({configFile:false,appType:'mpa',root:resolve('docs'),build:{outDir:resolve('docs/tutorial')},
    preview:{host:'127.0.0.1',port:0}})
  const cleanup=[()=>closeServer(server)]
  try{
    const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
    cleanup.unshift(()=>browser.close())
    const context=await browser.newContext()
    cleanup.unshift(()=>context.close())
    const page=await context.newPage()
    cleanup.unshift(()=>page.close())
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    for(const file of pages){
      const response=await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/'+file,
        {waitUntil:'networkidle',timeout:30000})
      assert.equal(response.status(),200,file)
    }
    assert.deepEqual(errors,[])
  }finally{
    const failures=[]
    for(const close of cleanup){
      let timer
      try{
        await Promise.race([close(),new Promise((_,reject)=>{
          timer=setTimeout(()=>reject(Error('Tutorial resource did not close')),5000)
        })])
      }catch(error){failures.push(error)}
      finally{clearTimeout(timer)}
    }
    if(failures.length)throw new AggregateError(failures,'Tutorial cleanup failed')
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await tutorialSmoke(createRequire(import.meta.url)('playwright').chromium)
