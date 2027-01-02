import './ownership.test.mjs'
import './comparison.test.mjs'
import {requiredAPIs} from './check-npm-consumer.mjs'
import {assertEngineOnly, inspectGraph, inspectGuideLinks} from './npm-boundary.mjs'
import {advance,releaseDistance,stamp} from './npm-version.mjs'
import {installedGuides} from './release-docs.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {assertReleaseEvent, candidates, missing, taggedVersion, waitForRegistry} from './npm-release.mjs'

test('installed guides can only link to shipped local files',()=>{
  const check=text=>inspectGuideLinks('docs/AI-GUIDE.md',text,['README.md','docs/DEVICE-SCORE.md'])
  check('[root](../README.md) [score](DEVICE-SCORE.md#test) [here](#local) [web](https://example.org)')
  assert.throws(()=>check('[missing](BROWSER-ASSET-DELIVERY.md#delivery)'),/outside the package/)
  assert.throws(()=>check('[missing](../docs/tutorial/index.html)'),/outside the package/)
})

const release = [{name:'engine',integrity:'one'}]
const record = ({integrity}) => ({dist:{integrity}})

test('a release contains exactly the unified engine on latest', async () => {
  assert.deepEqual(candidates,[{name:'@morvillestudios/maverick',directory:'.',tag:'latest'}])
  assert.deepEqual(await missing(release, async () => null), release)
})
test('recovery accepts only matching bytes', async () => {
  assert.deepEqual(await missing(release,record), [])
  await assert.rejects(missing(release,()=>record({integrity:'other'})),/Immutable version differs/)
})
test('registry failures never imply availability', async () => {
  await assert.rejects(missing(release, async () => { throw Error('offline') }), /offline/)
})

test('consumer checker accepts pinned fixture metadata and rejects local paths and modified integrity', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'npm-check-'))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  const write = (file,data) => fs.writeFileSync(path.join(cwd,file),JSON.stringify(data))
  const packages = [], devDependencies = {}, lock = {}
  for (const {name,directory} of candidates) {
    const {version,exports} = JSON.parse(fs.readFileSync(path.join(directory,'package.json'),'utf8'))
    const key = 'node_modules/'+name
    fs.mkdirSync(path.join(cwd,key),{recursive:true})
    write(key+'/package.json',{name,version,type:'module',
      exports:Object.fromEntries(Object.keys(exports).map(entry=>[entry,'./index.js']))})
    fs.writeFileSync(path.join(cwd,key,'index.js'),[
      'export const rendererVersion3D='+JSON.stringify(version),
      'export async function openPhysics(){return null}',
      'export class Game {launch(){}}',
      'export function frameSeconds(frame,rate){return frame/rate.numerator}',
      ...[...new Set(Object.values(requiredAPIs(name)).join(' ').split(' '))]
        .filter(api=>!['openPhysics','Game','frameSeconds'].includes(api)).map(api=>'export function '+api+'(){}')
    ].join('\n'))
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
  const entry=path.join(cwd,'node_modules',candidates[0].name,'index.js')
  const complete=fs.readFileSync(entry,'utf8')
  fs.writeFileSync(entry,complete.replace('function PhysicsWorld3D()', 'function missingWorld()'))
  assert.throws(check,/PhysicsWorld3D/)
  fs.writeFileSync(entry,complete.replace(/rendererVersion3D=.*/, 'rendererVersion3D="0.0.0"'))
  assert.throws(check,/Renderer version mismatch/)
  fs.writeFileSync(entry,complete)
  write('package.json',{dependencies:devDependencies,description:'Migrated from @morvillestudios/maverick-render3d'})
  check()
  const old='@morvillestudios/maverick-render3d'
  const nested='node_modules/host/node_modules/'+old
  lock[nested]={version:'0.1.0-alpha.10'}
  assert.throws(check,/regenerate the lockfile/)
  delete lock[nested]
  write('package.json',{devDependencies,dependencies:{[old]:'*'}})
  assert.throws(check,/regenerate the lockfile/)
  write('package.json',{devDependencies})
  const installed = Object.values(lock)[0]
  installed.integrity='tampered'
  assert.throws(check)
  installed.integrity='fixture'
  installed.resolved='file:../local.tgz'
  assert.throws(check)
})

