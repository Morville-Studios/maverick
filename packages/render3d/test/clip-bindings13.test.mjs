import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Cast} from '../dist/actors.js'
import {testGLB} from './glb-fixture.js'
import {fixture} from './render-facial12.mjs'
import {collision} from './render-ownership13.mjs'

for(const [first,second] of [['Head','Head'],['A B','A_B']]){
  test('baked weights follow the loaded second mesh for '+first+' / '+second,async t=>{
    const cast=new Cast(new Scene(),true)
    t.after(()=>cast.reset(true))
    const data=collision(first,second)
    for(let run=0;run<2;run++){
      const info=await cast.load('case',data)
      const owner=info.clips[0].morphBindings
      assert.deepEqual(owner,fixture().names.map((target,index)=>({mesh:1,meshName:second+'_1',index,target})))
      assert(Object.isFrozen(owner)&&owner.every(Object.isFrozen))
      const actor={id:'lead',asset:'case',inspectMorphs:true,motion:{clip:'reference',seconds:430/24},
        bakedMorphs:[{mesh:2,target:'seal'},...owner]}
      const write=(mesh,target='jawOpen',weight=0)=>({...actor,meshMorphs:[{mesh,target,channel:'jaw',layer:'speech',weight}]})
      cast.sync([write(0,'jawOpen',.125)])
      const rows=cast.current(actor.id).readMorphs()
      assert.equal(rows.find(r=>r.mesh===0&&r.target==='jawOpen').final,.125)
      assert.equal(rows.find(r=>r.mesh===1&&r.target==='jawOpen').final,.5)
      assert.deepEqual(rows.filter(r=>r.clips.length).map(r=>r.mesh),owner.map(r=>r.mesh))
      assert.throws(()=>cast.sync([write(1)]),/Conflicting morph/)
      assert.throws(()=>cast.sync([write(2,'seal')]),/Conflicting morph/)
      assert.throws(()=>cast.sync([{...actor,morphs:{jawOpen:0}}]),/Conflicting baked/)
      cast.unload('case')
    }
  })
}

test('distinguish non-weight clips, expanded primitives and unresolved weight vectors',async t=>{
  const cast=new Cast(new Scene(),true)
  t.after(()=>cast.reset(true))
  const rig=await cast.load('rig',testGLB(1,1))
  assert.deepEqual(rig.clips[0].morphBindings,[])
  const multi=await cast.load('multi',collision('x','y',doc=>{
    const ps=doc.meshes[1].primitives
    ps.push(structuredClone(ps[0]))
  }))
  assert.deepEqual(multi.clips[0].morphBindings.map(b=>b.mesh),[1,1,1,1,1,1,2,2,2,2,2,2])
  const invalid=await cast.load('ambiguous',collision('x','y',doc=>{
    doc.meshes[1].extras.targetNames[1]='jawOpen'
  }))
  assert.equal(invalid.clips[0].morphBindings,null)
  const actor={id:'guard',asset:'ambiguous',bakedMorphs:invalid.clips[0].morphBindings}
  assert.throws(()=>cast.sync([actor]),/Unresolved baked morph ownership/)
  assert.throws(()=>cast.sync([{...actor,morphs:{jawOpen:0}}]),/Unresolved baked morph ownership/)
  cast.sync([{id:actor.id,asset:actor.asset}])
})
