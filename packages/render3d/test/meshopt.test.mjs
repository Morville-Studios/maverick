import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshoptEncoder} from 'meshoptimizer'
import {decodeMeshoptGLB3D,resolveGLBVariant3D} from '../dist/production.js'
import {readGLBContainer} from '../dist/preflight.js'
import {testGLB,encodeGLB} from './glb-fixture.js'

test('compressed positions round trip through the bundled Three decoder with bounded allocation',async()=>{
  await MeshoptEncoder.ready
  const bytes=testGLB(),{bin,doc}=readGLBContainer(bytes)
  const input=new Uint8Array(bytes,bin,36)
  const encoded=MeshoptEncoder.encodeGltfBuffer(input,3,12,'ATTRIBUTES')
  const packed=new Uint8Array(Math.ceil(encoded.length/4)*4)
  packed.set(encoded)
  const key='EXT_meshopt_compression'
  doc.extensionsRequired=doc.extensionsUsed=[key]
  doc.buffers=[{byteLength:encoded.length},{byteLength:36}]
  const ext={buffer:0,byteLength:encoded.length,count:3,byteStride:12,mode:'ATTRIBUTES'}
  doc.bufferViews[0]={buffer:1,byteLength:36,extensions:{[key]:ext}}
  const source=encodeGLB(doc,packed)
  const ordinary=async()=>bytes
  const fallback=await resolveGLBVariant3D('hero',ordinary)
  assert.equal(fallback.codec,'ordinary')
  assert.equal(fallback.bytes,bytes)
  const chosen=await resolveGLBVariant3D('hero',async()=>assert.fail('Unexpected fallback'),{meshopt:async()=>source})
  assert.equal(chosen.id,fallback.id)
  assert.equal(chosen.codec,'meshopt')
  await assert.rejects(resolveGLBVariant3D('hero',ordinary,{maxBytes:12}),/budget/)
  await assert.rejects(resolveGLBVariant3D('hero',ordinary,{meshopt:async()=>bytes}),/No meshopt/)
  await assert.rejects(resolveGLBVariant3D('hero',ordinary,{signal:AbortSignal.abort()}),/abort/i)
  const result=await decodeMeshoptGLB3D(source)
  assert.deepEqual(chosen.bytes,result)
  assert.deepEqual(new Uint8Array(result,readGLBContainer(result).bin,36),input)
  await assert.rejects(decodeMeshoptGLB3D(source,{maxBytes:24}),/budget/)
  await assert.rejects(decodeMeshoptGLB3D(source,{signal:AbortSignal.abort()}),/abort/i)
  ext.byteOffset=1000
  await assert.rejects(decodeMeshoptGLB3D(encodeGLB(doc,packed)),/range/)
  await assert.rejects(decodeMeshoptGLB3D(bytes),/No meshopt/)
})

test('without WebAssembly only the ordinary model is acquired',async()=>{
  const {execFileSync}=await import('node:child_process')
  execFileSync(process.execPath,['--input-type=module','-e',`
    import {resolveGLBVariant3D} from './dist/meshopt.js'
    import {testGLB} from './test/glb-fixture.js'
    globalThis.WebAssembly=undefined
    const result=await resolveGLBVariant3D('actor',async()=>testGLB(),{
      meshopt:async()=>{throw Error('Unsupported codec fetched')}
    })
    if(result.codec!=='ordinary'||result.id!=='actor')throw Error('Wrong fallback')
  `],{cwd:new URL('../',import.meta.url)})
})
