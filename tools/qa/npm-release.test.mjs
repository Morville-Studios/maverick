import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {assertReleaseEvent, candidates, missing, waitForRegistry} from './npm-release.mjs'

const pair = [{name:'engine',integrity:'one'}, {name:'renderer',integrity:'two'}]
const record = ({integrity}) => ({dist:{integrity}})

test('a fresh release needs both archives', async () => {
  assert.deepEqual(await missing(pair, async () => null), pair)
})
test('recovery skips only matching versions in either order', async () => {
  for (const absent of pair) {
    assert.deepEqual(await missing(pair, async pkg => pkg===absent ? null : record(pkg)), [absent])
  }
  assert.deepEqual(await missing(pair,record), [])
})
test('an immutable conflict on the second package blocks both', async () => {
  await assert.rejects(missing(pair, pkg => pkg===pair[0] ? null : record(pair[0])), /Immutable version differs/)
})
test('registry failures never imply availability', async () => {
  await assert.rejects(missing(pair, async () => { throw Error('offline') }), /offline/)
})

test('consumer checker accepts pinned fixture metadata and rejects local paths and modified integrity', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'npm-check-'))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  const write = (file,data) => fs.writeFileSync(path.join(cwd,file),JSON.stringify(data))
  const packages = [], devDependencies = {}, lock = {}
  for (const {name,directory} of candidates) {
    const {version} = JSON.parse(fs.readFileSync(path.join(directory,'package.json'),'utf8'))
    const key = 'node_modules/'+name
    fs.mkdirSync(path.join(cwd,key),{recursive:true})
    write(key+'/package.json',{name,version,type:'module',exports:'./index.js'})
    fs.writeFileSync(path.join(cwd,key,'index.js'),'export class Game {}\nexport function mountViewport() {}')
    devDependencies[name]=version
    packages.push({name,version,integrity:'fixture'})
    lock[key]={version,integrity:'fixture',resolved:'https://registry.npmjs.org/'+name}
  }
  write('package.json',{devDependencies})
  write('release.json',{packages})
  fs.copyFileSync('tools/qa/check-npm-consumer.mjs',path.join(cwd,'check.mjs'))
  const env = {...process.env}
  delete env.MAVERICK_ROOT
  const check = () => {
    write('package-lock.json',{packages:lock})
    execFileSync(process.execPath,['check.mjs'],{cwd,env,stdio:'pipe'})
  }
  check()
  const installed = Object.values(lock)[1]
  installed.integrity='tampered'
  assert.throws(check)
  installed.integrity='fixture'
  installed.resolved='file:../local.tgz'
  assert.throws(check)
})

test('master pushes and explicit releases are the only publish events', () => {
  const env = {GITHUB_REF:'refs/heads/master', GITHUB_REPOSITORY:'Morville-Studios/maverick', GITHUB_EVENT_NAME:'push'}
  assertReleaseEvent(env)
  const manual = {...env,GITHUB_EVENT_NAME:'workflow_dispatch',MAVERICK_RELEASE:'publish-both'}
  assertReleaseEvent(manual)
  for (const change of [{GITHUB_REF:'refs/heads/feature'}, {GITHUB_REPOSITORY:'fork/maverick'},
    {GITHUB_EVENT_NAME:'pull_request'}, {MAVERICK_RELEASE:'verify'}, {MAVERICK_RELEASE:''}]) {
    assert.throws(()=>assertReleaseEvent({...manual,...change}))
  }
  assert.throws(()=>assertReleaseEvent({...env,GITHUB_REF:'refs/tags/master'}))
})

test('pushes skip published versions even during development but block inconsistent partial releases', async () => {
  const push = {skipPublishedPair:true}
  const changed = () => record({integrity:'changed'})
  assert.deepEqual(await missing(pair,changed,push),[])
  assert.deepEqual(await missing(pair,record,push),[])
  assert.deepEqual(await missing(pair,()=>null,push),pair)
  assert.deepEqual(await missing(pair,p=>p===pair[0]?record(p):null,push),[pair[1]])
  await assert.rejects(missing(pair,p=>p===pair[0]?changed():null,push),/Immutable version differs/)
  await assert.rejects(missing(pair,changed),/Immutable version differs/)
  await assert.rejects(missing(pair,()=>{throw Error('offline')},push),/offline/)
})

test('signed uploads may become installable separately after more than a minute', async () => {
  let time = 0
  const messages = []
  await waitForRegistry(pair,{
    now:()=>time, pause:async ms=>{time+=ms}, log:s=>messages.push(s),
    findVersion:p=>time >= (p===pair[0]?90000:180000) ? record(p) : null,
  })
  assert.equal(time,180000)
  assert.match(messages.at(-1),/renderer/)
  assert.doesNotMatch(messages.at(-1),/engine/)
})

test('propagation wait is bounded and never retries conflicting bytes', async () => {
  let time = 0
  const clock = {now:()=>time,pause:async ms=>{time+=ms},timeoutMs:31000,log:()=>{}}
  await assert.rejects(waitForRegistry(pair,{...clock,findVersion:()=>null}),/processing timeout/)
  assert.equal(time,31000)
  await assert.rejects(waitForRegistry(pair,{...clock,findVersion:()=>record(pair[0])}),/Immutable version differs/)
  assert.equal(time,31000)
})
