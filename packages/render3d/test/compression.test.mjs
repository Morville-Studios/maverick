import test from 'node:test'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {compareGLBVariants3D,packAtlas3D} from '../dist/compression.js'

// Same mesh and displacement as dense floats or a single sparse morph delta.
function fixture(sparse,extension,delta=1) {
  const count=96, size=count*12
  const bin=new Uint8Array(size+(sparse?16:size))
  const data=new DataView(bin.buffer)
  data.setFloat32(12,1,true)
  data.setFloat32(28,1,true)
  if(sparse) bin[size]=1
  data.setFloat32(size+(sparse?4:12),delta,true)
  const doc={
    asset:{version:'2.0'}, scenes:[{nodes:[0]}], nodes:[{mesh:0}],
    meshes:[{weights:[1],primitives:[{attributes:{POSITION:0},targets:[{POSITION:1}]}]}],
    buffers:[{byteLength:bin.length}],
    bufferViews:[{buffer:0,byteLength:size},...(sparse?
      [{buffer:0,byteOffset:size,byteLength:1},{buffer:0,byteOffset:size+4,byteLength:12}]:
      [{buffer:0,byteOffset:size,byteLength:size}])],
    accessors:[
      {bufferView:0,componentType:5126,type:'VEC3',count,min:[0,0,0],max:[1,1,0]},
      {componentType:5126,type:'VEC3',count,min:[0,0,0],max:[delta,0,0],...(sparse?
        {sparse:{count:1,indices:{bufferView:1,componentType:5121},values:{bufferView:2}}}:{bufferView:1})}
    ],
    extensionsUsed:extension?[extension]:[]
  }
  const json=new TextEncoder().encode(JSON.stringify(doc))
  const padded=Math.ceil(json.length/4)*4
  const bytes=new Uint8Array(28+padded+bin.length)
  const view=new DataView(bytes.buffer)
  for(const [offset,value] of [[0,0x46546c67],[4,2],[8,bytes.length],[12,padded],
    [16,0x4e4f534a],[20+padded,bin.length],[24+padded,0x004e4942]])view.setUint32(offset,value,true)
  bytes.fill(32,20,20+padded)
  bytes.set(json,20)
  bytes.set(bin,28+padded)
  return bytes.buffer
}

test('compare dense and sparse GLBs through Three, including a changed morph',async t=>{
  let released=0
  const rows=await compareGLBVariants3D([{id:'base',bytes:fixture(false)},
    {id:'sparse',bytes:fixture(true)},{id:'different',bytes:fixture(true,undefined,0.75)}],async ({bytes})=>{
    const {scene}=await new GLTFLoader().parseAsync(bytes,'')
    const mesh=scene.children[0]
    return {
      sample:()=>mesh.geometry.morphAttributes.position[0].array,
      release(){mesh.geometry.dispose();mesh.material.dispose();released++}
    }
  })
  t.diagnostic(JSON.stringify(rows))
  assert.equal(released,3)
  assert.ok(rows[1].savedBytes>0)
  assert.equal(rows[1].accessorBytes,2304)
  for(const row of rows)assert.ok(row.decodeMs!==null && row.startupMs>=row.decodeMs)
  assert.deepEqual(rows.map(row=>row.maxPoseError),[0,0,0.25])
})

test('declared codecs and invalid headers cannot count as successful trials',async()=>{
  const rows=await compareGLBVariants3D([
    ...['KHR_texture_basisu','KHR_draco_mesh_compression','EXT_meshopt_compression'].map(id=>({id,bytes:fixture(false,id)})),
    {id:'truncated',bytes:new ArrayBuffer(0)}
  ],async()=>assert.fail())
  for(const row of rows){
    assert.ok(row.unsupported)
    assert.equal(row.decodeMs,null)
  }
  let released=false
  await assert.rejects(compareGLBVariants3D([{id:'a',bytes:fixture(true)}],
    async()=>({sample:()=>[NaN],release(){released=true}})),/pose/)
  assert.ok(released)
})

test('atlas pads RGBA edges, wraps rows and rejects overflow or duplicate IDs',()=>{
  const a={id:'a',width:2,height:1,rgba:Uint8Array.of(1,2,3,4,5,6,7,8)}
  const b={id:'b',width:1,height:1,rgba:Uint8Array.of(10,11,12,13)}
  const atlas=packAtlas3D([a,b],6)
  assert.deepEqual([atlas.width,atlas.height],[4,6])
  assert.deepEqual(atlas.frames.get('b'),{x:1,y:4,width:1,height:1})
  assert.deepEqual([...atlas.rgba.slice(0,16)],[1,2,3,4,1,2,3,4,5,6,7,8,5,6,7,8])
  assert.deepEqual(atlas.rgba.slice(48,52),b.rgba)
  assert.throws(()=>packAtlas3D([a,a]),/tile/)
  assert.throws(()=>packAtlas3D([a,b],5),/limit/)
})
