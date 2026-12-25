import {surfaces} from './passes.js'
import type {Viewport3D} from './index.js'

export interface DrawInspection3D {
  pass:number
  target:string|null
  object:string
  material:string
  geometry:string
  attributes:string[]
  textures:Record<string,string>
  shader:number
  uniforms:Record<string,number|boolean|number[]>
  indexed:boolean
  depthTest:boolean
  blending:boolean
  viewport:number[]
}
export interface FrameInspection3D {
  version:1
  draws:DrawInspection3D[]
  shaders:string[][]
  targets:Record<string,{width:number;height:number}>
}
const inspecting=new WeakSet<object>()

/** Replay calls the supplied deterministic draw again, stopping immediately after the requested draw.
 * Reset the simulation, target contents and camera before every replay. No GPU handles enter the export. */
export function inspectFrame3D(view:Viewport3D,draw:()=>void,prefix=Infinity):FrameInspection3D{
  const renderer=surfaces.get(view)
  if(!renderer||inspecting.has(renderer)||view.status!=='ready')throw Error('Cannot inspect this viewport')
  if(prefix!==Infinity&&(!Number.isSafeInteger(prefix)||prefix<1))throw Error('Invalid inspection prefix')
  const gl=renderer.getContext() as WebGL2RenderingContext
  const frame:FrameInspection3D={version:1,draws:[],shaders:[],targets:{}}
  const programs=new Map<WebGLProgram,number>()
  const direct=renderer.renderBufferDirect,render=renderer.render,target=renderer.getRenderTarget()
  let pass=0
  inspecting.add(renderer)
  renderer.render=function(scene,camera){
    if(frame.draws.length===prefix)return
    pass++
    render.call(renderer,scene,camera)
  }
  renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
    if(frame.draws.length===prefix)return
    direct.call(renderer,camera,scene,geometry,material,object,group)
    const program=gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram|null
    if(!program)throw Error('Draw has no active GPU program')
    if(!programs.has(program)){
      programs.set(program,frame.shaders.length)
      frame.shaders.push((gl.getAttachedShaders(program)??[]).map(shader=>gl.getShaderSource(shader)??''))
    }
    const output=renderer.getRenderTarget()
    if(output)frame.targets[output.texture.uuid]={width:output.width,height:output.height}
    const uniforms:DrawInspection3D['uniforms']={}
    for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
      const u=gl.getActiveUniform(program,i)
      if(!u)continue
      const location=gl.getUniformLocation(program,u.name)
      if(!location)continue
      const value=gl.getUniform(program,location)
      if(value!==null)uniforms[u.name]=typeof value==='object'?Array.from(value as ArrayLike<number>):value
    }
    const textures:Record<string,string>={}
    for(const [key,value] of Object.entries(material))if(value?.isTexture)textures[key]=value.uuid
    frame.draws.push({pass,target:output?.texture.uuid??null,object:object.uuid,
      geometry:geometry.uuid,material:material.uuid,attributes:Object.keys(geometry.attributes),
      indexed:!!geometry.index,textures,shader:programs.get(program)!,uniforms,
      depthTest:gl.isEnabled(gl.DEPTH_TEST),blending:gl.isEnabled(gl.BLEND),viewport:Array.from(gl.getParameter(gl.VIEWPORT))})
  }
  try{
    draw()
    if(prefix!==Infinity&&frame.draws.length!==prefix)throw Error('Requested draw exceeds frame')
  }
  finally{
    renderer.renderBufferDirect=direct
    renderer.render=render
    renderer.setRenderTarget(target)
    inspecting.delete(renderer)
  }
  return frame
}
