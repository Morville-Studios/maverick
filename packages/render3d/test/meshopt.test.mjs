import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshoptEncoder} from 'meshoptimizer'
import {decodeMeshoptGLB3D} from '../dist/production.js'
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
  const result=await decodeMeshoptGLB3D(source)
  assert.deepEqual(new Uint8Array(result,readGLBContainer(result).bin,36),input)
  await assert.rejects(decodeMeshoptGLB3D(source,{maxBytes:24}),/budget/)
  await assert.rejects(decodeMeshoptGLB3D(source,{signal:AbortSignal.abort()}),/abort/i)
  ext.byteOffset=1000
  await assert.rejects(decodeMeshoptGLB3D(encodeGLB(doc,packed)),/range/)
  await assert.rejects(decodeMeshoptGLB3D(bytes),/No meshopt/)
})
