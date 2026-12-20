import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {candidates, missing} from './npm-release.mjs'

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
