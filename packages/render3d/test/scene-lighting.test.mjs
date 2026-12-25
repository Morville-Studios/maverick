import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareSceneLighting3D} from '../dist/scene-lighting.js'
import {sampleGrid3D} from '../dist/vector-grid.js'

const camera={kind:'perspective',position:[0,1,4],target:[0,1,0],fov:.8}
const panel={id:'main',...camera,rect:[0,0,1,1],settings:{contacts:.25}}
const lamp={kind:'spot',position:[0,3,1],target:[0,0,0],intensity:6,shadows:true}
const source={position:[0,4,0],radius:5,color:[1,0,0]}
const grid={min:[-2,-2,-2],max:[2,2,2],dimensions:[2,2,2],values:Float32Array.from({length:24},(_,i)=>i%6<3?0:1)}
const frame={
  camera,actors:[{id:'walker',asset:'rig',position:[1,2,3]}],
  reflectionProbes:[{position:[0,0,0],receivers:['mirror'],refresh:false}],
  nodes:[
    {id:'mirror',shape:'sphere',parent:'group',position:[1,0,0],materialProgram:{layers:[],opacity:.72}},
    {id:'group',shape:'group',position:[-2,0,0],scale:[2,1,1]},
    {id:'screen',shape:'box',position:[0,2,0],scale:[1,1,.5]},
    {id:'outside',shape:'box'}
  ]
}
const setup={receivers:['mirror','screen'],grid,lights:[source],lamps:[lamp],
  blockers:[{node:'screen',transmission:.1}],follow:[{probe:0,node:'mirror'}],effects:{contacts:.8,indirect:{samples:48}}}
test('scene lighting tracks parents, moving blockers, probes and panel lights without rewriting inputs',()=>{
  const original=structuredClone(frame)
  const result=prepareSceneLighting3D(frame,[panel],setup)
  const {nodes,reflectionProbes:[probe]}=result.frame
  assert.deepEqual(frame,original)
  assert.deepEqual(result.requires,['cinematic'])
  assert.deepEqual(probe.position,[0,0,0])
  assert.ok(probe.refresh)
  const program=nodes[0].materialProgram
  assert.equal(program.opacity,.72)
  assert.deepEqual(program.lighting.blockers[0].min,[-.5,1.5,-.25])
  assert.equal(program.lighting.blockers[0].transmission,.1)
  assert.equal(nodes[2].materialProgram.lighting.blockers.length,0)
  assert.equal(nodes[3],frame.nodes[3])
  assert.equal(result.panels[0].settings.contacts,.25)
  assert.equal(result.panels[0].settings.indirect.samples,48)
  assert.equal(result.panels[0].lightMode,'append')
  assert.deepEqual(result.panels[0].lights,[lamp])
  const next=structuredClone(frame)
  next.nodes[1].position=[0,0,0]
  next.nodes[2].position=[1,2,0]
  const move=prepareSceneLighting3D(next,[panel],setup)
  const lit=move.frame.nodes[0].materialProgram.lighting
  assert.deepEqual(move.frame.reflectionProbes[0].position,[2,0,0])
  assert.deepEqual(lit.blockers[0].min,[.5,1.5,-.25])
  assert.deepEqual(sampleGrid3D(grid,program.lighting.probes.anchor),[.5,.5,.5])
  assert.deepEqual(sampleGrid3D(grid,lit.probes.anchor),[1,1,1])
  const follow=prepareSceneLighting3D(next,[panel],{follow:[{probe:0,actor:'walker'}]})
  assert.deepEqual(follow.frame.reflectionProbes[0].position,[1,2,3])
})
test('scene lighting rejects stale references and over-budget inputs',()=>{
  for(const options of [
    {receivers:['unknown']},{blockers:[{node:'group'}]},{blockers:[{node:'screen',transmission:-1}]},
    {receivers:['mirror','mirror']},{follow:[{probe:0,actor:'missing'}]},{follow:[{probe:1,node:'screen'}]},
    {lights:Array(257).fill(source)},{effects:{contacts:2}}
  ])assert.throws(()=>prepareSceneLighting3D(frame,[panel],options),RangeError)
})

test('authored local emitters also receive moving scene blockers',()=>{
  const copy=structuredClone(frame)
  copy.nodes[0].materialProgram.lighting={lights:[source]}
  const {frame:lit}=prepareSceneLighting3D(copy,[panel],{blockers:[{node:'screen'}]})
  const lighting=lit.nodes[0].materialProgram.lighting
  assert.equal(lighting.blockers.length,1)
  assert.deepEqual(lighting.lights,[source])
})
