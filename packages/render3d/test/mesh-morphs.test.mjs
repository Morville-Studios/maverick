import test from 'node:test'
import assert from 'node:assert/strict'
import {facialTrack3D} from '../dist/production.js'

const info={id:'face',meshes:['skin','teeth','tongue'].map(name=>({name,morphs:['jawOpen','smile']})),
  morphs:['jawOpen','smile'],joints:[],clips:[]}
const base={id:'host',asset:'face'}
const binding={mesh:'teeth',target:'jawOpen',gain:1}
const channel={name:'jawBite',keys:[{frame:0,weight:.4},{frame:2,weight:0}],meshMorphs:[binding]}

test('scoped track rejects ambiguous or stale targets without renaming the asset',()=>{
  const copy=structuredClone(info)
  const ambiguous={...info,meshes:[...info.meshes,info.meshes[1]]}
  assert.throws(()=>facialTrack3D(ambiguous,[channel]),/ambiguous/)
  for(const mesh of [-1,.5,3,'Teeth','absent']){
    assert.throws(()=>facialTrack3D(info,[{...channel,meshMorphs:[{...binding,mesh}]}]),/Missing/)
  }
  assert.throws(()=>facialTrack3D(info,[{...channel,meshMorphs:[{...binding,target:'missing'}]}]),/Missing/)
  for(const gain of [-.5,2,Infinity,NaN])
    assert.throws(()=>facialTrack3D(info,[channel],{meshMask:[{...binding,gain}]}),/binding/)
  assert.throws(()=>facialTrack3D(info,[channel],{meshMask:[binding,{...binding,mesh:1}]}),/binding/)
  const byIndex=facialTrack3D(info,[{...channel,meshMorphs:[{...binding,mesh:1}]}])(base,1)
  assert.equal(byIndex.meshMorphs[0].meshName,'teeth')
  const replaced={...info,meshes:[info.meshes[0],info.meshes[2],info.meshes[1]]}
  assert.throws(()=>facialTrack3D(replaced,[])(byIndex,1),/Missing/)
  assert.deepEqual(info,copy)
})

test('masked channels reserve baked ownership and reject double writes',()=>{
  const sample=facialTrack3D(info,[channel],{layer:'speech',relative:true,meshMask:[{...binding,mesh:1,gain:.5}]})
  const first=sample(base,1)
  assert.deepEqual(first.meshMorphs,[{mesh:'teeth',target:'jawOpen',layer:'speech',mode:'add',weight:.1,channel:'jawBite'}])
  assert.deepEqual(sample(base,1),first)
  assert.throws(()=>sample(first,1),/Conflicting/)
  const baked={...base,bakedMorphs:[{mesh:1,target:'jawOpen'}]}
  assert.throws(()=>sample(baked,0),/Conflicting/)
  for(const field of ['morphs','morphOffsets'])
    assert.throws(()=>facialTrack3D(info,[])({...baked,[field]:{jawOpen:0}},1),/Conflicting/)
  assert.equal(facialTrack3D(info,[channel],{meshMask:[]})(baked,1).meshMorphs,undefined)
  assert.equal(facialTrack3D(info,[channel])(base,2).meshMorphs[0].weight,0)
})
