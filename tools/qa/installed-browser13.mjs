import assert from 'node:assert/strict'
import {lstat,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {testGLB} from '../../packages/render3d/test/glb-fixture.js'

export async function installedRenderer(consumer){
  assert.ok(consumer,'Pass the directory where the archive was installed')
  const name='@morvillestudios/maverick',root=resolve(consumer,'node_modules',name)
  const read=async path=>JSON.parse(await readFile(path,'utf8'))
  assert.ok(!(await lstat(root)).isSymbolicLink(),'Expected an archive install')
  const entry=(await read(resolve(consumer,'package-lock.json'))).packages['node_modules/'+name]
  assert.ok(entry.integrity&&entry.resolved?.startsWith('file:')&&entry.resolved.endsWith('.tgz'),'Expected a tarball')
  const pkg=await read(resolve(root,'package.json'))
  assert.equal(pkg.name,name)
  assert.equal(entry.version,pkg.version)
  for(const key of ['.','./render3d','./production','./cinematic'])assert.ok(pkg.exports[key].import,key)
  const modules=resolve(consumer,'node_modules')
  const three=resolve(modules,'three')
  assert.ok(!(await lstat(three)).isSymbolicLink(),'Expected installed Three.js')
  assert.equal((await read(resolve(three,'package.json'))).version,pkg.dependencies.three)
  return {modules,version:pkg.version,path:resolve(root,'dist/render3d')}
}

function verifyFeedOrder(report,expected){
  const channels=report.map(pair=>pair.map(rgb=>rgb.findIndex(value=>value>230)))
  assert.deepEqual(channels,expected,'Wrong feed order')
}

export async function checkInstalledRendering(page,version){
  async function run(name,input){
    const {check}=await import('../../packages/render3d/test/render-'+name+'.mjs')
    console.log('Running packed',name)
    return page.evaluate(check,input)
  }
  const video=await readFile(new URL('../../packages/render3d/test/numbered11.webm',import.meta.url))
  assert.equal((await run('video11',video.toString('base64'))).retry,3)
  const density=await run('density13')
  assert.equal(density.foreground,0)
  assert.ok(density.bankPixels>500)
  assert.equal((await run('emission')).frames,24)
  const feeds=await run('feeds13')
  assert.equal(feeds.version,version)
  assert.equal(feeds.markers,36)
  assert.ok(feeds.peakError<=1)
  const order=[[0,1],[1,0],[0,1],[1,0],[0,1]]
  assert.throws(()=>verifyFeedOrder(feeds.report,[[1,0],...order.slice(1)]),/Wrong feed order/)
  verifyFeedOrder(feeds.report,order)
  const bytes=testGLB(0,0,{name:'face',doubleSided:true,
    pbrMetallicRoughness:{metallicFactor:0,baseColorFactor:[.45,.32,.24,1]}})
  const portrait=await run('portrait13',Buffer.from(bytes).toString('base64'))
  assert.equal(portrait.rows.length,6)
  assert.deepEqual(portrait.repeats,[6,6])
  assert.equal((await run('shadow13')).length,6)
  const pose=await run('joint13')
  assert.equal(pose.samples,14)
  assert.equal(pose.contacts,14)
  assert.ok(pose.maxError<=2e-6)
  assert.deepEqual(await run('offline13'),{repeat:true,lossRejected:true})
  assert.deepEqual(await run('readback13'),{screen:true,grid:true,rejected:true})
}
