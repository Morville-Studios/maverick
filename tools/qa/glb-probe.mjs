// Shared by the offline meshopt and in-browser WebP studies. Test fixtures
// have one binary chunk. Buffer view offsets must already include padding.
export function encodeFixture(meta,chunks,size){
  const bytes=new TextEncoder().encode(JSON.stringify(meta))
  const length=bytes.length+((-bytes.length)&3)
  const data=new Uint8Array(28+length+size)
  new Uint32Array(data.buffer,0,5).set([0x46546c67,2,data.length,length,0x4e4f534a])
  data.fill(32,20,20+length)
  data.set(bytes,20)
  new Uint32Array(data.buffer,20+length,2).set([size,0x004e4942])
  let at=28+length
  for(const chunk of chunks){data.set(chunk,at);at+=chunk.length}
  if(at!==data.length)throw Error('Unexpected fixture length')
  return data
}

export function colorVariant(meta,bin,encoded){
  const colors=new Set(),lossless=new Set()
  for(const material of meta.materials){
    const pbr=material.pbrMetallicRoughness
    if(pbr?.baseColorTexture)colors.add(pbr.baseColorTexture.index)
    for(const map of [material.normalTexture,material.occlusionTexture,material.emissiveTexture,pbr?.metallicRoughnessTexture]){
      if(map)lossless.add(meta.textures[map.index].source)
    }
  }
  const replaced=new Map(),name='EXT_texture_webp'
  for(const index of colors){
    const texture=meta.textures[index],source=texture.source
    if(lossless.has(source))continue
    const image=meta.images[source]
    replaced.set(image.bufferView,encoded.get(image.bufferView))
    image.mimeType='image/webp'
    texture.extensions={[name]:{source}}
    delete texture.source
  }
  if(!replaced.size)throw Error('No isolated color maps')
  meta.extensionsUsed=meta.extensionsRequired=[name]
  const chunks=[]
  let size=0
  for(const [i,v] of meta.bufferViews.entries()){
    const start=v.byteOffset??0
    const bytes=replaced.get(i)??bin.subarray(start,start+v.byteLength)
    const pad=new Uint8Array((-bytes.length)&3)
    chunks.push(bytes,pad)
    v.byteOffset=size
    v.byteLength=bytes.length
    size+=bytes.length+pad.length
  }
  meta.buffers[0].byteLength=size
  return {count:replaced.size,data:encodeFixture(meta,chunks,size).buffer}
}
