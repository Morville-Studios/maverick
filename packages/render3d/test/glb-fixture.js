export function encodeGLB(doc,bin){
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

// A rigid triangle or a two-bone creature with the same point at its local pivot.
export function testGLB(length=0, width, material){
  const rig=length>0
  const bin=new Uint8Array(rig?(width?136:104):36)
  new Float32Array(bin.buffer,0,9).set([0,0,0, 1,0,0, 0,1,0])
  const doc={
    asset:{version:'2.0'},scenes:[{nodes:[0]}],nodes:[{name:'mesh',mesh:0}],
    meshes:[{name:'shell',primitives:[{attributes:{POSITION:0}}]}],
    buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteLength:36}],
    accessors:[{componentType:5126,type:'VEC3',count:3,bufferView:0,min:[0,0,0],max:[1,1,0]}]
  }
  if(material){
    doc.materials=[material]
    doc.meshes[0].primitives[0].material=0
  }
  if(rig){
    doc.scenes[0].nodes.push(1)
    doc.nodes[0].skin=0
    doc.nodes.push({name:'pod',children:[2]},{name:'fin',translation:[0,length,0]})
    doc.skins=[{joints:[2,1],skeleton:1}]
    Object.assign(doc.meshes[0].primitives[0].attributes,{JOINTS_0:1,WEIGHTS_0:2})
    doc.bufferViews.push({buffer:0,byteOffset:36,byteLength:12},{buffer:0,byteOffset:48,byteLength:48})
    doc.accessors.push({componentType:5121,type:'VEC4',count:3,bufferView:1},
      {componentType:5126,type:'VEC4',count:3,bufferView:2})
    new Float32Array(bin.buffer,48,12).set([1,0,0,0,1,0,0,0,1,0,0,0])
  }
  if(width&&rig){
    new Float32Array(bin.buffer,0,9)[3]=width
    doc.accessors[0].max[0]=width
    doc.bufferViews.push({buffer:0,byteOffset:104,byteLength:8},{buffer:0,byteOffset:112,byteLength:24})
    doc.accessors.push({componentType:5126,type:'SCALAR',count:2,bufferView:3,min:[0],max:[1]},
      {componentType:5126,type:'VEC3',count:2,bufferView:4})
    new Float32Array(bin.buffer,104,8).set([0,1, 0,length,0, 0,length+1,0])
    doc.animations=[{name:'walk',samplers:[{input:3,output:4}],
      channels:[{sampler:0,target:{node:2,path:'translation'}}]}]
  }
  return encodeGLB(doc,bin)
}

export function texturedGLB(){
  const src=testGLB()
  const size=new DataView(src).getUint32(12,true)
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(src,20,size)))
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
  const bin=new Uint8Array(36+Math.ceil(png.length/4)*4)
  bin.set(new Uint8Array(src,28+size))
  bin.set(png,36)
  doc.buffers[0].byteLength=bin.length
  doc.bufferViews.push({buffer:0,byteOffset:36,byteLength:png.length})
  doc.images=[{mimeType:'image/png',bufferView:1}]
  doc.textures=[{source:0}]
  doc.materials=[{pbrMetallicRoughness:{baseColorTexture:{index:0}}}]
  doc.meshes[0].primitives[0].material=0
  return encodeGLB(doc,bin)
}
