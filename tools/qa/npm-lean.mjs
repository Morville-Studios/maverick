// Run in the installed consumer. Measure cold native ESM loads before bundling.
// A separate worker per path prevents module cache hits from skewing the counts.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Session} from 'node:inspector'
import {fileURLToPath} from 'node:url'
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads'
import {gzipSync} from 'node:zlib'

const baseline = process.argv.includes('--baseline')
const entries = {
  tween: ['', 'TweenManager Easing'],
  color: ['/cinematic', 'scopes safeAreas'],
  cast: ['/production', 'CastLibrary3D assetHash castEntry inspectGLB'],
  ...(!baseline && {'runtime-physics':['/production','CharacterPhysics3D cameraSegment3D ContactSurface3D SecondaryMesh3D'],pose: ['/production', 'bindPose3D bindPoseBlend3D']}),
  crowd: ['/production', 'CrowdPlanner3D CrowdDirector3D bakeCrowdPoses3D']
}

if (isMainThread) {
  for (const [key, [original, symbols]] of Object.entries(entries)) {
    const entry = baseline ? original : '/'+key
    const worker = new Worker(new URL(import.meta.url), {workerData:{key, entry, symbols, baseline}})
    const result = await new Promise((resolve,reject)=>{
      worker.once('message',resolve)
      worker.once('error',reject)
      worker.once('exit',code=>reject(Error('Missing worker result for '+key+' ('+code+')')))
    })
    if (!baseline) {
      assert.ok(result.bytes < (key==='runtime-physics'?110000:50000), 'Unexpected dependency size for '+key)
      assert.equal(result.three,0, 'Unexpected Three.js dependency for '+key)
    }
    console.log(key,entry || 'root',result)
  }
} else {
  assert.equal(typeof document,'undefined')
  assert.equal(typeof window,'undefined')
  const {key,entry,symbols,baseline} = workerData
  const scripts = new Set()
  const session = new Session()
  session.connect()
  session.on('Debugger.scriptParsed', ({params:{url}})=>{
    if (url.startsWith('file:') && url.includes('/node_modules/')) scripts.add(url)
  })
  session.post('Debugger.enable')
  const api = await import('@morvillestudios/maverick'+entry)
  session.disconnect()
  for (const name of symbols.split(' ')) assert.ok(api[name],name)
  if (key === 'tween') {
    const manager = new api.TweenManager(), mark = {dolly:0}
    manager.to(mark,{dolly:8},2,api.Easing.easeInQuad)
    manager.update(1)
    assert.equal(mark.dolly,2)
  } else if (key === 'color') {
    const {highlights,histogram} = api.scopes({rgba:new Uint8Array([255,255,255,255]),width:1,height:1})
    assert.equal(highlights,1)
    assert.equal(histogram[255],1)
    if (!baseline) {
      const lut = api.parseCubeData('LUT_3D_SIZE 2\n'+'0 1 0\n'.repeat(8))
      assert.equal(lut.data.length,32)
      assert.deepEqual([...lut.data.slice(0,4)], [0,1,0,1])
      assert.equal(api.kelvinSRGB(1000)[2],0)
    }
  } else if (key === 'pose') {
    const sampler=api.bindPose3D({duration:1,root:'cart',tracks:{
      cart:[{time:0},{time:1,pos:[2,0,0]}],
      arm:[{time:0},{time:1,rot:[0,0,1,0]}]
    }},{stride:2,joints:{cart:{target:'base'},arm:{target:'boom'}}})
    const pose=sampler.sampleInto(0)
    assert.equal(sampler.sampleInto(.5,pose,false),pose)
    assert.equal(pose.translations[0],2)
    assert.equal(pose.rotations[6],Math.fround(Math.SQRT1_2))
    assert.equal(sampler.sampleInto(.5,pose).translations[0],0)
    assert.deepEqual(sampler.cursor().advance(1).delta,[4,0,0])
    assert.deepEqual(sampler.sampleInto(1),sampler.sampleInto(0))
    assert.deepEqual(sampler.sampleInto(.5),pose)
    assert.equal(api.bindPose3D,(await import('@morvillestudios/maverick/production')).bindPose3D)
  } else if (key === 'runtime-physics') {
    const all=await import('@morvillestudios/maverick/production')
    for(const name of symbols.split(' '))assert.equal(api[name],all[name])
  } else if (key === 'crowd') {
    const track = api.bakeCrowdPoses3D(2,24,t=>new Float32Array(16).fill(t))
    assert.equal(track.at(1/24)[0],Math.fround(1/24))
  } else {
    assert.equal((await api.assetHash(new ArrayBuffer(1))).length,64)
    assert.throws(()=>api.inspectGLB(new ArrayBuffer(1)))
  }
  let bytes=0,gzip=0,three=0
  for (const url of scripts) {
    const content = readFileSync(fileURLToPath(url))
    bytes += content.length
    gzip += gzipSync(content).length
    if (url.includes('/node_modules/three/')) three++
  }
  assert.ok(bytes>0)
  parentPort.postMessage({modules:scripts.size,bytes,gzip,three})
}