test('master pushes are the only publish events', () => {
  const env = {GITHUB_REF:'refs/heads/master', GITHUB_REPOSITORY:'Morville-Studios/maverick', GITHUB_EVENT_NAME:'push'}
  assertReleaseEvent(env)
  const manual = {...env,GITHUB_EVENT_NAME:'workflow_dispatch'}
  assert.throws(()=>assertReleaseEvent(manual))
  for (const change of [{GITHUB_REF:'refs/heads/feature'}, {GITHUB_REPOSITORY:'fork/maverick'},
    {GITHUB_EVENT_NAME:'pull_request'}, {GITHUB_EVENT_NAME:'workflow_dispatch'}]) {
    assert.throws(()=>assertReleaseEvent({...env,...change}))
  }
  assert.throws(()=>assertReleaseEvent({...env,GITHUB_REF:'refs/tags/master'}))
})

test('waits for the expected tag without concealing an immutable conflict',()=>{
  const pkg={version:'1',tag:'latest',integrity:'expected'}
  const index={versions:{1:record(pkg)},'dist-tags':{latest:'0'}}
  assert.equal(taggedVersion(index,pkg),null)
  index['dist-tags'].latest='1'
  assert.equal(taggedVersion(index,pkg),index.versions[1])
  index['dist-tags'].latest='0'
  index.versions[1]=record({integrity:'other'})
  assert.equal(taggedVersion(index,pkg),index.versions[1])
})

test('a signed upload may become installable after more than a minute', async () => {
  let time = 0
  const messages = []
  await waitForRegistry(release,{
    now:()=>time, pause:async ms=>{time+=ms}, log:s=>messages.push(s),
    findVersion:p=>time >= 180000 ? record(p) : null,
  })
  assert.equal(time,180000)
  assert.match(messages.at(-1),/engine/)
})

test('registry metadata can lead the npm installer without requiring another upload',async()=>{
  const pkg={name:'@morvillestudios/maverick',version:'1.0.0',integrity:'one'}
  let time=0,attempts=0,checks=0
  const options={now:()=>time,pause:async ms=>{time+=ms},log:()=>{},
    findVersion:p=>{checks++;return record(p)},
    install:()=>{
      attempts++
      if(attempts<3)throw Object.assign(Error('npm install failed'),{
        stderr:Buffer.from('npm error code ETARGET\nnpm error notarget No matching version found for @morvillestudios/maverick@1.0.0.')
      })
    }}
  await waitForRegistry([pkg],options)
  assert.equal(attempts,3)
  assert.equal(checks,3)
  assert.equal(time,30000)
  attempts=0
  await assert.rejects(waitForRegistry([pkg],{...options,timeoutMs:10000}),/processing timeout/)
  assert.equal(time,40000)
  for(const stderr of ['EINTEGRITY','ETARGET No matching version found for unrelated@1.0.0.',
    'ETARGET No matching version found for @morvillestudios/maverick@1.0.01.']){
    const install=()=>{throw Object.assign(Error('permanent failure'),{stderr})}
    await assert.rejects(waitForRegistry([pkg],{...options,install}),/permanent failure/)
  }
  assert.equal(time,40000)
})

test('propagation wait is bounded and never retries conflicting bytes', async () => {
  let time = 0
  const clock = {now:()=>time,pause:async ms=>{time+=ms},timeoutMs:31000,log:()=>{}}
  await assert.rejects(waitForRegistry(release,{...clock,findVersion:()=>null}),/processing timeout/)
  assert.equal(time,31000)
  await assert.rejects(waitForRegistry(release,{...clock,findVersion:()=>record({integrity:'conflict'})}),/Immutable version differs/)
  assert.equal(time,31000)
})

