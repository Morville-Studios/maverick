import {createDefaultContainer,write,VK_FORMAT_BC3_UNORM_BLOCK,VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK} from 'three/addons/libs/ktx-parse.module.js'

export async function checkMaterials({createViewport,loadKTX2Texture3D}){
  const canvas=document.createElement('canvas'),view=createViewport(canvas)
  view.resize(64,64,1)
  const gl=canvas.getContext('webgl2')
  const node={id:'tile',shape:'box'}
  function pixel(program){
    node.materialProgram=program
    view.render({camera:{kind:'orthographic',height:1.1,position:[0,0,3],target:[0,0,0]},nodes:[node],ambient:2})
    const sample=new Uint8Array(4)
    gl.readPixels(32,32,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample)
    if(gl.getError())throw Error('GL material error')
    return sample
  }
  try{
    const base=pixel(),layer={op:'mix',amount:1,color:0xff0000}
    const r=pixel({layers:[layer]})
    layer.color=0x00ff00
    const g=pixel({layers:[layer]})
    if(!(r[0]>100&&r[1]===0&&g[1]>100&&g[0]===0))throw Error('Uniform update failed '+r+' '+g)
    for(const pattern of ['checker','stripes','pulse'])pixel({layers:[{...layer,pattern,op:'multiply'}]})
    if(String(base)!==String(pixel({enabled:false,layers:[layer]})))throw Error('Fallback changed')
    layer.color=0x0000ff
    const blue=pixel({layers:[layer]})
    if(!(blue[2]>100&&blue[0]===0&&blue[1]===0))throw Error('Stale material after layout change '+blue)
    const bc=gl.getExtension('WEBGL_compressed_texture_s3tc')
    const ktx=createDefaultContainer()
    ktx.pixelWidth=ktx.pixelHeight=4
    ktx.vkFormat=bc?VK_FORMAT_BC3_UNORM_BLOCK:VK_FORMAT_ETC2_R8G8B8A8_UNORM_BLOCK
    const data=new Uint8Array(16)
    data[0]=255
    if(bc)data[9]=248
    ktx.levels=[{levelData:data,uncompressedByteLength:16}]
    const bytes=write(ktx)
    const texture=await loadKTX2Texture3D(view,bytes,{availableBytes:16})
    const color=pixel({layers:[],texture})
    if(texture.bytes!==16||String(color)===String(base)||bc&&!(color[0]>100&&color[1]===0))throw Error('Unexpected texture '+color)
    const shader={textures:{albedo:texture},rgb:['r','g','b'].map(channel=>({texture:'albedo',channel}))}
    const sample=pixel({layers:[],shader})
    if(String(sample)!==String(color))throw Error('Shader sampler differs from base map '+sample+' '+color)
    texture.dispose()
    if(String(pixel({layers:[],shader}))!==String(base))throw Error('Disposed shader sampler did not fall back')
    texture.dispose()
    let rejected=false
    try{pixel({layers:[],texture})}catch{rejected=true}
    if(!rejected)throw Error('Disposed texture reused')
    if(String(base)!==String(pixel()))throw Error('Texture removal changed output')
  }finally{view.dispose()}
}
