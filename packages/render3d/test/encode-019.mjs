// QA only. Repack the existing Amara GLB losslessly. Keep embedded images untouched.
import {MeshoptEncoder} from 'meshoptimizer'
import {readFileSync,writeFileSync} from 'node:fs'
import {readGLBContainer} from '../dist/preflight.js'
import {encodeGLB} from './glb-fixture.js'

await MeshoptEncoder.ready
const bytes=new Uint8Array(readFileSync('docs/tutorial/office/amara.glb')).buffer
const {doc,bin}=readGLBContainer(bytes)
const key='EXT_meshopt_compression',parts=[]
let offset=0,decoded=0
for(const [id,v] of doc.bufferViews.entries()){
  const input=new Uint8Array(bytes,bin+(v.byteOffset??0),v.byteLength)
  const a=doc.accessors.find(a=>a.bufferView===id)
  const stride=v.byteStride??v.byteLength/a?.count
  let data=input
  if(a&&Number.isInteger(stride)&&stride>0&&stride<=256&&stride%4===0&&stride*a.count===input.length){
    const encoded=MeshoptEncoder.encodeGltfBuffer(input,a.count,stride,'ATTRIBUTES')
    if(encoded.length<input.length){
      data=encoded
      v.extensions={[key]:{buffer:0,byteOffset:offset,byteLength:data.length,byteStride:stride,count:a.count,mode:'ATTRIBUTES'}}
      v.buffer=1
      v.byteOffset=decoded
      decoded+=v.byteLength
    }
  }
  if(v.buffer===0)v.byteOffset=offset
  parts.push(Buffer.from(data),Buffer.alloc((4-data.length%4)%4))
  offset+=Math.ceil(data.length/4)*4
}
doc.buffers=[{byteLength:offset},{byteLength:decoded,extensions:{[key]:{fallback:true}}}]
doc.extensionsRequired=[key]
doc.extensionsUsed=[...doc.extensionsUsed??[],key]
const packed=encodeGLB(doc,Buffer.concat(parts))
if(packed.byteLength>=bytes.byteLength)throw Error('No compression')
writeFileSync('.artifacts/review19/encoded.glb',new Uint8Array(packed))
console.log({source:bytes.byteLength,packed:packed.byteLength})
