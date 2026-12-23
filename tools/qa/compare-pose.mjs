// Point each argument at an installed consumer. Only public exports are used.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const [reference, candidate] = process.argv.slice(2)
assert(reference && candidate, 'Pass baseline and candidate consumer directories')
const load = (root, entry) => createRequire(resolve(root,'package.json'))('@morvillestudios/maverick/'+entry)
const before = load(reference,'production'), after = load(candidate,'pose')
let typed = 0, angles = 0, travel = 0
const error = (a,b) => Math.max(...a.map((v,i) => Math.abs(v-b[i])))
for (let i=1; i<=32; i++) {
  const clip = {duration:2,root:'wing',tracks:{wing:[0,1,2].map(t=>({
    time:t,rot:[.4,i+t,-.9,t+.12],pos:[t*2,t*.3,-i]
  }))}}
  const binding = {joints:{wing:{target:'tip',basis:[i*.1,0,.9,.2]}},stride:1+i*.04}
  const a = before.bindPose3D(clip,binding), b = after.bindPose3D(clip,binding)
  for (let j=0; j<100; j++) {
    const t=j/15, left=a.sampleInto(t,undefined,false), right=b.sampleInto(t,undefined,false)
    for (const key of ['rotations','translations']) typed=Math.max(typed,error(left[key],right[key]))
    angles=Math.max(angles,error(a.sample(t).tip,b.sample(t).tip))
    travel=Math.max(travel,error(a.cursor().advance(t).delta,b.cursor().advance(t).delta))
  }
}
console.log({typed,angles,travel})
assert.equal(typed,0)
assert.ok(angles < 1e-12 && travel < 1e-12)
