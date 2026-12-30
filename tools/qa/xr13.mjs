import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {emulateHeadset} from '../../examples/spatial/headset.mjs'
import {installFixture} from './xr13-fixture.mjs'
import {instrumentSessions} from './xr13-device.mjs'

async function advance(page,town){
  if(town){
    await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas')?.dataset.targets??'[]')[2]==='pad1')
    await page.mouse.click(...await page.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.points)[2]))
    await page.waitForFunction(()=>document.querySelector('canvas').dataset.pad==='1')
  }else{
    await page.waitForSelector('#signal-run[data-step="0"]')
    for(const [i,key] of ['d','w','Space'].entries()){
      await page.keyboard.down(key)
      await page.waitForSelector('#signal-run[data-step="'+(i+1)+'"]')
      await page.keyboard.up(key)
      await page.waitForSelector('#signal-run[data-held=""]')
    }
  }
}

async function evaluate(page,town){
  const button=town?'#enter':'#room-vr',status=town?'#note':'#room-backend'
  const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:30000})
  const ready=()=>wait(key=>{
    const el=document.querySelector(key)
    return el&&!el.disabled&&!el.hidden&&el.textContent==='Enter VR'
  },button)
  await ready()
  await advance(page,town)
  async function enter(mode){
    await page.evaluate(({button,mode})=>{
      audit.mode=mode
      stereo.initialVisibility=mode==='overlay'?'visible-blurred':'visible'
      stereo.holdSpace=mode==='timeout'
      stereo.stall=false
      document.querySelector(button).click()
    },{mode,button})
  }
  async function restored(){
    await ready()
    await wait(town=>town?document.querySelector('canvas').dataset.held==='false':
      document.querySelector('#signal-run').dataset.held==='',town)
    assert.equal(await page.evaluate(town=>town?document.querySelector('canvas').dataset.pad:
      document.querySelector('#signal-run').dataset.checkpoint,town),town?'1':'3')
    for(const row of await page.evaluate(()=>audit.report()))
      assert.deepEqual(row,{ended:true,pending:0,listeners:[]})
  }
  for(const [mode,message] of [['deny','permission denied'],['timeout','setup timed out'],['mono','No stereo frame']]){
    await enter(mode)
    await wait(([key,message])=>document.querySelector(key)?.textContent.includes(message),[status,message])
    assert.ok(await page.locator(status).isVisible())
    await restored()
    if(mode==='timeout')await page.evaluate(()=>resumeSpace())
  }
  for(const mode of ['overlay','reentry']){
    await enter(mode)
    await wait(key=>document.querySelector(key).textContent==='Exit VR'&&stereo.eyes?.length===2,button)
    assert.ok(await page.evaluate(()=>!stereo.error&&stereo.eyes.every(n=>n>1)))
    const [active]=await page.evaluate(()=>audit.report().filter(row=>!row.ended))
    assert.equal(active.pending,1)
    for(const type of ['selectstart','selectend','squeezestart','squeezeend','inputsourceschange','visibilitychange'])
      assert.equal(active.listeners.filter(event=>event===type).length,1,type)
    if(mode==='overlay'){
      await page.evaluate(()=>{setHeadsetVisibility('visible');audit.tracking=false})
      await wait(()=>audit.lost)
      await page.evaluate(()=>{audit.tracking=true;audit.restored=stereo.frames})
      await wait(()=>stereo.frames>=audit.restored+3)
      await page.locator(button).evaluate(el=>el.click())
    }else await page.evaluate(()=>audit.session.end())
    await restored()
  }
  assert.deepEqual(await page.evaluate(()=>[audit.requests,audit.peakSessions,audit.peakCallbacks]),[5,1,1])
}

const [consumer,room,template,...names]=process.argv.slice(2)
if(!consumer)throw Error('Supply the isolated consumer path')
const targets=names.length?names:[...(room?['signal']:[]),...(template?['room']:[]),'town']
for(const name of targets){
  assert.ok(['room','signal','town'].includes(name),'Unknown XR fixture')
  if(name!=='town')assert.ok(room,'Supply an isolated generated Room')
  if(name==='room')assert.ok(template,'Supply the trusted Room generator module path')
}
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  for(const name of targets){
    const page=await browser.newPage({viewport:{width:800,height:600}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,240))})
    try{
      const version=await installFixture(page,name,consumer,room,template)
      await page.addInitScript({content:'('+emulateHeadset+')();('+instrumentSessions+')();'})
      await page.goto('http://localhost/?qa')
      await evaluate(page,name==='town')
      assert.deepEqual(errors,[])
      console.log({name,version,browser:browser.version(),requests:5,peakSessions:1,peakCallbacks:1})
    }catch(error){
      console.error(name,errors,await page.evaluate(()=>[document.body.innerText.slice(0,310),window.audit?.report()]))
      throw error
    }finally{await page.close()}
  }
}finally{await browser.close()}
