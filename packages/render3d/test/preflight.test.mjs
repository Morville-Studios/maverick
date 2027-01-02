import test from 'node:test'
import {encodeGLB} from './glb-fixture.js'
import assert from 'node:assert/strict'
import {preflight} from '../dist/preflight.js'

function fixture(edit=()=>{}){
  const bin=new Uint8Array(36)
  new DataView(bin.buffer).setFloat32(20,1,true)
  const doc={
    asset:{version:'2.0'},scenes:[{nodes:[0,1]}],
    nodes:[{}, {mesh:0,skin:0}],
    meshes:[{primitives:[{material:0,attributes:{POSITION:0,JOINTS_0:1,WEIGHTS_0:2}}]}],
    skins:[{joints:[0]}], materials:[{}],
    buffers:[{byteLength:36}],
    bufferViews:[{buffer:0,byteLength:12},{buffer:0,byteOffset:12,byteLength:8},
      {buffer:0,byteOffset:20,byteLength:16}],
    accessors:[{componentType:5126,type:'VEC3',count:1,bufferView:0},
      {componentType:5123,type:'VEC4',count:1,bufferView:1},
      {componentType:5126,type:'VEC4',count:1,bufferView:2}]
  }
  edit(doc,bin)
  return encodeGLB(doc,bin)
}

test('embedded GLB accepts a dense skin and rejects truncation or overrun',()=>{
  preflight(fixture())
  assert.throws(()=>preflight(fixture().slice(0,-1)),/size/)
  assert.throws(()=>preflight(fixture(d=>d.accessors[1].count++)),/bounds/)
})
test('GLB rejects external resources, unavailable extensions and missing texture links',()=>{
  assert.throws(()=>preflight(fixture(d=>d.buffers[0].uri='mesh.bin')),/external/)
  assert.throws(()=>preflight(fixture(d=>d.images=[{uri:'photo.png'}])),/image/)
  assert.throws(()=>preflight(fixture(d=>d.extensionsRequired=['unknown'])),/extensions/)
  for(const [ext,key] of [['KHR_materials_clearcoat','clearcoatNormalTexture'],['KHR_materials_iridescence','iridescenceThicknessTexture']])
    assert.throws(()=>preflight(fixture(d=>{d.materials=[{extensions:{[ext]:{[key]:{index:9}}}}]})),/Texture index/)
  assert.throws(()=>preflight(fixture(d=>d.materials[0].normalTexture={index:0})),/normalTexture/)
  assert.throws(()=>preflight(fixture(d=>d.textures=[{source:42}])),/texture image/)
})
test('GLB checks root hierarchy, skin membership and each packed palette lane',()=>{
  assert.throws(()=>preflight(fixture(d=>d.nodes[0].children=[0])),/root|cyclic/)
  assert.throws(()=>preflight(fixture(d=>d.skins[0].joints=[99])),/skin joint/)
  assert.throws(()=>preflight(fixture((_,bin)=>bin[19]=1)),/JOINTS_0/)
})

test('weights cannot be NaN or leave a vertex unbound',()=>{
  for (const w of [NaN,0,-1]) assert.throws(()=>preflight(fixture((_,bin)=>
    new DataView(bin.buffer).setFloat32(20,w,true))),/skin weight/)
})

test('sparse morph accessors require valid bounded indices and values',()=>{
  function morph(change){
    return fixture((doc,bin)=>{
      doc.bufferViews.push({buffer:0,byteOffset:12,byteLength:2},{buffer:0,byteLength:12})
      doc.accessors.push({componentType:5126,type:'VEC3',count:1,
        sparse:{count:1,indices:{bufferView:3,componentType:5123},values:{bufferView:4}}})
      doc.meshes[0].primitives[0].targets=[{POSITION:3}]
      change?.(doc,bin)
    })
  }
  preflight(morph())
  assert.throws(()=>preflight(morph((doc,bin)=>bin[12]=1)))
  assert.throws(()=>preflight(morph(doc=>doc.bufferViews[4].byteLength=8)))
  assert.throws(()=>preflight(morph(doc=>doc.accessors[3].sparse.count=2)))
})

test('validated ranges and optional embedded rig metadata reject stale joints and sockets',()=>{
  const make=edit=>fixture(d=>{
    d.nodes[0].name='fin'
    const rig={id:'fish',version:1,joints:[{name:'fin',parent:null}],sockets:{probe:'fin'}}
    d.skins[0].extras={avatarium:rig}
    edit?.(rig)
  })
  const data=make()
  assert.deepEqual(preflight(data),{clips:[]})
  const {metadata:{document,skins,json,binary}}=preflight(data,{metadata:true})
  assert.deepEqual(JSON.parse(new TextDecoder().decode(new Uint8Array(data,json.offset,json.length))),document)
  assert.equal(binary.offset+binary.length,data.byteLength)
  assert.deepEqual(skins[0].joints,['fin'])
  assert.equal(skins[0].rig.sockets.probe,'fin')
  assert.throws(()=>preflight(make(r=>r.sockets.probe='wing')),/socket probe/)
  assert.throws(()=>preflight(make(r=>r.joints[0].name='wing')),/binding at 0/)
})
