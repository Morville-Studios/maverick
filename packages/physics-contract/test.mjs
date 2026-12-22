import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {validatePhysics,openPhysics,resolvePhysicsProfile,PhysicsError} from './index.mjs'

const bytes = path => readFileSync(new URL('./fixtures/'+path,import.meta.url))
const fixture = name => ['physics','binding','manifest'].map(type=>JSON.parse(bytes(name+'.'+type+'.json')))

for (const name of ['sprite','rig']) {
  test(name+' resolves five profiles independently and snapshots are immutable', async () => {
    const [value,host,manifest] = fixture(name)
    const first = await openPhysics(manifest,host,bytes)
    assert.equal(first.profile.id,'gameplay')
    for (const profile of ['cinematic','gameplay','combat','crowd','lightweight']) {
      const result = validatePhysics(value,host,profile)
      assert.deepEqual(result.descriptor,value)
      const restored=JSON.parse(JSON.stringify(result.descriptor))
      assert.deepEqual(await openPhysics(manifest,host,bytes,profile),validatePhysics(restored,host,profile))
      assert.equal(result.profile.id,profile)
      assert.deepEqual(result.masks[1],{id:'chest',group:8,accepts:4})
      if (name==='rig') assert.equal(result.masks.at(-1).group,2147483648)
      assert.throws(()=>result.descriptor.shapes[0].offset[0]=100, TypeError)
    }
    value.shapes[0].offset[0]=100
    assert.notEqual(first.descriptor.shapes[0].offset[0],100)
  })
}

const cases = {
  'unsupported version': d=>d.version++,
  'unexpected executable fields': d=>d.shapes[1].script='throw Error()',
  'mixed units': d=>d.units='px',
  'wrong rig': d=>d.bindingId='old',
  'wrong asset': d=>d.assetId='old',
  'missing anchor': d=>d.shapes[0].anchor='ghost',
  '2D anchor': (_,h)=>h.anchors[0].kind='pivot',
  'negative box extent': d=>d.shapes[1].geometry.halfExtents[0]=-1,
  'non-finite radius': d=>d.shapes[2].geometry.radius=NaN,
  'unsupported geometry': d=>d.shapes[2].geometry.kind='mesh',
  'invalid capsule height': d=>d.shapes[0].geometry.height=.2,
  'axis not normalized': d=>d.shapes[0].geometry.axis[1]=0,
  'quaternion not normalized': d=>d.shapes[0].rotation[3]=2,
  'missing region': d=>delete d.shapes[1].region,
  'invalid mask': (_,h)=>h.groups[3].bit=32,
  'duplicate bits': (_,h)=>h.groups[1].bit=0,
  'unknown group': d=>d.shapes[1].accepts=['unknown'],
  'self exclusion': d=>d.shapes[1].excludes=['chest'],
  'duplicate shape ID': d=>d.shapes.push(d.shapes[0]),
  'invalid joint axis': d=>d.constraints[0].axisA[0]=2,
  'inverted limits': d=>d.constraints[0].limitsRad=[1,-1],
  'orphan joint body': d=>d.constraints[0].b='missing',
  'missing joint in profile': d=>d.profiles[1].constraints=['hinge'],
  'invalid authority': d=>d.profiles[1].channels[0].authority='hybrid',
  'double ownership': d=>{
    d.channels.push({...d.channels[0],id:'second'})
    for(const p of d.profiles) p.channels.push({...p.channels[0],id:'second'})
  },
  'missing clip': (_,h)=>h.clips=[],
  'duplicate track': d=>d.tracks.push(d.tracks[0]),
  'invalid timebase': d=>d.timebase.denominator=0,
  'wrong clip rate': d=>d.tracks[0].timebase.numerator=12,
  'marker outside clip': d=>d.tracks[0].markers[0].frame=12,
  'overlapping intervals': d=>d.tracks[0].enabled.push({start:8,end:10}),
  'empty interval': d=>d.tracks[0].enabled[0].end=6,
  'unordered keys': d=>d.tracks[0].keys.reverse(),
  'bad key rotation': d=>d.tracks[0].keys[0].rotation[3]=0,
  'invalid default': d=>d.defaultProfile='ghost',
  'circular fallback': d=>d.profiles[4].fallback='crowd',
  'missing capability': (_,h)=>h.features=[],
  'incompatible tier': (_,h)=>h.tier='low',
  'non-positive budget': d=>d.profiles[0].budget.substeps=0
}
for (const [label,change] of Object.entries(cases)) {
  test('reject '+label,()=>{
    const [value,host] = fixture('rig')
    change(value,host)
    assert.throws(()=>validatePhysics(value,host,'combat'),PhysicsError)
  })
}

