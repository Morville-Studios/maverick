import assert from 'node:assert/strict'
import {installedBrowserCheck} from './installed-browser019.mjs'

const report=await installedBrowserCheck(process.argv[2],'./component-game019.ts',null)
console.log(JSON.stringify(report,null,2))
assert.equal(report.results.length,24)
assert.ok(report.results.every(row=>row.pass),'D2 budget exceeded')
