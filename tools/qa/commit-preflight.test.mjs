import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const verifier='tools/qa/commit-preflight.mjs'
const parity='examples/circus/test/bundle-parity.mjs'
const bundle='docs/tutorial/maverick.esm.js'
test('staged snapshot catches hidden worktree repairs, missing dependencies and stale code',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'maverick-proof-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true,maxRetries:3}))
  const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('GIT_')))
  const git=(...args)=>execFileSync('git',args,{cwd:dir,env})
  const write=(file,data)=>{
    const target=path.join(dir,file)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.writeFileSync(target,data)
  }
  const run=expected=>{
    const result=spawnSync(process.execPath,[verifier],{cwd:dir,env,encoding:'utf8'})
    const log=result.stderr+result.stdout
    assert.equal(result.status,expected?1:0,log)
    assert.ok(log.replaceAll('\\','/').includes(expected??'Staged checkout passed'),log)
    console.log('Verified',expected??'complete staged checkout')
  }
  git('init','--quiet')
  write(verifier,fs.readFileSync(new URL('./commit-preflight.mjs',import.meta.url)))
  write(parity,fs.readFileSync(new URL('../../'+parity,import.meta.url)))
  write('tools/qa/sync-headless.mjs','')
  write('packages/render3d/test/run-unit.mjs','')
  write('.github/workflows/ci.yml','- run: node tools/qa/proof.mjs')
  write('.github/workflows/publish-npm.yml','')
  const manifest={name:'example',version:'1.0.0',private:true,scripts:{
    typecheck:'node src/main.mjs',test:'node test/check.mjs','check:circus-bundle':'node '+parity+' --check'
  }}
  for(const directory of ['.','packages/render3d','examples/kungfu','examples/spatial']){
    write(directory+'/package.json',JSON.stringify(manifest))
    write(directory+'/package-lock.json',JSON.stringify({name:'example',version:'1.0.0',lockfileVersion:3,packages:{'':manifest}}))
  }
  write('src/main.mjs',"import './implementation.mjs'")
  write('test/check.mjs',"import './data.mjs'")
  write(bundle,'stale')
  write('dist/browser/index.js','correct')
  git('add','-f','.')
  for(const file of ['tools/qa/proof.mjs','src/implementation.mjs','test/data.mjs']){
    write(file,'export default 1')
    run(file)
    git('add','-f',file)
  }
  write(bundle,'correct')
  run(bundle)
  git('add','-f',bundle)
  write(bundle,'broken in working tree')
  write('src/implementation.mjs','throw Error("unstaged")')
  run()
  assert.equal(fs.readFileSync(path.join(dir,bundle),'utf8'),'broken in working tree')
})
