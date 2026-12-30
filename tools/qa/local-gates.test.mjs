import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

test('Husky runs both local gates, propagates failure and preserves unrelated hooks',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'maverick-git-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true,maxRetries:4}))
  const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith('GIT_')))
  env.npm_lifecycle_event='setup:hooks'
  const git=(...args)=>execFileSync('git',args,{cwd,env,encoding:'utf8'}).trim()
  const setup=()=>spawnSync(process.execPath,[resolve('tools/qa/setup-hooks.mjs')],{cwd,env,encoding:'utf8'})
  git('init','--quiet')
  mkdirSync(join(cwd,'.husky'))
  for(const hook of ['pre-commit','pre-push'])copyFileSync('.husky/'+hook,join(cwd,'.husky',hook))
  git('config','--local','core.hooksPath','custom')
  assert.match(setup().stderr,/Custom Git hooks/)
  assert.equal(git('config','--local','core.hooksPath'),'custom')
  git('config','--local','core.hooksPath','.githooks')
  const installed=setup()
  assert.equal(installed.status,0,installed.stderr)
  assert.equal(git('config','--local','core.hooksPath'),'.husky/_')
  writeFileSync(join(cwd,'package.json'),JSON.stringify({private:true,scripts:{
    'check:commit':'node -e "console.error(12345);process.exit(2)"',
    'check:push':'node -e "console.log(98765)"'
  }}))
  const rejected=spawnSync('git',['hook','run','pre-commit'],{cwd,env,encoding:'utf8'})
  assert.ok(rejected.status>0)
  assert.match(rejected.stdout+rejected.stderr,/^12345\r?$/m)
  const passed=spawnSync('git',['hook','run','pre-push'],{cwd,env,encoding:'utf8'})
  assert.equal(passed.status,0,passed.stderr)
  assert.match(passed.stdout+passed.stderr,/^98765\r?$/m)
})

test('hosted workflows select portable checks and leave graphics in the local release suite',()=>{
  const workflows=['ci','publish-npm'].map(name=>readFileSync('.github/workflows/'+name+'.yml','utf8')).join('\n')
  assert.doesNotMatch(workflows,/playwright|swiftshader|qualify:local|browser-matrix12|tutorial-smoke\.mjs/)
  const checks=workflows.split('\n').filter(line=>/verify:npm|npm-candidates\.mjs/.test(line))
  assert.equal(checks.length,3)
  for(const check of checks)assert.match(check,/--portable\b/)
  const {scripts}=JSON.parse(readFileSync('package.json','utf8'))
  assert.match(scripts['qualify:local'],/npm-candidates\.mjs --local-only && node tools\/qa\/local-browser-gates\.mjs/)
  assert.match(scripts['check:commit'],/lint:staged && tsc .*&& node --test/)
  assert.match(scripts['check:push'],/typecheck && npm test/)
  assert.match(scripts.test,/test:portable .*create-maverick/)
  assert.match(scripts['test:portable'],/^npm run build &&/)
})
