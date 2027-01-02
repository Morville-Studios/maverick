import {
  BufferGeometry, Camera, Color, DoubleSide, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending,
  NearestFilter, NormalBlending, RawShaderMaterial, Scene, type Texture, WebGLRenderTarget, type WebGLRenderer
} from 'three'
import {shaderInputs} from './shader-inputs.js'
import {captureTarget,refreshTarget} from './screen-snapshot.js'
import type {GPUImage,GPUSnapshot,SnapshotOptions,ScreenImage,ShaderImage,ShaderImageDraw,ShaderImageOptions} from './gpu-image-types.js'
import type {ScreenPasses} from './passes.js'

export const directGroups=new WeakMap<ShaderImage,(renderer:WebGLRenderer,entries:readonly ShaderImageDraw[])=>void>()
const textures=new WeakMap<GPUImage,{renderer:WebGLRenderer,texture:Texture}>()
const snapshots=new WeakMap<WebGLRenderer,Set<GPUSnapshot>>()
export function captureSnapshot(renderer:WebGLRenderer,options:SnapshotOptions|GPUSnapshot){
  if('kind' in options){
    if(!snapshots.get(renderer)?.has(options))throw Error('Foreign or disposed snapshot')
    refreshTarget(renderer,shaderTexture(options,renderer))
    return options
  }
  const target=captureTarget(renderer,options)
  let owned=snapshots.get(renderer)
  if(!owned)snapshots.set(renderer,owned=new Set())
  const releases=owned
  const image:GPUSnapshot=Object.freeze({
    kind:'gpu-image',width:target.width,height:target.height,
    get valid(){return releases.has(image)&&!renderer.getContext().isContextLost()},
    dispose(){
      if(!releases.delete(image))return
      textures.delete(image)
      target.dispose()
    }
  })
  textures.set(image,{renderer,texture:target.texture})
  releases.add(image)
  return image
}
export function disposeSnapshots(renderer:WebGLRenderer){
  for(const image of snapshots.get(renderer)??[])image.dispose()
  snapshots.delete(renderer)
}
export function shaderTexture(image:GPUImage, renderer:WebGLRenderer){
  const result=textures.get(image)
  if(result?.renderer!==renderer)throw Error('Foreign or disposed GPU image')
  return result.texture
}

type OwnedImages=Set<ShaderImage|ScreenImage>
const layers=new WeakMap<ScreenImage,{renderer:WebGLRenderer,width:number,height:number}>()
export function layerSize(layer:ScreenImage,renderer?:WebGLRenderer){
  const source=layers.get(layer)
  if(!source||source.renderer!==renderer||renderer.getContext().isContextLost())
    throw Error('Foreign or unavailable screen image')
  return source
}

export function createScreenImage(renderer:WebGLRenderer,width:number,height:number,passes:ScreenPasses,owned:OwnedImages):ScreenImage{
  if(![width,height].every(n=>Number.isSafeInteger(n)&&n>0&&n<=renderer.capabilities.maxTextureSize))
    throw RangeError('Invalid screen image dimensions')
  const target=new WebGLRenderTarget(width,height,{depthBuffer:false})
  target.texture.userData.screenLayer=true
  const image:GPUImage=Object.freeze({kind:'gpu-image',width,height})
  const result:ScreenImage={
    render(pass){
      if(!owned.has(result)||renderer.getContext().isContextLost())throw Error('Screen image unavailable')
      if(pass.items.some(item=>item.image===image||item.masks?.some(m=>m.image===image)))
        throw Error('Screen image cannot sample its own target')
      passes.layer(pass,target)
      if(renderer.getContext().isContextLost())throw Error('Context lost during screen image rendering')
      textures.set(image,{renderer,texture:target.texture})
      return image
    },
    dispose(){
      if(!owned.delete(result))return
      layers.delete(result)
      textures.delete(image)
      target.dispose()
      passes.dispose()
    }
  }
  layers.set(result,{renderer,width,height})
  owned.add(result)
  return result
}

