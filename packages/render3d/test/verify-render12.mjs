// Each functional check uses a fresh Edge context. Never request picture exports.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'

const root=process.argv[2]
assert(root,'Expected a new output folder')
mkdirSync(root)
const runner=fileURLToPath(new URL('./browser.mjs',import.meta.url))
const records={}
function check(suite,...flags){
  const result=spawnSync(process.execPath,[runner,'--render-suite='+suite,...flags],{
    windowsHide:true,encoding:'utf8',maxBuffer:16*1024*1024,timeout:650000})
  const name=suite+(flags.includes('--diagnostic-control')?'-control':'')
  const file=resolve(root,name+'.json')
  if(result.error)throw result.error
  if(result.stderr)writeFileSync(file+'.log',result.stderr)
  assert.equal(result.status,0,result.stderr)
  writeFileSync(file,result.stdout,{flag:'wx'})
  records[name]=createHash('sha256').update(readFileSync(file)).digest('hex')
  return JSON.parse(result.stdout)
}
for(const aligned of [false,true]){
  const result=check('presentation12',...(aligned?[]:['--diagnostic-control']))
  assert.equal(result.aligned,aligned)
  assert(result.missingHookChecked)
}
const edges=check('alignment11')
assert.equal(edges.edges.length,3)
const overlay=check('backends')
const parity=check('parity19','--visual-only')
const face=check('iris11')
assert.equal(face.compared,true,'Both backends required')
const fixed=face.rows.slice(2).flatMap(row=>[row[1][2],row[2][2]])
const tracked=face.motion.flatMap(sample=>sample.eyes.map(eye=>eye[2]))
for(const list of [fixed,tracked]){
  assert.equal(list.length,12)
  assert(list.every(error=>Number.isFinite(error)&&error<=2))
}
const maxMean=Math.max(...face.rows.map(row=>row[0][2]),overlay.mean,parity.mean)
const maxFraction=Math.max(...face.above12,overlay.fraction,parity.fraction)
assert(maxMean<=2&&maxFraction<=.01)
const material=check('material11')
assert.equal(material.turns,25)
assert.equal(material.stereo,100)
assert(material.shadow>0)
const overdraw=check('overdraw12')
assert.equal(overdraw.length,24)
console.log(JSON.stringify({records,edges,fixed,tracked,maxMean,maxFraction,
  overlay:{mean:overlay.mean,fraction:overlay.fraction},parity:{mean:parity.mean,fraction:parity.fraction},
  stereo:material.stereo,shadow:material.shadow,overdraw},null,2))
