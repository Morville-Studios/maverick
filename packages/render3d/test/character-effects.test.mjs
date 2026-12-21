import test from 'node:test'
import assert from 'node:assert/strict'
import {Wearable3D,swapWardrobe3D} from '../dist/character-effects.js'

for(const kind of ['hair','cloth'])test(kind+' seeks independently of playback order and resumes exact velocities',()=>{
  const options={id:kind,kind,points:[[0,1,0],[0,.9,0],[0,.8,0],[0,.7,0]],width:.06,color:0xe54657}
  const item=new Wearable3D(options)
  const inputs=Array.from({length:90},(_,i)=>({pin:[i*.015,1,0],wind:[2,0,-3]}))
  const take=[...item.record(inputs)]
  const nodes=item.nodes()
  assert.equal(nodes.length,3)
  assert.ok(nodes[0].position[0]>1)
  assert.equal(nodes[0].shape,kind==='hair'?'sphere':'box')
  item.seek(take[28])
  assert.deepEqual(item.step(inputs[29]),take[29])
  item.seek(JSON.parse(JSON.stringify(take[89])))
  assert.deepEqual(item.nodes(),nodes)
  assert.throws(()=>item.seek({...take[0],id:'other'}))
  item.dispose()
  assert.throws(()=>item.nodes())
})
test('swap fitted variants preserving action and reject incompatible coverage',()=>{
  const source={binding:'rig',info:{id:'a',joints:['head'],materials:['shirt'],clips:[{name:'jump',duration:1}]}}
  const target={binding:'rig',info:{...source.info,id:'b'},colors:{shirt:0x123456}}
  const actor={id:'npc',asset:'a',motions:[{clip:'jump',seconds:.45,weight:1}]}
  const fitted=swapWardrobe3D(actor,source,target)
  assert.equal(fitted.asset,'b')
  assert.equal(fitted.colors.shirt,0x123456)
  assert.deepEqual(actor.motions,fitted.motions)
  for(const override of [{binding:'other'},{info:{...target.info,clips:[]}},{info:{...target.info,joints:[]}},{colors:{vest:23}}])
    assert.throws(()=>swapWardrobe3D(actor,source,{...target,...override}))
  assert.equal(actor.asset,'a')
})