export function createShaderImage(renderer:WebGLRenderer, options:ShaderImageOptions, owned:OwnedImages):ShaderImage{
  const {width,height,count,sampler='sheet',samples=0,mipmaps=false,nearest=false,composite=false}=options
  if(![width,height,count].every(n=>Number.isSafeInteger(n)&&n>0)||count%3||count>0x7fffffff||
      Math.max(width,height)>renderer.capabilities.maxTextureSize||
      !Number.isInteger(samples)||samples<0||samples>renderer.capabilities.maxSamples||typeof mipmaps!=='boolean'||
      typeof nearest!=='boolean'||nearest&&mipmaps||typeof composite!=='boolean')
    throw RangeError('Invalid shader image dimensions, vertex count or sample count')
  const target=new WebGLRenderTarget(width,height,{
    samples,generateMipmaps:mipmaps,minFilter:mipmaps?LinearMipmapLinearFilter:nearest?NearestFilter:LinearFilter,
    magFilter:nearest?NearestFilter:LinearFilter
  })
  target.texture.userData.screenLayer=composite
  const image:GPUImage=Object.freeze({kind:'gpu-image',width,height})
  const geometry=new BufferGeometry()
  geometry.setDrawRange(0,count)
  const strip=(code:string)=>code.replace(/^\s*#version\s+300\s+es\s*/, '')
  const uniforms:Record<string,{value:unknown}>=Object.create(null)
  uniforms[sampler]={value:null}
  const material=new RawShaderMaterial({
    glslVersion:GLSL3,vertexShader:strip(options.vertex),fragmentShader:strip(options.fragment),
    uniforms,side:DoubleSide,forceSinglePass:true,transparent:composite,blending:composite?NormalBlending:NoBlending
  })
  const scene=new Scene(),camera=new Camera()
  const inputs=shaderInputs(renderer,image,sampler,shaderTexture)
  let rows:Record<string,unknown>[]=[]
  let names:string[]|undefined
  function bind(index:number){
    const row=rows[index]
    if(!names){
      names=Object.keys(row)
      for(const name of names)uniforms[name]??={value:null}
    }
    for(let i=0;i<names.length;i++){
      const name=names[i]
      uniforms[name].value=row[name]
    }
    material.uniformsNeedUpdate=true
  }
  function batch(){
    // One Three submission also resolves multisampling and generates mipmaps
    // just once. Stable renderOrder preserves authored translucent ordering.
    while(scene.children.length<rows.length){
      const mesh=new Mesh(geometry,material),index=scene.children.length
      mesh.frustumCulled=false
      mesh.renderOrder=index
      if(index)mesh.onBeforeRender=()=>bind(index)
      scene.add(mesh)
    }
    while(scene.children.length>rows.length)scene.remove(scene.children.at(-1)!)
    bind(0)
  }
  const prior=new Color()
  function ready(){
    if(!owned.has(result)||renderer.getContext().isContextLost())throw Error('Shader image unavailable')
  }
  const result:ShaderImage={
    invalidate(source){ready();inputs.invalidate(source)},
    render(source,values,scale=1){return result.renderGroup([{source,uniforms:values}],scale)},
    renderGroup(entries,scale=1){
      ready()
      if(!(scale>0&&scale<=1))throw RangeError('Invalid shader image scale')
      rows=inputs.prepare(entries)
      batch()
      target.viewport.set(width*(1-scale)/2,height*(1-scale)/2,width*scale,height*scale)
      const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear
      renderer.getClearColor(prior)
      try{
        renderer.autoClear=false
        renderer.setRenderTarget(target)
        renderer.setClearColor(0,0)
        renderer.clear()
        renderer.render(scene,camera)
        if(renderer.getContext().isContextLost())throw Error('Context lost during shader image rendering')
        textures.set(image,{renderer,texture:target.texture})
        return image
      }finally{
        renderer.setRenderTarget(previous)
        renderer.setClearColor(prior,alpha)
        renderer.autoClear=auto
      }
    },
    dispose(){
      if(!owned.delete(result))return
      textures.delete(image)
      directGroups.delete(result)
      inputs.dispose()
      scene.clear()
      rows=[]
      for(const name of Object.keys(uniforms))delete uniforms[name]
      target.dispose()
      material.dispose()
      geometry.dispose()
    }
  }
  if(composite)directGroups.set(result,(surface,entries)=>{
    ready()
    if(renderer!==surface||renderer.getRenderTarget())throw Error('Expected the owning game surface')
    const gl=renderer.getContext()
    if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)throw Error('Resize the shader group to match the game surface')
    rows=inputs.prepare(entries)
    batch()
    const auto=renderer.autoClear
    try{
      renderer.autoClear=false
      renderer.clearDepth()
      renderer.render(scene,camera)
      if(gl.isContextLost())throw Error('Context lost during shader submission')
    }finally{renderer.autoClear=auto}
  })
  owned.add(result)
  return result
}
