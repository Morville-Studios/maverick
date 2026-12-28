import test from 'node:test'
import assert from 'node:assert/strict'
import {checkStartupTransfer} from './npm-game.mjs'
import {assertEngineOnly} from './npm-boundary.mjs'
import {byteLimits,checkBytes} from './distribution-budgets12.mjs'

test('REL12-04 holds all four approved byte limits including the last whole byte',()=>{
  assert.deepEqual(byteLimits,{archive:936093,installed:3768446,blank:673556,room:820887})
  for(const [metric,limit] of Object.entries(byteLimits)){
    assert.equal(checkBytes(metric,limit),limit)
    assert.throws(()=>checkBytes(metric,limit+1),/exceeds/)
    assert.throws(()=>checkBytes(metric,undefined),/Missing/)
    if(['blank','room'].includes(metric))
      assert.throws(()=>checkStartupTransfer([{file:'main.js',encoded:limit+1}],metric,limit),/exceeds/)
  }
})

test('REL12-04 counts startup bytes, catches a single extra byte and an unused download',()=>{
  const starter=[{file:'index.html',encoded:1},{file:'main.js',encoded:99}]
  assert.equal(checkStartupTransfer(starter,'blank',100),100)
  assert.throws(()=>checkStartupTransfer(starter,'blank',99),/exceeds/)
  for(const file of ['extra.wasm','meshopt_decoder.js','basis_transcoder.js','extra.worker.js'])
    assert.throws(()=>checkStartupTransfer([...starter,{file,encoded:1}],'blank'),/accelerator/)
})
test('REL12-03 rejects test routes and remote handlers without rejecting public APIs',()=>{
  for(const entry of ['node_modules/@modelcontextprotocol/sdk','node_modules/@modelcontextprotocol/client',
    'tools\\qa\\fixture.mjs','__maverick_debug','/__maverick_scenario','/__maverick/remote',
    'stage12.mjs','render-scenario12.mjs']){
    assert.throws(()=>assertEngineOnly(entry,'fixture'),/remote control/)
  }
  assertEngineOnly('Game.beginReplay() FixedReplay.verify()','fixture')
})
