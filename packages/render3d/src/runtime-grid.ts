import {Camera,DataTexture,FloatType,Mesh,NearestFilter,PlaneGeometry,RGBAFormat,ShaderMaterial,
  WebGLRenderTarget,type Texture,type WebGLRenderer} from 'three'
import type {Viewport3D} from './index.js'
import {surfaces} from './passes.js'
import {readTarget} from './target-read.js'

export function gridRenderer(view?:Viewport3D){
  const renderer=view?.status==='ready'?surfaces.get(view):undefined
  if(renderer?.getContext().getExtension('EXT_color_buffer_float'))return renderer
}

export function gridTexture(data:Float32Array,w:number,h:number){
  const texture=new DataTexture(data,w,h,RGBAFormat,FloatType)
  texture.needsUpdate=true
  return texture
}

/** Bounded built-in kernels share a viewport. A call never leaves a target bound. */
export class GridPass {
  #targets:WebGLRenderTarget[]=[]
  #camera=new Camera()
  #quad:Mesh<PlaneGeometry,ShaderMaterial>
  #source:Texture
  #origin:DataTexture
  #index=0
  constructor(private renderer:WebGLRenderer,private width:number,private height:number,
    data:Float32Array,fragment:string,uniforms:Record<string,{value:unknown}>={}){
    this.#origin=gridTexture(data,width,height)
    this.#source=this.#origin
    const material=new ShaderMaterial({
      uniforms:{source:{value:this.#origin},...uniforms},depthTest:false,depthWrite:false,
      vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform highp sampler2D source;\n'+fragment
    })
    this.#quad=new Mesh(new PlaneGeometry(2,2),material)
    this.#quad.frustumCulled=false
    renderer.domElement.addEventListener('webglcontextlost',this.dispose)
  }
  reset(data:Float32Array){
    this.#origin.image.data.set(data)
    this.#origin.needsUpdate=true
    this.#source=this.#origin
    this.#index=0
  }
  step(){
    const r=this.renderer,prior=r.getRenderTarget()
    const target=this.#targets[this.#index]??=new WebGLRenderTarget(this.width,this.height,{
      type:FloatType,minFilter:NearestFilter,magFilter:NearestFilter,depthBuffer:false})
    this.#quad.material.uniforms.source.value=this.#source
    try{
      r.setRenderTarget(target)
      r.render(this.#quad,this.#camera)
      this.#source=target.texture
      this.#index=1-this.#index
    }finally{r.setRenderTarget(prior)}
  }
  read(){
    const data=new Float32Array(this.width*this.height*4)
    readTarget(this.renderer,this.#targets[1-this.#index],data)
    return data
  }
  disposed=false
  dispose=()=>{
    if(this.disposed)return
    this.disposed=true
    this.renderer.domElement.removeEventListener('webglcontextlost',this.dispose)
    for(const target of this.#targets)target.dispose()
    this.#quad.geometry.dispose()
    this.#quad.material.dispose()
    this.#origin.dispose()
  }
}