test('release baseline matches the lockfile, CLI and version assigned to a new master tip',()=>{
  const pkg=JSON.parse(fs.readFileSync('package.json','utf8'))
  const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'))
  assert.equal(lock.version,pkg.version)
  assert.equal(lock.packages[''].version,pkg.version)
  assert.equal(advance(pkg.version,0),pkg.version)
  const cli=fs.readFileSync('packages/create-maverick/bin/create-maverick.js','utf8')
  assert.ok(cli.includes("'"+pkg.version+"'"))
})

test('master version changes reset the patch, unrelated manifest edits and reruns do not', () => {
  const history = {
    'rev-parse --is-shallow-repository':'false',
    'log --first-parent --format=%H HEAD -- package.json':'baseline\nprevious',
    'show HEAD:package.json':'{"version":"1.0.0"}',
    'show baseline:package.json':'{"version":"1.0.0"}',
    'show previous:package.json':'{"version":"0.18.0"}',
    'rev-list --first-parent --count baseline..HEAD':'0'
  }
  const run=(...args)=>history[args.join(' ')]
  assert.equal(advance('1.0.0',releaseDistance(run)),'1.0.0')
  history['log --first-parent --format=%H HEAD -- package.json']='edit\nbaseline\nprevious'
  history['show edit:package.json']='{"name":"engine","version":"1.0.0"}'
  history['rev-list --first-parent --count baseline..HEAD']='2'
  assert.equal(advance('1.0.0',releaseDistance(run)),'1.0.2')
  history['rev-parse --is-shallow-repository']='true'
  assert.throws(()=>releaseDistance(run),/full history/)
  assert.throws(()=>advance('0.9.0',-1))
})

test('a rerun stamps identical manifests, scaffold pins and installed guides from a fresh checkout', t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'stamp-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const pkg=JSON.parse(fs.readFileSync('package.json','utf8'))
  const files=['package.json','package-lock.json','packages/create-maverick/bin/create-maverick.js',
    'README.md',...pkg.files.filter(file=>file.endsWith('.md'))]
  function rehearse(distance){
    for(const file of files){
      fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true})
      fs.copyFileSync(file,path.join(root,file))
    }
    stamp(distance,root)
    const entries=files.map(file=>fs.readFileSync(path.join(root,file),'utf8'))
    const version=advance(pkg.version,distance)
    assert.equal(JSON.parse(entries[0]).version,version)
    assert.equal(JSON.parse(entries[1]).packages[''].version,version)
    assert.ok(entries[2].includes("'"+version+"'"))
    assert.ok(entries[3].includes('@morvillestudios/maverick@'+version))
    assert.ok(entries[3].includes('These examples target ['+version+']'))
    installedGuides(root,{name:pkg.name,version,files})
    for(const file of files.filter(file=>file.startsWith('docs/HANDOFF-'))){
      if(distance)assert.ok(!fs.readFileSync(path.join(root,file),'utf8').includes(pkg.version+' candidate'),file)
    }
    return entries
  }
  rehearse(0)
  rehearse(1)
  assert.deepEqual(rehearse(2),rehearse(2))
})

test('headless release rejects a test-only IDE import, hidden bundle dependency or service request',()=>{
  assert.doesNotThrow(()=>assertEngineOnly("import {mountParticleEditor3D} from '@morvillestudios/maverick/production'",'host'))
  for(const source of [
    "import '@morvillestudios/maverick-ide'",
    "await import('./tools/editor/scene.js')",
    "fetch('/__maverick/ide/open')",
    'node_modules/@morvillestudios/maverick-ide',
    'dist/editor/scene.js',
  ])assert.throws(()=>assertEngineOnly(source,'test fixture'),/IDE dependency/)
  const code='export const ok=true'
  const modules={'/node_modules/@morvillestudios/maverick/dist/index.js':{}}
  const output=[{type:'chunk',fileName:'index.js',modules,code}]
  inspectGraph({output})
  modules['/node_modules/@morvillestudios/maverick-ide/index.js']={}
  assert.throws(()=>inspectGraph({output}),/IDE dependency/)
})
