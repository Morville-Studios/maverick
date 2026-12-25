import assert from 'node:assert/strict'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import {preview} from 'vite'
import {browserSession} from '../../../tools/qa/browser-session.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const server = await preview({root, configFile:false, preview:{host:'127.0.0.1', port:0}})
let browser
try {
  browser = await browserSession(process.env.MAVERICK_CHROMIUM_PATH ?? (process.platform === 'win32'
    ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome'))
  let counter = 0
  const signal = AbortSignal.timeout(90000)
  async function send(method, params={}) {
    const id = ++counter
    browser.socket.send(JSON.stringify({id,method,params}))
    while (true) {
      const msg = JSON.parse((await once(browser.socket,'message',{signal}))[0].data)
      if (msg.id !== id) continue
      assert.ifError(msg.error)
      if (msg.result.exceptionDetails) throw Error(msg.result.result.description)
      return msg.result
    }
  }
  async function js(expression) {
    return (await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
  }
  async function ready() {
    for (let i=0; i<240; i++) {
      if (await js('document.querySelector("#choice")?.disabled === false')) {
        assert.equal(await js('document.querySelectorAll("#sea canvas").length'), 1)
        return js('document.querySelector("#backend").textContent')
      }
      await wait(100)
    }
    throw Error('View unavailable')
  }
  async function choose(value) {
    await js('document.querySelector("#choice").value="'+value+'";document.querySelector("#choice").onchange()')
    return ready()
  }
  const score = () => js('document.querySelector("#score").textContent')
  await send('Emulation.setDeviceMetricsOverride',{width:900,height:830,deviceScaleFactor:1,mobile:false})
  await send('Page.navigate',{url:server.resolvedUrls.local[0]})
  const initial = await ready()
  assert.match(initial, /^Auto → Web/)
  assert.match(await score(), /^4\/9/)
  if (process.argv.includes('--picture')) {
    const image = await send('Page.captureScreenshot',{format:'png'})
    writeFileSync('.artifacts/beacon.png', Buffer.from(image.data,'base64'))
  }
  await js('window.dispatchEvent(new KeyboardEvent("keydown",{key:"1"}))')
  const before = await score()
  assert.match(before, /1 moves? /)
  assert.equal(await choose('webgl2'), 'WebGL2 → WebGL2')
  assert.equal(await score(), before)
  const captured = await js(`new Promise(resolve => {
    const click = HTMLAnchorElement.prototype.click
    HTMLAnchorElement.prototype.click = async function() {
      HTMLAnchorElement.prototype.click = click
      const file = await (await fetch(this.href)).blob()
      resolve({name:this.download,type:file.type,size:file.size})
    }
    document.querySelector('#save').click()
  })`)
  assert.equal(captured.type, 'image/png')
  assert.equal(captured.name, 'beacon-1.png')
  assert.ok(captured.size > 5000)
  const gpu = await choose('webgpu')
  if (initial.endsWith('WebGPU')) assert.equal(gpu, 'WebGPU → WebGPU')
  assert.equal(await score(), before)
  await js('document.querySelector("#retry").onclick()')
  await ready()
  assert.equal(await score(), before)
  await js('document.querySelector("#undo").click()')
  assert.match(await score(), /0 moves/)
  await send('Emulation.setDeviceMetricsOverride',{width:360,height:740,deviceScaleFactor:1,mobile:true})
  await wait(300)
  assert.equal(await js('document.documentElement.scrollWidth <= innerWidth'), true)
  await js('const c=document.querySelector("canvas"),r=c.getBoundingClientRect();c.dispatchEvent(new MouseEvent("click",{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}))')
  assert.match(await score(), /^9\/9/)
  await js('document.querySelector("#next").click()')
  assert.match(await js('document.querySelector("#stage").textContent'), /Outer reefs/)
  await js('document.querySelector("#hint").click()')
  assert.match(await js('document.querySelector("#message").textContent'), /Try signal 1/)
  await js('Object.defineProperty(navigator,"gpu",{value:undefined})')
  assert.equal(await choose('auto'), 'Auto → WebGL2')
  assert.equal(await choose('webgpu'), 'Auto → WebGL2')
  assert.match(await js('document.querySelector("#reason").textContent'), /WebGL2/)
  console.log(initial, gpu, 'recovery, input, mobile picking and fallback passed')
} finally {
  browser?.close()
  await server.close()
}
