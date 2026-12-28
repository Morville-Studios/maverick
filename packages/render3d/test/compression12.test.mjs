import test from 'node:test'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {brotliCompressSync,brotliDecompressSync} from 'node:zlib'
import {MeshoptEncoder} from 'meshoptimizer'
import {AnimationMixer,Vector3,LoopOnce} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readGLBContainer} from '../dist/preflight.js'
import {testGLB,encodeGLB} from './glb-fixture.js'

const api=process.env.MAVERICK_RENDERER_DIST
  ?await import(pathToFileURL(resolve(process.env.MAVERICK_RENDERER_DIST,'production.js')))
  :await import('../dist/production.js')

// Resample the test rig's existing translation into a dense clip. Keep every
// fixture in memory. No production asset or consumer file is opened.
function fixture(){
  const original=testGLB(1.12345,1.23456)
  const {doc,bin}=readGLBContainer(original)
  const count=241,positions=new Float32Array(original,bin+112,6)
  const times=new Float32Array(count),keys=new Float32Array(count*3)
  for(let i=0;i<count;i++){
    const t=times[i]=i/(count-1)
    for(let j=0;j<3;j++)keys[i*3+j]=positions[j]*(1-t)+positions[3+j]*t
  }
  const data=new Uint8Array(104+times.byteLength+keys.byteLength)
  data.set(new Uint8Array(original,bin,104))
  data.set(new Uint8Array(times.buffer),104)
  data.set(new Uint8Array(keys.buffer),104+times.byteLength)
  doc.bufferViews[3].byteLength=times.byteLength
  doc.bufferViews[4]={buffer:0,byteOffset:104+times.byteLength,byteLength:keys.byteLength}
  doc.accessors[3].count=doc.accessors[4].count=count
  doc.buffers[0].byteLength=data.length
  return encodeGLB(doc,data)
}

function compress(bytes,quantize){
  const {doc,bin}=readGLBContainer(bytes)
  const key='EXT_meshopt_compression'
  const pieces=[]
  let size=0
  for(const [i,view] of doc.bufferViews.entries()){
    const offset=bin+(view.byteOffset??0)
    let part=new Uint8Array(bytes,offset,view.byteLength)
    if(i===0||i===4){
      const count=doc.accessors[i].count,byteStride=12,mode='ATTRIBUTES'
      const filter=quantize.includes(i)?'EXPONENTIAL':'NONE'
      if(filter!=='NONE')part=MeshoptEncoder.encodeFilterExp(
        new Float32Array(bytes,offset,count*3),count,byteStride,16,'SharedVector')
      part=MeshoptEncoder.encodeGltfBuffer(part,count,byteStride,mode)
      view.buffer=1
      view.extensions={[key]:{buffer:0,byteOffset:size,byteLength:part.length,byteStride,count,mode,filter}}
    }else view.byteOffset=size
    pieces.push({part,offset:size})
    size+=Math.ceil(part.length/4)*4
  }
  const encoded=new Uint8Array(size)
  for(const {part,offset} of pieces)encoded.set(part,offset)
  doc.buffers.unshift({byteLength:size})
  doc.extensionsRequired=doc.extensionsUsed=[key]
  return encodeGLB(doc,encoded)
}

async function probe({bytes}){
  const {scene,animations}=await new GLTFLoader().parseAsync(bytes,'')
  const mesh=scene.children[0]
  assert(mesh.isSkinnedMesh)
  const mixer=new AnimationMixer(scene)
  const action=mixer.clipAction(animations[0]).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  return {
    sample(){
      const points=[]
      for(let frame=0;frame<=480;frame++){
        mixer.setTime(frame/480)
        scene.updateMatrixWorld(true)
        for(let vertex=0;vertex<3;vertex++)
          points.push(...mesh.getVertexPosition(vertex,new Vector3()).toArray())
      }
      assert(Math.abs(points.at(-2)-points[7])>.99,'No animated movement')
      return points
    },
    release(){
      mixer.stopAllAction()
      mixer.uncacheRoot(scene)
      mesh.geometry.dispose()
      mesh.material.dispose()
      mesh.skeleton.dispose()
    }
  }
}

test('PERF-06 Meshopt geometry, clip precision and Brotli round-trip with pose checks',async t=>{
  await MeshoptEncoder.ready
  const source=fixture(),decoded=[],transport=[]
  for(const [id,quantize] of [['ordinary',null],['meshopt',[]],['positions16',[0]],['clip16',[4]],['both16',[0,4]]]){
    const encoded=quantize?compress(source,quantize):source
    const br=brotliCompressSync(new Uint8Array(encoded))
    const start=performance.now()
    const restored=brotliDecompressSync(br)
    const inflateMs=performance.now()-start
    assert.deepEqual(new Uint8Array(restored),new Uint8Array(encoded))
    const decodeStart=performance.now()
    const variant=await api.resolveGLBVariant3D('actor',async()=>{
      assert.equal(id,'ordinary')
      return source
    },quantize?{meshopt:async()=>encoded}:{})
    const resolveMs=performance.now()-decodeStart
    assert.equal(variant.codec,quantize?'meshopt':'ordinary')
    decoded.push({id,bytes:variant.bytes})
    transport.push({id,wireBytes:encoded.byteLength,brBytes:br.length,inflateMs,resolveMs})
  }
  const rows=await api.compareGLBVariants3D(decoded,probe)
  for(const [i,row] of rows.entries()){
    assert.equal(row.unsupported,undefined)
    assert.equal(row.accessorBytes,rows[0].accessorBytes)
    assert(row.maxPoseError!==null&&row.maxPoseError<.0001,row.id+' pose '+row.maxPoseError)
    if(i<2)assert.equal(row.maxPoseError,0)
    if(i>1)assert(row.maxPoseError>0,'Quantization did not affect '+row.id)
    t.diagnostic(JSON.stringify({...transport[i],accessorBytes:row.accessorBytes,
      parseMs:row.decodeMs,maxErrorMetres:row.maxPoseError}))
  }
  assert(transport[4].wireBytes<transport[0].wireBytes)
  const control=readGLBContainer(source)
  control.doc.extensionsRequired=['KHR_mesh_quantization']
  const required=encodeGLB(control.doc,new Uint8Array(source,control.bin))
  await assert.rejects(api.resolveGLBVariant3D('unsupported',async()=>required),/required extensions/)
})
