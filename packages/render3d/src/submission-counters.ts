import type {WebGLRenderer} from 'three'

import type {SubmissionCounters} from './diagnostics.js'

// Never patch prototypes or retain source images. Some hosts disallow own
// overrides. Report the whole group unavailable instead of returning zeros.
export function countSubmission(renderer:WebGLRenderer){
  const gl=renderer.getContext()
  const counters:SubmissionCounters={uploads:0,fullSizeUploads:0,uploadedBytesRGBA8:0,unknownDimensions:0,
    textureCreates:0,textureDeletes:0,framebufferCreates:0,framebufferDeletes:0,
    materialSwitches:0,programBinds:0,shaderCompiles:0,programLinks:0}
  const restore:(()=>void)[]=[]
  function detach(){while(restore.length)restore.pop()!()}
  function observe(object:object,key:string,count:(args:any[])=>void){
    const method=Reflect.get(object,key)
    if(typeof method!=='function')throw Error('Unavailable counter')
    const previous=Object.getOwnPropertyDescriptor(object,key)
    function observed(this:unknown,...args:any[]){
      const result=Reflect.apply(method,this,args)
      count(args)
      return result
    }
    Object.defineProperty(object,key,{configurable:true,writable:true,value:observed})
    restore.push(()=>{
      if(Reflect.get(object,key)!==observed)return
      if(previous)Object.defineProperty(object,key,previous)
      else Reflect.deleteProperty(object,key)
    })
  }
  function upload(args:any[],sub:boolean){
    const explicit=args.length>=9
    const source=args[explicit?8:sub?6:5]
    if(source==null)return // texImage2D(null) allocates without a transfer
    counters.uploads++
    const width=explicit?args[sub?4:3]:source.videoWidth??source.displayWidth??source.naturalWidth??source.width
    const height=explicit?args[sub?5:4]:source.videoHeight??source.displayHeight??source.naturalHeight??source.height
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0){counters.unknownDimensions++;return}
    counters.uploadedBytesRGBA8+=width*height*4
    if(width===gl.drawingBufferWidth&&height===gl.drawingBufferHeight)counters.fullSizeUploads++
  }
  let material:unknown
  try{
    observe(gl,'texImage2D',a=>upload(a,false))
    observe(gl,'texSubImage2D',a=>upload(a,true))
    observe(gl,'createTexture',()=>counters.textureCreates++)
    observe(gl,'deleteTexture',()=>counters.textureDeletes++)
    observe(gl,'createFramebuffer',()=>counters.framebufferCreates++)
    observe(gl,'deleteFramebuffer',()=>counters.framebufferDeletes++)
    observe(gl,'useProgram',()=>counters.programBinds++)
    observe(gl,'compileShader',()=>counters.shaderCompiles++)
    observe(gl,'linkProgram',()=>counters.programLinks++)
    observe(renderer,'renderBufferDirect',args=>{
      if(material!==undefined&&material!==args[3])counters.materialSwitches++
      material=args[3]
    })
    return {counters,detach}
  }catch{
    detach()
    return null
  }
}
