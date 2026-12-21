// Copy this file and the approved release.json to the consuming project root.
// Requires only Node. Run after installing both exact versions from npm.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

assert.ok(!('MAVERICK_ROOT' in process.env),'Unset MAVERICK_ROOT')
const root = fs.realpathSync(process.cwd())
assert.equal(fs.realpathSync(path.dirname(fileURLToPath(import.meta.url))),root)
const read = file => JSON.parse(fs.readFileSync(file,'utf8'))
const release = read('release.json')
const lock = read('package-lock.json').packages
const manifest = read('package.json')
const names = ['@morvillestudios/maverick','@morvillestudios/maverick-render3d']
assert.deepEqual(release.packages.map(pkg=>pkg.name),names)
for (const {name,version,integrity} of release.packages) {
  assert.equal(manifest.devDependencies[name],version)
  const key = 'node_modules/'+name
  const installed = lock[key]
  assert.equal(installed.version,version)
  assert.equal(installed.integrity,integrity)
  assert.equal(new URL(installed.resolved).origin,'https://registry.npmjs.org')
  assert.ok(!installed.link)
  const entry = fs.realpathSync(fileURLToPath(import.meta.resolve(name)))
  assert.ok(entry.startsWith(path.join(root,key)+path.sep))
  assert.equal(read(path.join(key,'package.json')).version,version)
  console.log('Verified',name,version,integrity,entry)
}
const base = await import(names[0])
const physics = await import(names[0]+'/physics')
for(const api of ['validatePhysics','openPhysics','PhysicsError'])assert.equal(typeof physics[api],'function',api)
assert.equal(await physics.openPhysics({}, {}, ()=>assert.fail()),null)
const dist = await import(names[0]+'/dist')
const renderer = await import(names[1])
const cinema = await import(names[1]+'/cinematic')
const xr = await import(names[1]+'/xr')
const production = await import(names[1]+'/production')
for(const api of ['CharacterPhysics3D','CastLibrary3D','performanceTrack','createRoomSimulation','prepareRoom','roomDisplay','ParticleEmitter3D','mountParticleEditor3D','WaterSurface3D','Breakable3D'])
  assert.equal(typeof production[api],'function',api)
for (const entry of [base,dist]) {
  for(const api of ['LoadingScreen','pickRaisedSurface','occupiedFootprintCells'])assert.equal(typeof entry[api],'function',api)
  assert.equal(typeof entry.mountGameShell,'function')
  assert.equal(typeof entry.PhysicsContacts2D,'function')
  assert.equal(typeof entry.Game.prototype.launch,'function')
  assert.equal(typeof entry.LoadingSession,'function')
}
for(const api of ['AssetError','mountViewport','createViewport','prepareFrame','prepareGLB','createNative2D'])
  assert.equal(typeof renderer[api],'function',api)
for(const api of ['createCameraBank','captureRange','playback','scopes','parseCube'])
  assert.equal(typeof cinema[api],'function',api)
assert.equal(typeof xr.attachXRInput,'function')
assert.equal(typeof xr.createHeadset,'function')
assert.equal(cinema.frameSeconds(12,{numerator:24,denominator:1}),.5)
