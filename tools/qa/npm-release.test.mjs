import {advance,releaseDistance,stamp} from './npm-version.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {assertReleaseEvent, candidates, missing, taggedVersion, waitForRegistry} from './npm-release.mjs'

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
    write(key+'/package.json',{name,version,type:'module',exports:{'.':'./index.js','./physics':'./index.js','./dist':'./index.js','./cinematic':'./index.js','./production':'./index.js','./xr':'./index.js'}})
    fs.writeFileSync(path.join(cwd,key,'index.js'),[
      'export async function openPhysics(){return null}',
      'export class Game {launch(){}}',
      'export function frameSeconds(frame,rate){return frame/rate.numerator}',
      ...['attachXRInput','AssetError','pickRaisedSurface','occupiedFootprintCells','LoadingScreen','PhysicsError','validatePhysics','CharacterPhysics3D','CastLibrary3D','performanceTrack','createRoomSimulation','prepareRoom','roomDisplay','ParticleEmitter3D','mountParticleEditor3D','WaterSurface3D','Breakable3D','mountGameShell','PhysicsContacts2D','LoadingSession','mountViewport','createViewport','prepareFrame','prepareGLB','createNative2D',
        'createCameraBank','captureRange','playback','scopes','parseCube','createHeadset'].map(api=>'export function '+api+'(){}')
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
  const installed = Object.values(lock)[1]
  installed.integrity='tampered'
  assert.throws(check)
  installed.integrity='fixture'
  installed.resolved='file:../local.tgz'
  assert.throws(check)
})

test('master pushes are the only publish events', () => {
  const env = {GITHUB_REF:'refs/heads/master', GITHUB_REPOSITORY:'Morville-Studios/maverick', GITHUB_EVENT_NAME:'push'}
  assertReleaseEvent(env)
  const manual = {...env,GITHUB_EVENT_NAME:'workflow_dispatch',MAVERICK_RELEASE:'publish-both'}
  assert.throws(()=>assertReleaseEvent(manual))
  for (const change of [{GITHUB_REF:'refs/heads/feature'}, {GITHUB_REPOSITORY:'fork/maverick'},
    {GITHUB_EVENT_NAME:'pull_request'}, {GITHUB_EVENT_NAME:'workflow_dispatch'}]) {
    assert.throws(()=>assertReleaseEvent({...env,...change}))
  }
  assert.throws(()=>assertReleaseEvent({...env,GITHUB_REF:'refs/tags/master'}))
})

test('published pairs must match both archives even on pushes', async () => {
  const changed = () => record({integrity:'changed'})
  assert.deepEqual(await missing(pair,record),[])
  assert.deepEqual(await missing(pair,()=>null),pair)
  assert.deepEqual(await missing(pair,p=>p===pair[0]?record(p):null),[pair[1]])
  await assert.rejects(missing(pair,p=>p===pair[0]?changed():null),/Immutable version differs/)
  await assert.rejects(missing(pair,changed),/Immutable version differs/)
  await assert.rejects(missing(pair,()=>{throw Error('offline')}),/offline/)
})

test('waits for the expected tag without concealing an immutable conflict',()=>{
  const pkg={version:'1',tag:'next',integrity:'expected'}
  const index={versions:{1:record(pkg)},'dist-tags':{next:'0'}}
  assert.equal(taggedVersion(index,pkg),null)
  index['dist-tags'].next='1'
  assert.equal(taggedVersion(index,pkg),index.versions[1])
  index['dist-tags'].next='0'
  index.versions[1]=record({integrity:'other'})
  assert.equal(taggedVersion(index,pkg),index.versions[1])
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

test('pushes advance both versions, including a repeat push of the same tree', () => {
  for (const [version,next] of [['0.10.0','0.10.2'],['0.1.0-alpha.10','0.1.0-alpha.12']]) {
    assert.equal(advance(version,releaseDistance('11')),version)
    assert.equal(advance(version,releaseDistance('13')),next)
  }
  for (const invalid of [undefined,'10','12foo','-1']) assert.throws(()=>releaseDistance(invalid))
  assert.throws(()=>advance('0.9.0',-1))
})

test('a rerun stamps identical manifests, locks and scaffold pins from a fresh checkout', t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'stamp-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const files=['package.json','package-lock.json','packages/render3d/package.json','packages/render3d/package-lock.json',
    'packages/create-maverick/bin/create-maverick.js', ...['','docs/tutorial/','packages/create-maverick/template/']
      .map(prefix=>prefix+(prefix==='docs/tutorial/'?'':'tools/')+'editor/project-wizard-files.mjs')]
  function rehearse(){
    for(const file of files){
      fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true})
      fs.copyFileSync(file,path.join(root,file))
    }
    stamp(releaseDistance('13'),root)
    const entries=files.map(file=>fs.readFileSync(path.join(root,file),'utf8'))
    for(const i of [0,2]){
      const version=advance(JSON.parse(fs.readFileSync(files[i])).version,2)
      assert.equal(JSON.parse(entries[i]).version,version)
      assert.equal(JSON.parse(entries[i+1]).packages[''].version,version)
      assert.ok(entries[4].includes("'"+version+"'"))
      if(i===2)for(const source of entries.slice(5))assert.ok(source.includes("'"+version+"'"))
    }
    return entries
  }
  assert.deepEqual(rehearse(),rehearse())
})
