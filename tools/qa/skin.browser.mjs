// Exercise the installed studio shader. Symmetric normals place the highlight
// on the centre seam so swapping only green must swap the brighter side.
export async function checkSkin(view) {
  const palette=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
  const part={
    surface:'skin',color:[.04,.02,.01],
    positions:new Float32Array([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0]),
    normals:new Float32Array([-.6,0,.8, .6,0,.8, .6,0,.8, -.6,0,.8]),
    indices:new Uint16Array([0,1,2,0,2,3]),uvs:new Float32Array([0,1,1,1,1,0,0,0]),
    joints:new Uint16Array(16),weights:Float32Array.from({length:16},(_,i)=>i%4?0:1)
  }
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.68}
  const frame={camera,sun:{position:[0,0,5],intensity:3},ambient:.1,nodes:[]}
  const read=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  function sample(roughness,metalRough) {
    view.render({...frame,live:{palette,parts:[{...part,roughness,metalRough}]}})
    read.drawImage(view.canvas,0,0,128,128)
    const pixels=read.getImageData(0,64,128,1).data
    return [pixels[61*4],pixels[66*4]]
  }
  const map=document.createElement('canvas')
  map.width=map.height=32
  const ctx=map.getContext('2d')
  for(const g of [64,230]){
    ctx.fillStyle='rgb(255,'+g+',0)'
    ctx.fillRect(0,0,16,32)
    ctx.fillStyle='rgb(255,'+(294-g)+',0)'
    ctx.fillRect(16,0,16,32)
    const bitmap=await createImageBitmap(map)
    const [left,right]=sample(.5,bitmap)
    bitmap.close()
    if((g===64?left-right:right-left)<5)throw Error('Missing skin highlight contrast '+[g,left,right])
  }
  const a=sample(.2),b=sample(.9)
  if(!a[0]||a.some((v,i)=>v!==b[i]))throw Error('Unmapped studio skin fallback changed')
}
