// Compare two installed renderers on the same GPU. P16 pacing runs separately.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {existsSync,realpathSync} from 'node:fs'

const roots=process.argv.slice(2).map(p=>realpathSync(resolve(p,'dist/render3d')))
assert.equal(roots.length,2,'Supply reference and candidate package directories')
assert.notEqual(roots[0],roots[1],'Expected separate installations')
function sample(dir,index){
  const output=execFileSync(process.execPath,['packages/render3d/test/browser.mjs','--render-suite=morph-cost','--all-frames'],{
    env:{...process.env,MAVERICK_RENDERER_DIST:dir,MAVERICK_TEST_GPU:'hardware'},windowsHide:true,encoding:'utf8'
  })
  const groups=JSON.parse(output.trim().split('\n').at(-1))
  assert.deepEqual(groups.map(g=>g.repeated),[false,true])
  const cached=existsSync(resolve(dir,'actor-shape-pass.js'))
  if(index===1||cached)assert.deepEqual(groups.map(g=>g.draws),cached?[106,53]:[104,52],
    'Expected all sorted transparent batches and active shape passes')
  for(const {hashes} of groups){
    assert.equal(hashes.length,360)
    assert.ok(new Set(hashes).size>1,'Static cast')
    for(const hash of hashes)assert.equal(hash.split('.').length,32)
  }
  return groups.flatMap(g=>g.hashes)
}
const [reference,candidate]=roots.map(sample)
const differences=[]
reference.forEach((hash,i)=>{
  if(hash!==candidate[i])differences.push([i<360?'mixed':'repeated',i%360])
})
assert.deepEqual(differences,[])
console.log('Matched',reference.length,'frames',createHash('sha256').update(JSON.stringify(reference)).digest('hex'))
