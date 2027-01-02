import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

export async function installation(app,version){
  const root=resolve(app,'node_modules/@morvillestudios/maverick')
  const renderer=resolve(root,'dist/render3d')
  assert.equal(JSON.parse(readFileSync(resolve(root,'package.json'))).version,version)
  const stamp=resolve(renderer,'cinematic/version.js')
  // Historical controls predate the renderer version export.
  if(version.startsWith('1.3.')||version.startsWith('2.')){
    const module=await import(pathToFileURL(stamp).href)
    assert.equal(module.rendererVersion3D,version,'Renderer version mismatch')
  }
  // Retain the original receipt hash. A stamp alone cannot qualify a new build.
  const hash=createHash('sha256'),code=createHash('sha256')
  for(const file of readdirSync(renderer,{recursive:true}).filter(f=>f.endsWith('.js')).sort()){
    const path=resolve(renderer,file),bytes=readFileSync(path)
    hash.update(file).update(bytes)
    if(path!==stamp)code.update(file).update(bytes)
  }
  return {renderer,version,hash:hash.digest('hex'),code:code.digest('hex')}
}

export function stats(raw,index){
  const sorted=raw.map(row=>row[index]).filter(Number.isFinite).sort((a,b)=>a-b)
  const at=q=>sorted[Math.ceil(sorted.length*q)-1]??null
  return {n:sorted.length,p50:at(.5),p95:at(.95),p99:at(.99),peak:at(1)}
}

// Check resumed measurements as strictly as fresh ones. Keep the benchmark
// fixture unchanged so old raw observations are still independently testable.
export function verifyCombined(r){
  assert.equal(r.sha256,'1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522')
  assert.deepEqual([r.width,r.height,r.shadowSize,r.samples,r.resolution],[1920,1080,1024,12,.5])
  assert.deepEqual(r.feeds,[[320,180],[320,180]])
  const {n,p50,p95,p99}=r.offline??{}
  assert([r.prepareMs,r.firstDrawMs,p50,p95,p99].every(ms=>Number.isFinite(ms)&&ms>=0),
    'Missing or invalid preparation, first draw or offline timing')
  // With twelve captures, nearest-rank p95 and p99 both select the slowest.
  assert(n===12&&p50<=p95&&p95===p99,'Inconsistent offline timing summary')
  verifyFrames(r,2)
  for(const [index,key] of ['frame','submit','gpuMs','draws','passes','programs'].entries()){
    const {peak,...measured}=stats(r.raw,index)
    assert.deepEqual(r[key],measured,'Inconsistent '+key+' summary')
  }
  assert.equal(r.pass,r.frame.p95<=16.67&&r.frame.p99<=25,'Incorrect frame verdict')
}

// Keep preparation and order independent. Retain all five pairs even when
// the median passes so individual regressions remain visible.
export function previewDrawCosts(runs){
  const rows=[]
  for(let actor=0;actor<4;actor++)for(const passes of ['off','on'])for(const order of ['forward','reverse']){
    const profile=[actor,passes,order].join('-')
    const arm=side=>[1,2,3,4,5].map(round=>{
      const match=runs.filter(r=>r.round===round&&r.arm===side+'-'+profile)
      assert.equal(match.length,1,'Missing or duplicate preview run '+profile+' '+round)
      const value=match[0].warm.p95
      assert(validTime(value),'Invalid draw p95')
      return value
    })
    const before=arm('before'),after=arm('after')
    const median=values=>[...values].sort((a,b)=>a-b)[2]
    const slowerRounds=before.flatMap((value,i)=>after[i]>value?[i+1]:[])
    rows.push({profile,before,after,slowerRounds,regressed:median(after)>median(before)})
  }
  return rows
}

export function verifyPreview(r){
  assert.equal(r.short,false)
  assert([r.load,r.prepare,r.first,r.total].every(validTime)&&
    Math.abs(r.load+r.prepare+r.first-r.total)<.001,'Invalid preview startup timing')
  for(const key of ['geometryBytes','textureBytesRGBA8']){
    assert(Number.isSafeInteger(r.memory?.[key])&&r.memory[key]>=0,'Missing preview memory')
  }
  for(const hashes of [r.pixels,r.geometry]){
    assert.equal(hashes.length,7)
    for(const hash of hashes)assert.match(hash,/^[0-9a-f]{64}$/)
  }
  const restored=hashes=>hashes[1]===hashes[4]&&hashes[1]===hashes[6]
  assert(restored(r.geometry),'Geometry did not restore')
  assert.equal(r.restored,restored(r.pixels),'Incorrect preview restoration verdict')
  assert.notEqual(r.pixels[4],r.pixels[5],'Missing tint response')
  verifyFrames(r,3)
}

const validTime=ms=>Number.isFinite(ms)&&ms>=0

function verifyFrames(r,gpuIndex){
  assert(Array.isArray(r.raw)&&r.raw.length>0,'Missing frame samples')
  let elapsed=0
  for(const row of r.raw){
    assert.equal(row.length,6)
    assert(row[0]>0&&row.slice(0,gpuIndex).every(validTime),'Invalid frame timing')
    assert(row[gpuIndex]===null||validTime(row[gpuIndex]),'Invalid GPU timing')
    assert(row.slice(gpuIndex+1).every(n=>Number.isSafeInteger(n)&&n>0),'Invalid draw, pass or program count')
    elapsed+=row[0]
  }
  assert(Number.isFinite(r.duration)&&r.duration>=60000&&Math.abs(elapsed-r.duration)<.001,
    'Incomplete or inconsistent frame duration')
}
