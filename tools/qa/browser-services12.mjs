// PERF-11 is an optional, local probe. Do not import this from a game.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {serve} from '../../packages/render3d/server.mjs'
import {serviceChecks} from './service-probes12.mjs'

const engines=createRequire(import.meta.url)('playwright')
const targets=process.argv.length>2?process.argv.slice(2):['chromium','firefox','webkit']
const {server,url}=await serve()
const expected=['OffscreenCanvas','ImageBitmap','WebCodecs','Web Audio','AudioWorklet','IndexedDB',
  'Origin-private storage','Service workers','Web Locks','Compression Streams','Resource Timing',
  'Navigation Timing','PerformanceObserver','WebTransport','WebRTC']
try{
  for(const name of targets){
    const browser=await engines[name].launch()
    try{
      const page=await browser.newPage()
      const errors=[]
      page.on('pageerror',error=>errors.push(error.message))
      const response=await page.goto(url+'delivery')
      assert.equal(response.status(),200)
      const report=await page.evaluate(serviceChecks)
      assert.deepEqual(report.map(row=>row.name),expected)
      for(const row of report){
        assert(row.blocked,'Missing blocked-path control '+row.name)
        for(const ms of [row.ms,row.blockedMs])assert(Number.isFinite(ms)&&ms>=0,row.name)
      }
      assert.deepEqual(errors,[])
      console.log(JSON.stringify({name,version:browser.version(),report}))
    }finally{await browser.close()}
  }
}finally{server.close()}
