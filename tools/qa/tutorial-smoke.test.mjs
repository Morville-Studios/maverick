import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tutorialSmoke} from './tutorial-smoke.mjs'

for(const fail of [false,true])test('tutorial cleanup after '+(fail?'navigation error':'success'),{timeout:15000},async()=>{
  const closed=[]
  let url,checks=0
  const page={on(){},close:()=>closed.push('page'),async goto(target){
    url=target
    checks++
    if(fail)throw Error('navigation error')
    if(checks===1)assert.equal((await fetch(new URL('/missing-audit-page.html',target))).status,404)
    return fetch(target).then(r=>({status:()=>r.status}))
  }}
  const context={newPage:()=>page,close:()=>closed.push('context')}
  const browser={newContext:()=>context,close:()=>closed.push('browser')}
  const run=tutorialSmoke({launch:()=>browser})
  if(fail)await assert.rejects(run,/navigation error/)
  else await run
  assert.equal(checks,fail?1:7)
  assert.deepEqual(closed,['page','context','browser'])
  await assert.rejects(fetch(url),/fetch failed/)
})
