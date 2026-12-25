import test from 'node:test'
import assert from 'node:assert/strict'
import * as production from '../dist/production.js'
import {check} from './render-stream19.mjs'
test('019-E1 scene residency, rapid travel, prefetch, pressure and eviction',async()=>{
  const report=await check(production)
  assert.equal(report.length,2)
})
