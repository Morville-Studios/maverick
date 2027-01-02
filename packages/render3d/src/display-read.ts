/** Read and flip once for both the camera bank and standalone WebGL2 sessions.
 * Leave encoded channels untouched for raw cinematic passes and IDs. */
export function readDisplayBytes(gl:WebGLRenderingContext|WebGL2RenderingContext,rgba:Uint8Array|Uint8ClampedArray){
  if(gl.isContextLost())throw Error('WebGL context lost during capture')
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  if(rgba.length!==w*h*4)throw RangeError('Invalid capture target')
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(rgba.buffer,rgba.byteOffset,rgba.byteLength))
  if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('WebGL capture failed')
  flipRows(rgba,w,h)
}

export function flipRows(rgba:Uint8Array|Uint8ClampedArray,w:number,h:number){
  const row=w*4,tmp=new Uint8Array(row)
  for(let y=0;y<Math.floor(h/2);y++){
    const a=y*row,b=(h-1-y)*row
    tmp.set(rgba.subarray(a,a+row));rgba.copyWithin(a,b,b+row);rgba.set(tmp,b)
  }
}

export function straightAlpha(data:Uint8ClampedArray){
  for(let i=0;i<data.length;i+=4){
    const alpha=data[i+3]
    if(alpha===255)continue
    const scale=alpha?255/alpha:0
    data[i]*=scale;data[i+1]*=scale;data[i+2]*=scale
  }
}

export function readGLDisplay(gl:WebGLRenderingContext|WebGL2RenderingContext){
  const image=new ImageData(gl.drawingBufferWidth,gl.drawingBufferHeight)
  readDisplayBytes(gl,image.data)
  if(gl.getContextAttributes()?.premultipliedAlpha)straightAlpha(image.data)
  return image
}

/** WebGPU staging rows are aligned to 256 bytes. Its canvas is already top-left. */
export function unpackDisplay(source:Uint8Array,destination:Uint8ClampedArray,row:number,stride:number,bgra:boolean){
  for(let src=0,dst=0;dst<destination.length;src+=stride,dst+=row){
    destination.set(source.subarray(src,src+row),dst)
    if(bgra)for(let i=dst;i<dst+row;i+=4){
      const b=destination[i]
      destination[i]=destination[i+2]
      destination[i+2]=b
    }
  }
  straightAlpha(destination)
}

export async function readGPUDisplay(device:GPUDevice,context:GPUCanvasContext){
  const texture=context.getCurrentTexture()
  const {format,width,height}=texture
  if(format!=='bgra8unorm'&&format!=='rgba8unorm')throw Error('Capture requires an 8-bit display')
  const row=width*4,bytesPerRow=Math.ceil(row/256)*256,size=bytesPerRow*height
  if(size>device.limits.maxBufferSize)throw RangeError('Capture exceeds GPU buffer size')
  const buffer=device.createBuffer({size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
  try{
    // Submit the copy before the presentation texture expires at the next yield.
    const encoder=device.createCommandEncoder()
    encoder.copyTextureToBuffer({texture},{buffer,bytesPerRow},{width,height})
    device.queue.submit([encoder.finish()])
    await buffer.mapAsync(GPUMapMode.READ)
    const image=new ImageData(width,height)
    unpackDisplay(new Uint8Array(buffer.getMappedRange()),image.data,row,bytesPerRow,format==='bgra8unorm')
    return image
  }finally{
    if(buffer.mapState==='mapped')buffer.unmap()
    buffer.destroy()
  }
}
