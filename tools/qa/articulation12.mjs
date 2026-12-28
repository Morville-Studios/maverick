// Run from a clean consumer. Optional GLB input checks the Drape target inventory only.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {facialTrack3D} from '@morvillestudios/maverick/production'

const targets = [['seal','jawOpen','smile','mouth_O','mouth_U'], ['jawOpen'], ['jawOpen','tongueDental']]
function inventory(path) {
  const bytes = readFileSync(path)
  assert.equal(bytes.toString('ascii',0,4),'glTF')
  const glb = JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
  return glb.meshes.map(mesh=>({name:mesh.name,morphs:mesh.extras?.targetNames ?? []}))
}
const meshes = process.argv[2] ? inventory(process.argv[2]) :
  targets.map((morphs,i)=>({name:'part'+i,morphs}))
const roles = targets.map((required,i)=>{
  const matches = meshes.filter(mesh=>required.every(name=>mesh.morphs.includes(name)) &&
    (i!==1 || !mesh.morphs.includes('seal') && !mesh.morphs.includes('tongueDental')))
  assert.equal(matches.length,1,'Expected a unique fixture mesh for '+required)
  return matches[0].name
})
const info = {id:'rig',meshes,morphs:[...new Set(targets.flat())],joints:[],clips:[]}
const base = {id:'actor',asset:info.id}
const constant = weight=>[{seconds:0,weight},{seconds:1,weight}]
const rising = [{seconds:0,weight:0,ease:'smooth'},{seconds:1,weight:1}]
const contact = [{seconds:0,weight:0,ease:'hold'},{seconds:.101,weight:1,ease:'hold'},
  {seconds:.119,weight:0},{seconds:1,weight:0}]
const bind = (part,target,keys)=>({name:part+'-'+target,keys,meshMorphs:[{mesh:roles[part],target,gain:1}]})
const expression = facialTrack3D(info,[bind(0,'smile',constant(.23))],{layer:'expression'})
const speech = facialTrack3D(info,[
  bind(0,'seal',contact),bind(0,'jawOpen',constant(.22)),bind(1,'jawOpen',constant(.06)),
  bind(2,'jawOpen',constant(.13)),bind(2,'tongueDental',rising),
  bind(0,'mouth_U',rising),bind(0,'mouth_O',rising.map(k=>({...k,weight:1-k.weight})))
],{layer:'speech'})
const sample = t=>speech(expression(base,t),t).meshMorphs
assert.deepEqual(sample(.11).map(({mesh,target})=>[mesh,target]),[
  [roles[0],'smile'],[roles[0],'seal'],[roles[0],'jawOpen'],[roles[1],'jawOpen'],
  [roles[2],'jawOpen'],[roles[2],'tongueDental'],[roles[0],'mouth_U'],[roles[0],'mouth_O']
])
const hits = {}
for (const fps of [24,30,60,120]) {
  const frames = Array.from({length:fps+1},(_,i)=>i/fps)
  hits[fps] = frames.filter(t=>sample(t)[1].weight===1).length
  const times = [...frames,.100999,.101,.11,.118999,.119,.119001].sort((a,b)=>a-b)
  const forward = times.map(t=>{
    const u = 3*t*t-2*t*t*t
    const expected = [.23,Number(t>=.101 && t<.119),.22,.06,.13,u,u,1-u]
    const actual = sample(t)
    assert.equal(actual.length,expected.length)
    actual.forEach(({weight},i)=>assert.ok(Math.abs(weight-expected[i])<1e-12,`${fps} fps at ${t}, channel ${i}`))
    return actual
  })
  assert.deepEqual(times.reverse().map(sample),forward.reverse())
}
assert.deepEqual(hits,{24:0,30:0,60:1,120:2})
console.log('Contact samples by fps',hits)
