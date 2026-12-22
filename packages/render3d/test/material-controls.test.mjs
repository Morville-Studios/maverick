import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh, MeshStandardMaterial, MeshPhysicalMaterial, Scene} from 'three'
import {studioLights, temperatureFromWarmth, validateViews} from '../dist/cinematic/index.js'
import {studio} from '../dist/cinematic/lighting.js'

test('normalized warmth is explicit and does not reinterpret legacy panel values',()=>{
  assert.equal(temperatureFromWarmth(0),6500)
  assert.equal(temperatureFromWarmth(.52),9620)
  assert.equal(temperatureFromWarmth(-.52),3380)
  for(const x of [Infinity,NaN,1.01,-1.01,'0'])assert.throws(()=>temperatureFromWarmth(x),/warmth/)
})

test('studio lights can be inspected, changed and isolated without mutating defaults',()=>{
  const lamps=studioLights({key:3.4,window:.15})
  assert.deepEqual(lamps.map(l=>l.intensity),[0,.15,0,3.4])
  lamps[0].position[0]=90
  assert.equal(studioLights()[0].position[0],-1.4)
})

test('camera panels reject invalid light, guide and material overrides before rendering',()=>{
  const panel={position:[0,0,2],target:[0,0,0],id:'shot',fov:1,rect:[0,0,1,1]}
  const validate=patch=>validateViews([{...panel,...patch}])
  validate({lightMode:'append',settings:{temperature:.52,focusGuide:.05,depthAwareFocus:true,brushSpace:'surface'}})
  assert.throws(()=>validate({lightMode:'drop'}),/lightMode/)
  for(const settings of [{focusGuide:0},{focusGuide:NaN},{depthAwareFocus:1},{brushSpace:'world'}])
    assert.throws(()=>validate({settings}),/Invalid/)
  for(const override of [{roughness:-1},{normalScale:5},{specularIntensity:2},{detail:'no'},{sheen:NaN},
      {anisotropy:1.2},{inkWidth:8},{ink:-1},{brush:2}])
    assert.throws(()=>validate({surfaces:{Hair:override}}),/Hair/)
})

test('per-surface material controls survive repeated and failed draws without changing any source',()=>{
  const hair=new MeshStandardMaterial({name:'Hair',roughness:.91})
  const armor=new MeshPhysicalMaterial({name:'Armor',roughness:.2,metalness:.9})
  hair.normalScale.set(.75,-1)
  const head=new Mesh(undefined,hair),plate=new Mesh(undefined,armor),scene=new Scene()
  const shared=[hair,armor]
  const parts=new Mesh(head.geometry,shared)
  scene.add(head,plate,parts)
  const renderer=studio({shadowMap:{enabled:false}})
  const settings={detail:true}
  const draw=(surfaces,run)=>renderer.apply(scene,null,{settings,surfaces},run)
  const snapshot=m=>[m.roughness,m.specularIntensity,m.anisotropy,m.sheen,...m.normalScale.toArray()]
  let defaults,metal
  try{
    draw({},()=>{defaults=snapshot(head.material);metal=snapshot(plate.material)})
    assert.throws(()=>draw({Hair:{detail:false}},()=>{
      assert.equal(head.material,hair)
      assert.deepEqual(snapshot(plate.material),metal)
      throw Error('test interrupted draw')
    }),/interrupted draw/)
    assert.equal(head.material,hair)
    assert.equal(plate.material,armor)
    assert.equal(parts.material,shared)
    draw({Hair:{roughness:.81,normalScale:.5,specularIntensity:.3,anisotropy:.2,sheen:.1}},()=>{
      assert.deepEqual(snapshot(head.material),[.81,.3,.2,.1,.375,-.5])
      assert.equal(parts.material[0],head.material)
      assert.equal(parts.material[1],armor)
      assert.deepEqual(snapshot(plate.material),metal)
    })
    draw({},()=>assert.deepEqual(snapshot(head.material),defaults))
    renderer.apply(scene,null,{surfaces:{Hair:{ink:.2}}},()=>assert.equal(head.material,hair))
    assert.equal(hair.roughness,.91)
    assert.deepEqual(hair.normalScale.toArray(),[.75,-1])
    let disposals=0
    draw({},()=>head.material.addEventListener('dispose',()=>disposals++))
    hair.dispose()
    assert.equal(disposals,1)
  }finally{
    renderer.dispose()
    for(const m of [head,plate]){m.material.dispose();m.geometry.dispose()}
  }
})
