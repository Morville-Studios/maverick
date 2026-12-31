import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh, MeshStandardMaterial, MeshPhysicalMaterial, Scene} from 'three'
import {studioLights, temperatureFromWarmth, validateViews} from '../dist/cinematic/index.js'
import {studio} from '../dist/cinematic/lighting.js'
import {createOptics} from '../dist/cinematic/optics.js'

test('precision requests preserve sample count and restore the prior target on unsupported devices',()=>{
  for(const missing of ['EXT_color_buffer_float','EXT_float_blend','OES_texture_float_linear','four samples']){
    const scene=new Scene(),previous={},restored=[]
    const optics=createOptics({
      extensions:{has:name=>name!==missing},capabilities:{maxSamples:4},
      getContext:()=>({getInternalformatParameter:()=>new Int32Array([2,1])}),
      getRenderTarget:()=>previous,setRenderTarget:value=>restored.push(value)
    })
    try{
      const panel={settings:{float32Blend:true},lights:[]}
      assert.throws(()=>optics.apply(scene,null,panel,8,8,assert.fail),/float32Blend unavailable/)
      assert.deepEqual(restored,[previous])
      assert.equal(scene.children.length,0)
    }finally{optics.dispose()}
  }
})

test('precision checks follow the restored WebGL extension registry',()=>{
  const renderer={
    extensions:{has:()=>true},capabilities:{maxSamples:4},
    getContext:()=>({getInternalformatParameter:()=>new Int32Array([4,2,1])}),
    getRenderTarget:()=>null,setRenderTarget:target=>{if(target)throw Error('target bound')}
  }
  const optics=createOptics(renderer)
  const draw=()=>optics.apply(new Scene(),null,{settings:{float32Blend:true},lights:[]},8,8,assert.fail)
  try{
    assert.throws(draw,/target bound/)
    renderer.extensions={has:name=>name!=='EXT_float_blend'}
    assert.throws(draw,/float32Blend unavailable/)
    renderer.extensions={has:()=>true}
    renderer.capabilities.maxSamples=2
    assert.throws(draw,/float32Blend unavailable/)
    renderer.capabilities.maxSamples=4
    assert.throws(draw,/target bound/)
    renderer.setRenderTarget=()=>{}
    renderer.getContext=()=>({FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus:()=>0})
    assert.throws(draw,/float32Blend unavailable at the requested size/)
    assert.throws(draw,/float32Blend unavailable at the requested size/)
  }finally{optics.dispose()}
})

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
  validate({settings:{float32Blend:true}})
  for(const settings of [{float32Blend:1},{focusGuide:0},{focusGuide:NaN},{depthAwareFocus:1},{brushSpace:'world'}])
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
