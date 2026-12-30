import {closeServer} from './with-test-browser.mjs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {checkSaveSessions} from './save-sessions.mjs'
import {checkSessionMenu} from './session-menu13.mjs'
import {checkPlayerMenu} from './player-menu13.mjs'
import {checkInstalledRendering,installedRenderer} from './installed-browser13.mjs'
import {checkGameRevisions} from './game-revisions.mjs'
import {checkGraphicsLayout,checkShellPreferences} from './shell-preferences.mjs'

const {chromium,firefox,webkit}=createRequire(import.meta.url)('playwright')
const project=path=>import(new URL('../../packages/render3d/'+path,import.meta.url))
const {serve}=await project('server.mjs')
const {check:replay}=await project('test/render-scenario12.mjs')
const shadows=await project('test/render-shadow12.mjs')
const installed=process.argv[2]==='--installed13'?await installedRenderer(process.argv[3]):null
if(installed)process.env.MAVERICK_RENDERER_DIST=installed.path
const {server,url}=await serve(0,installed?.modules)

async function navigate(page,path){
  console.log('Checking',path)
  const response=await page.goto(url+path)
  assert.equal(response.status(),200,'Missing route '+path)
}

async function production(page){
  const entry='<!doctype html><button>Play</button><output></output><canvas tabindex="0"></canvas>'+
    '<script type="module" src="/production-stage12.mjs"></script>'
  await page.route('**/play12*',route=>route.fulfill({contentType:'text/html',body:entry}))
  await page.route('**/production-stage12.mjs',route=>route.fulfill({contentType:'text/javascript',
    path:fileURLToPath(new URL('./production-stage12.mjs',import.meta.url))}))
  await navigate(page,'play12?test=1&stage=98&coins=999')
  await page.getByText('Play',{exact:true}).click()
  await page.waitForFunction(()=>document.querySelector('output').value)
  const read=()=>page.evaluate(()=>JSON.parse(document.querySelector('output').value))
  const before=await read()
  assert.deepEqual(before,{stage:'stage-1',coins:5,x:0})
  for(const route of ['__maverick/ide','scenario','mcp','test/entry-98','debug/grant']){
    const result=await page.request.post(url+route,{data:{stage:98,coins:500}})
    assert.equal(result.status(),404,route)
  }
  await page.evaluate(()=>{
    for(const name of ['grant','__maverick_ide','__scenario','__officeTest'])
      if(name in window)throw Error('Test control present '+name)
    window.postMessage({command:'grant',coins:500,stage:98},location.origin)
  })
  await page.locator('canvas').focus()
  await page.keyboard.down('ArrowRight')
  try{await page.waitForFunction(()=>JSON.parse(document.querySelector('output').value).x>0)}
  finally{await page.keyboard.up('ArrowRight')}
  const after=await read()
  assert.deepEqual({...after,x:0},before)
}

async function office(page){
  await navigate(page,'office?test')
  try{await page.waitForFunction(()=>!!window.__officeTest,null,{timeout:120000})}
  catch(error){
    console.error('Office status',await page.locator('#status').textContent({timeout:3000}))
    throw error
  }
  const state=await page.evaluate(()=>{
    const {world,viewport}=window.__officeTest
    return {z:world.player.z,joints:Object.keys(viewport.joints('player')).length}
  })
  assert.ok(state.joints>0)
  await page.locator('#hud').focus()
  await page.keyboard.down('ArrowUp')
  try{await page.waitForFunction(z=>window.__officeTest.world.player.z<z-.1,state.z)}
  finally{await page.keyboard.up('ArrowUp')}
}

async function checkReplay(page){
  console.log('Running 600 steps and 20 restarts')
  const receipt=await page.evaluate(replay)
  assert.deepEqual(receipt.firstMismatch,[137,null])
  assert.equal(receipt.frames,600)
  assert.equal(receipt.resets,20)
}

async function run(name,launcher){
  const browser=await launcher.launch(name==='edge'?{channel:'msedge'}:
    name==='chromium'?{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']}:{})
  const errors=[]
  console.log(name,browser.version())
  try{
    const page=await browser.newPage({viewport:{width:960,height:720}})
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('response',response=>{
      if(response.status()>=400&&response.url()!==url+'missing12')
        errors.push(response.status()+' '+response.url())
    })
    page.on('requestfailed',request=>{
      if(['script','document'].includes(request.resourceType())&&request.url()!==url+'missing12')
        errors.push(request.url()+' '+request.failure()?.errorText)
    })
    if(installed){
      await navigate(page,'delivery')
      assert.ok(await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')),'WebGL2 required')
      await checkInstalledRendering(page,installed.version)
      await checkReplay(page)
      assert.deepEqual(errors,[])
      console.log('Packed',installed.version,'M1–M7 and deliberate mismatch controls passed')
      return
    }
    assert.equal((await page.request.get(url+'missing12')).status(),404)
    await assert.rejects(navigate(page,'missing12'),/Missing route missing12|ERR_HTTP_RESPONSE_CODE_FAILURE.*missing12/)
    await page.route('**/shell12',route=>route.fulfill({contentType:'text/html',
      body:'<!doctype html><main style="width:min(640px,95vw);height:360px"></main>'}))
    // The session worker and main document must load the standalone entry.
    await page.route('**/engine.js',route=>route.fulfill({path:resolve('dist/browser/index.js'),contentType:'text/javascript'}))
    await navigate(page,'shell12')
    const evaluate=expression=>page.evaluate(expression)
    const input=await page.evaluate(async()=>{
      const {InputManager}=await import('/engine.js')
      const manager=new InputManager()
      manager.bindAction('right',['ArrowRight'])
      return [true,true,false].map(down=>{
        manager.setKeyState('ArrowRight',down)
        manager.update()
        return [manager.isActionPressed('right'),manager.isActionJustPressed('right'),manager.isActionJustReleased('right')]
      })
    })
    assert.deepEqual(input,[[true,true,false],[true,false,false],[false,false,true]])
    await checkSaveSessions(evaluate)
    await checkSessionMenu(browser,url,resolve('dist/browser/index.js'))
    await checkPlayerMenu(browser,url,resolve('dist/browser/index.js'))
    await checkGameRevisions(evaluate)
    if(name==='edge'||name==='chromium'){
      const cdp=await page.context().newCDPSession(page)
      const send=(method,params)=>cdp.send(method,params)
      await checkGraphicsLayout(send,evaluate)
      await checkShellPreferences(send,evaluate)
    }
    await page.unroute('**/engine.js')
    await navigate(page,'delivery')
    const supported=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))
    if(supported){
      if(name==='chromium'||name==='edge'){
        const reports=await page.evaluate(shadows.check,shadows.fixture())
        assert.deepEqual(reports.map(r=>r.frames),[48,48])
        console.log(name,'Moving shadow edge and step errors',reports.map(r=>[r.maxError,r.maxStepError]))
      }
      await checkReplay(page)
      await production(page)
      await office(page)
      console.log(name,'replay, input, recovery, ordinary Play, actor loading and Office passed')
    }else{
      console.log(name,'WebGL2 unavailable. Unsupported starter, replay, recovery and Office rendering.')
      assert.notEqual(name,'chromium','Chromium must support WebGL2')
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
try{
  const available={chromium,firefox,webkit,edge:chromium}
  const names=installed?['chromium']:process.argv.length>2?process.argv.slice(2):['chromium','firefox','webkit']
  for(const name of names)await run(name,available[name])
}finally{
  await closeServer(server)
}