test('2D physical mass needs explicit conversion and errors identify the offending shape',()=>{
  const [d,h] = fixture('sprite')
  d.shapes[0].material.massKg=1
  assert.throws(()=>validatePhysics(d,h),{assetId:d.assetId,profile:'gameplay',shapeId:'body',field:'pixelsPerMetre'})
  d.pixelsPerMetre=30
  validatePhysics(d,h)
  d.shapes[0].geometry.size[1]=0
  assert.throws(()=>validatePhysics(d,h),PhysicsError)
})

test('no implicit fallback or mutation after a failed switch',()=>{
  const [d,h]=fixture('rig')
  h.features=[]
  let state=validatePhysics(d,h)
  assert.throws(()=>state=validatePhysics(d,h,'combat'),PhysicsError)
  assert.throws(()=>validatePhysics(d,h,'missing'),PhysicsError)
  assert.equal(state.profile.id,'gameplay')
})

test('only explicitly requested fallback follows valid links and reports every reason',()=>{
  const [d,h]=fixture('rig')
  const p=id=>d.profiles.find(item=>item.id===id)
  h.tier='low'
  assert.throws(()=>resolvePhysicsProfile(d,h,'combat'),/Unsupported detail tier/)
  p('combat').fallback='crowd'
  p('crowd').requires=['unknown']
  assert.throws(()=>validatePhysics(d,h,'combat'),/Unsupported detail tier/)
  const result=resolvePhysicsProfile(d,h,'combat')
  assert.equal(result.requested,'combat')
  assert.equal(result.snapshot.profile.id,'lightweight')
  assert.equal(result.snapshot.profile.channels[0].authority,'inactive')
  assert.deepEqual(result.fallbacks,[
    {id:'combat',field:'tiers',reason:'Unsupported detail tier'},
    {id:'crowd',field:'requires',reason:'Missing capability unknown'}
  ])
  assert.ok(Object.isFrozen(result.fallbacks[1]))
  p('lightweight').requires=['unknown']
  assert.throws(()=>resolvePhysicsProfile(d,h,'combat'),/Missing capability unknown/)
  d.shapes[0].geometry.height=.2
  assert.throws(()=>resolvePhysicsProfile(d,h,'combat'),/Capsule/)
})

test('legacy omission skips resolution and malformed references never load',async()=>{
  const [,h,m]=fixture('sprite')
  const reject=()=>assert.fail('unexpected read')
  assert.equal(await openPhysics({},h,reject),null)
  await assert.rejects(openPhysics({physics:null},h,reject),PhysicsError)
  for(const path of ['../x.json','/absolute.json','https://example.com/a.json','x%2fy.json','a//b.json','x.json?query']){
    await assert.rejects(openPhysics({physics:{...m.physics,path}},h,reject),PhysicsError)
  }
  await assert.rejects(openPhysics(m,h,()=>new Uint8Array()),/hash mismatch/)
  for(const raw of [Buffer.from('{'),Buffer.of(255)]) {
    const sha256=createHash('sha256').update(raw).digest('hex')
    await assert.rejects(openPhysics({physics:{...m.physics,sha256}},h,()=>raw),/Invalid UTF-8 JSON/)
  }
})
