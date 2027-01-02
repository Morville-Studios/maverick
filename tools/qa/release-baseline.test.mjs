// Check the source version before CI assigns the per-push patch number.
import test from 'node:test'
import {readFileSync, readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {inspectGuide, installedGuides, publicEntries} from './release-docs.mjs'
import {requiredAPIs} from './check-npm-consumer.mjs'

const read = path => readFileSync(path, 'utf8')
const pkg = JSON.parse(read('package.json'))
const {name, version} = pkg

test('standalone examples use the engine release baseline', () => {
  for (const game of ['management', 'mission']) {
    const path = 'examples/' + game + '/package.json'
    assert.equal(JSON.parse(read(path)).dependencies[name], version, path)
  }
})

test('install commands and public tutorial pages match the release baseline', () => {
  for (const path of ['README.md','CHANGELOG.md','docs/AI-GUIDE.md','docs/DEVICE-SCORE.md',
    'docs/HANDOFF-200.md','docs/engineering/npm-release.md','docs/USAGE.md']) {
    inspectGuide(path,read(path),pkg)
  }
  const dir = 'docs/tutorial/'
  for (const file of readdirSync(dir)) {
    if (/^(index|[0-9]{2}-.*)\.html$/.test(file)) {
      inspectGuide(dir+file,read(dir+file),pkg)
    }
  }
})

test('REL12-01 detects stale current labels, conflicting pins and unknown exports',()=>{
  const guide='docs/AI-GUIDE.md'
  assert.throws(()=>inspectGuide(guide,'For the '+version+' candidate',pkg),/Stale release/)
  const readme=read('README.md')
  assert.throws(()=>inspectGuide('README.md',readme+'\nnpm install '+name+'@0.0.0',pkg),/Stale release/)
  assert.throws(()=>inspectGuide('README.md',readme+"\nimport {Game} from '"+name+"/missing'",pkg),/unknown public entry/)
  const history='## '+version+'\n## 0.0.0\nnpm install '+name+'@0.0.0'
  inspectGuide('CHANGELOG.md',history,pkg)
  assert.throws(()=>inspectGuide('CHANGELOG.md','## 0.0.0\n'+history,pkg),/Stale release/)
})

test('REL12-03 enforces installed declarations and runtime coverage for every entry',()=>{
  const entries=requiredAPIs(name)
  const files=Object.values(pkg.exports).flatMap(entry=>Object.values(entry).flatMap(
    value=>typeof value==='string'?[value]:Object.values(value))).map(path=>path.slice(2))
  publicEntries(pkg,files,entries)
  assert.throws(()=>publicEntries(pkg,files.filter(f=>!f.endsWith('.d.cts')),entries),/missing/)
  assert.throws(()=>publicEntries(pkg,files,{}),/inventory/)
})

test('REL12-01 verifies every shipped guide against the expected package version',()=>{
  const files=['README.md','docs/AI-GUIDE.md','docs/DEVICE-SCORE.md','docs/HANDOFF-200.md','docs/HANDOFF-audio-life.md','docs/HANDOFF-gpu.md']
  assert(installedGuides('.',{name,version,files}).length>0)
  assert.throws(()=>installedGuides('.',{name,version:'0.0.0',files}),{code:'ERR_ASSERTION'})
  for(const removed of files){
    assert.throws(()=>installedGuides('.',{name,version,files:files.filter(file=>file!==removed)}),
      /Missing installed guide/)
  }
})
