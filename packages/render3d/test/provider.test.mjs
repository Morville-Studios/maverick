import test from 'node:test'
import assert from 'node:assert/strict'
import {resolveAsset3D,AssetExtensions3D} from '../dist/production.js'
import {readGLBContainer,preflight} from '../dist/preflight.js'
import {texturedGLB,testGLB} from './glb-fixture.js'

test('G091 eight valid and eight rejected inputs plus four of each in render-basis',async()=>{
  const bytes=texturedGLB(),{doc,bin}=readGLBContainer(bytes)
  const png=doc.bufferViews[1]
  const files=new Map([['a.bin',new Uint8Array(bytes,bin,36)],['art/p.png',new Uint8Array(bytes,bin+png.byteOffset,png.byteLength)]])
  const external={...doc,buffers:[{uri:'a.bin',byteLength:36}],bufferViews:doc.bufferViews.slice(0,1),images:[{uri:'art/p.png'}]}
  const controller=new AbortController()
  let acquired=0,requests=0
  const options={availableBytes:2048,provider:{
    authorize:path=>files.has(path),
    acquire:async path=>{
      assert.ok(files.has(path))
      requests++
      acquired++
      return {bytes:files.get(path),release(){acquired--}}
    }
  }}
  const json=(changes={})=>JSON.stringify({...external,...changes})
  for(const source of [testGLB(),testGLB(1),bytes,json(),json({images:[{uri:'art/p.png',mimeType:'image/png'}]}),
    json({images:[{uri:'art/p.png'},{uri:'art/p.png'}]}),json({images:[],textures:[],materials:[{}]}),
    json({buffers:[...external.buffers,...external.buffers],bufferViews:[{...doc.bufferViews[0],buffer:1}]})]){
    const result=await resolveAsset3D(source,options)
    assert.ok(preflight(result,{metadata:true}))
    assert.equal(acquired,0)
    const {doc:packed,bin:offset}=readGLBContainer(result)
    if(packed.images?.length){
      const image=packed.bufferViews[packed.images[0].bufferView]
      assert.deepEqual(new Uint8Array(result,offset+image.byteOffset,image.byteLength),files.get('art/p.png'))
    }
  }
  const before=requests
  for(const uri of ['../a','https://example.invalid/','secret.png','art/%2e%2e/p.png'])
    await assert.rejects(resolveAsset3D(json({images:[{uri}]}),options),/Unauthorized/)
  assert.equal(requests,before)
  await assert.rejects(resolveAsset3D(json(),{...options,availableBytes:36}),/budget/)
  await assert.rejects(resolveAsset3D(json({bufferViews:[{buffer:0,byteLength:37}]}),options),/view/)
  await assert.rejects(resolveAsset3D(json({buffers:[{uri:'a.bin',byteLength:1}]}),options),/length/)
  await assert.rejects(resolveAsset3D(json(),{...options,signal:controller.signal,provider:{
    ...options.provider,async acquire(path){const lease=await options.provider.acquire(path);controller.abort();return lease}
  }}),{name:'AbortError'})
  assert.equal(acquired,0)
})
test('G093 two trusted handlers lower ten assets, malformed and unknown claims fail closed',async()=>{
  const extensions=new AssetExtensions3D()
  const options={extensions,availableBytes:1024,provider:{authorize:()=>true,acquire:async()=>({bytes:new Uint8Array(36),release(){}})}}
  const doc=readGLBContainer(testGLB()).doc
  doc.buffers[0].uri='mesh.bin'
  let calls=0
  const unregister=extensions.register('GAME_scale',d=>{
    calls++
    const n=d.extensions.GAME_scale
    if(!Number.isFinite(n))throw Error('Invalid scale')
    d.nodes[0].scale=[n,n,n]
    delete d.extensions.GAME_scale
  })
  const remove=extensions.register('GAME_name',d=>{d.nodes[0].name=d.extensions.GAME_name;delete d.extensions.GAME_name})
  assert.throws(()=>extensions.register('GAME_name',()=>{}))
  const required=['GAME_scale','GAME_name']
  const make=(n,overrides={})=>JSON.stringify({...doc,extensionsUsed:[...required,'OPTION_unknown'],
    extensionsRequired:required,extensions:{GAME_scale:n,GAME_name:'hero'},...overrides})
  for(let n=1;n<=10;n++){
    const result=readGLBContainer(await resolveAsset3D(make(n),options)).doc
    assert.deepEqual(result.nodes[0].scale,[n,n,n])
    assert.equal(result.nodes[0].name,'hero')
  }
  for(let n=0;n<5;n++)await assert.rejects(resolveAsset3D(make(n,{extensionsRequired:[...required,'OTHER_'+n]}),options))
  assert.equal(calls,10)
  for(const bad of [null,{},[],true,'1'])await assert.rejects(resolveAsset3D(make(bad),options))
  await assert.rejects(resolveAsset3D(make(1,{extensionsRequired:[...required,...required]}),options))
  unregister()
  remove()
  await assert.rejects(resolveAsset3D(make(1),options))
})
