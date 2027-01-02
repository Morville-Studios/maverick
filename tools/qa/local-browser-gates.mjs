import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {destination,read,verify} from './npm-release.mjs'

// Playwright stays outside the engine package. Resolve it before opening any browser.
const require=createRequire(import.meta.url)
assert.equal(require('playwright/package.json').version,'1.66.1')
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
const [pkg]=verify(revision)
const consumer=mkdtempSync(join(tmpdir(),'maverick-local-'))
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
try{
  writeFileSync(join(consumer,'package.json'),'{"private":true}')
  run(process.env.npm_execpath,'install','--prefix',consumer,'--ignore-scripts',
    '--no-audit','--no-fund',join(destination,pkg.filename))
  const lock=read(join(consumer,'package-lock.json'))
  assert.equal(lock.packages['node_modules/'+pkg.name].integrity,pkg.integrity)
  console.log('Local browser smoke',revision,pkg.version,pkg.integrity)
  run('tools/qa/installed-browser14.mjs',consumer)
  run('tools/qa/tutorial-smoke.mjs')
  run('tools/qa/browser-matrix12.mjs','--installed13',consumer)
  run('tools/qa/browser-matrix12.mjs')
  console.log('Local browser smoke passed. Physical hardware and visual acceptance are separate.')
}finally{
  rmSync(consumer,{recursive:true,force:true,maxRetries:4})
}
