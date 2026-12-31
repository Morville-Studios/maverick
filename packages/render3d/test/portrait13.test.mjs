import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshStandardMaterial,ShaderLib,Texture} from 'three'
import {resolvePortrait3D,validatePortrait3D} from '../dist/portrait.js'
import {portraitProgram,signature} from '../dist/portrait-shader.js'
import {validateFrame} from '../dist/scene.js'
import {check,checkPortraitOrder} from './profile-controls13.mjs'

test('portrait order covers every index and rejects a one-level seek error',async()=>{
  const order=[],resets=[]
  const report=await checkPortraitOrder((j,t,reset)=>{
    if(reset)resets.push(order.length)
    order.push(j)
    return Uint8Array.of(j)
  })
  assert.equal(report.motion.length,90)
  assert.equal(new Set(report.digests).size,96)
  assert.deepEqual(order.slice(96,192),order.slice(0,96).reverse())
  assert.equal(new Set(order.slice(192)).size,96)
  assert.deepEqual(resets.slice(0,6),[0,16,32,48,64,80])
  assert.equal(resets.length,198)
  let i=0
  await assert.rejects(checkPortraitOrder(j=>Uint8Array.of(j+Number(i++===232))),/"i":232,"j":88/)
})

test('portrait replay rejects a one-level change and locates it in the full frame',async()=>{
  const image={width:1920,height:1080,rgba:new Uint8Array(1920*1080*4)}
  let index=0
  const bank={resetHistory(){},capture(){
    // The fifth capture revisits 1.3 seconds for the first time.
    image.rgba[4*(1920*127+1223)+2]=index++===4?72:71
    return image
  }}
  const who={hairPortrait:{coverage:'/////w=='}}
  await assert.rejects(check({bank,who,kind:'Hair',filterCheck:false,sample:()=>({})}),
    /solid at 1\.3 channels 1 max 1 first {"x":1223,"y":127,"channel":"B","before":71,"after":72}/)
})

test('RGB hair interpolates inside covered samples without changing UVs or vertex opacity',()=>{
  for(const [role,vertexColors] of [['hair',true],['hair',false],['skin',true]]){
    const material=new MeshStandardMaterial({vertexColors})
    const shader={...ShaderLib.standard,uniforms:{}}
    try{
      portraitProgram({role},'quality').bind(material)
      material.onBeforeCompile(shader,{})
      for(const stage of ['vertex','fragment']){
        const source=shader[stage+'Shader']
        if(role==='hair'&&vertexColors){
          assert.match(source,/centroid varying vec3 vColor;/)
          assert.match(source,/\n\s*varying vec4 vColor;/)
        }else assert.ok(source.includes('#include <color_pars_'+stage+'>'))
        assert.doesNotMatch(source,/centroid varying vec2/)
      }
    }finally{material.dispose()}
  }
})

test('strand filtering opts in per material and rejects invalid strengths',()=>{
  const surface={role:'hair',coverage:'c',flow:'f'}
  const maps={c:new Texture(),f:new Texture()}
  const document={version:1,materials:{card:surface}}
  const bind=fields=>resolvePortrait3D({...document,materials:{card:{...surface,...fields}}},maps)
  for(const name of ['specularFilter','coverageFilter']){
    for(const value of [NaN,Infinity,1.01,-.01,true,'1'])assert.throws(()=>bind({[name]:value}),RangeError)
    assert.throws(()=>bind({role:'skin',[name]:1}),RangeError)
    const key=v=>signature(bind(v).materials.card,'quality')
    assert.equal(key({}),key({[name]:0}))
    assert.notEqual(key({}),key({[name]:.3}))
    assert.equal(key({[name]:.3}),key({[name]:1}))
    assert.equal(bind({[name]:1}).materials.card.coverage,maps.c)
    assert.equal(validatePortrait3D({version:1,materials:{card:{role:'hair',[name]:1}}}).length,1)
  }
  assert.deepEqual(surface,{role:'hair',coverage:'c',flow:'f'})
})

test('shadow caster reach is a finite nonnegative number of metres',()=>{
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.5}
  const frame=casterReach=>({camera,nodes:[],sun:{position:[1,2,3],intensity:1,
    shadowFocus:{center:[0,0,0],size:.5,casterReach}}})
  for(const bad of [-.1,Infinity,NaN,'1'])assert.throws(()=>validateFrame(frame(bad)),/shadow focus/)
  for(const reach of [undefined,0,.25,3])validateFrame(frame(reach))
})
