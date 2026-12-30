import {Camera,Mesh,PlaneGeometry,ShaderMaterial,Vector2,WebGLRenderTarget} from 'three'
import {surfaces,worlds} from './passes.js'
import {readTarget} from './target-read.js'
import type {Viewport3D} from './index.js'

const vertexShader='varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}'
function screen(fragmentShader:string,uniforms:Record<string,{value:unknown}>){
  const mesh=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms,vertexShader,fragmentShader:'varying vec2 coord;\n'+fragmentShader}))
  mesh.frustumCulled=false
  return mesh
}
const ambient=`
uniform sampler2D colorMap,depthMap;
uniform vec2 pixel;
uniform float bias,range,strength;
void main(){
  vec4 color=texture2D(colorMap,coord);
  float depth=texture2D(depthMap,coord).r;
  float blocked=0.;
  for(int i=0;i<8;i++){
    float a=float(i)*.7853981634;
    float diff=depth-texture2D(depthMap,coord+pixel*vec2(cos(a),sin(a))).r;
    blocked+=diff>bias&&diff<range?1.:0.;
  }
  gl_FragColor=vec4(color.rgb*(1.-strength*blocked*.125),color.a);
}`
const reconstruct=`
uniform sampler2D colorMap,previous,motion;
uniform vec2 shift;
uniform bool vectors;
uniform float persistence;
void main(){
  vec4 color=texture2D(colorMap,coord);
  vec2 old=coord+(vectors?texture2D(motion,coord).rg:shift);
  vec3 prior=texture2D(previous,old).rgb;
  ivec2 size=textureSize(colorMap,0);
  ivec2 p=ivec2(floor(coord*vec2(size)-.5));
  vec3 a=texelFetch(colorMap,clamp(p,ivec2(0),size-1),0).rgb;
  vec3 b=texelFetch(colorMap,clamp(p+ivec2(1,0),ivec2(0),size-1),0).rgb;
  vec3 c=texelFetch(colorMap,clamp(p+ivec2(0,1),ivec2(0),size-1),0).rgb;
  vec3 d=texelFetch(colorMap,clamp(p+ivec2(1),ivec2(0),size-1),0).rgb;
  vec3 delta=abs(prior-color.rgb);
  prior=clamp(prior,min(color.rgb,min(min(a,b),min(c,d))),max(color.rgb,max(max(a,b),max(c,d))));
  bool valid=all(greaterThanEqual(old,vec2(0.)))&&all(lessThanEqual(old,vec2(1.)))&&max(max(delta.r,delta.g),delta.b)<.25;
  gl_FragColor=vec4(valid?mix(color.rgb,prior,persistence):color.rgb,color.a);
}`
const compose=`
uniform sampler2D outerMap,midMap,centerMap;
uniform vec2 middle,center;
void main(){
  vec2 a=abs(coord-.5)*2.;
  if(all(lessThan(a,center)))gl_FragColor=texture2D(centerMap,(coord-.5)/center+.5);
  else if(all(lessThan(a,middle)))gl_FragColor=texture2D(midMap,(coord-.5)/middle+.5);
  else gl_FragColor=texture2D(outerMap,coord);
}`

export interface ScreenTexture3D {readonly uuid:string;readonly isTexture:boolean}
export interface ScreenTarget3D {readonly width:number;readonly height:number;readonly texture:ScreenTexture3D}

export interface DetailRegion3D {
  /** Centered crop in source UVs, bottom left origin. */
  x:number;y:number;width:number;height:number
  target:ScreenTarget3D
}

/** Optional passes in a live Three viewport. Inputs are linear and borrowed. Returned targets
 * last until the next operation using their slot. Release this object when resizing. */
export class ScreenQuality3D{
  private renderer
  private world
  private camera=new Camera()
  private targets=new Map<string,WebGLRenderTarget>()
  private ao=screen(ambient,{})
  private temporal=screen(reconstruct,{})
  private combine=screen(compose,{})
  private history?:WebGLRenderTarget
  private closed=false
  constructor(private view:Viewport3D,readonly width:number,readonly height:number){
    const renderer=surfaces.get(view),world=worlds.get(view)
    if(!renderer||!world||![width,height].every(n=>Number.isSafeInteger(n)&&n>0&&n<=renderer.capabilities.maxTextureSize))
      throw Error('Invalid screen size or viewport')
    this.renderer=renderer
    this.world=world
    world.leases.add(this)
    renderer.domElement.addEventListener('webglcontextlost',this.reset)
  }
  reset=()=>{this.history=undefined}
  private target(id:string,width=this.width,height=this.height){
    if(this.closed||this.view.status!=='ready')throw Error('Inactive screen pass')
    let out=this.targets.get(id)
    if(!out||out.width!==width||out.height!==height){
      out?.dispose()
      out=new WebGLRenderTarget(width,height,{depthBuffer:false})
      this.targets.set(id,out)
    }
    return out
  }
  private run(mesh:typeof this.ao,out:WebGLRenderTarget,inputs:Record<string,unknown>){
    const r=this.renderer,prev=r.getRenderTarget()
    if(Object.values(inputs).includes(out.texture))throw Error('Screen feedback loop')
    for(const [key,value] of Object.entries(inputs)){
      const param=mesh.material.uniforms[key]??={value:null}
      param.value=value
    }
    mesh.material.uniformsNeedUpdate=true
    try{
      r.setRenderTarget(out)
      r.render(mesh,this.camera)
      return out
    }finally{r.setRenderTarget(prev);for(const param of Object.values(mesh.material.uniforms))param.value=null}
  }
  /** Linear depth increases away from the viewer. Radius is measured in output pixels. */
  occlude(colorMap:ScreenTexture3D,depthMap:ScreenTexture3D,radius:number,strength=.5,bias=.001,range=1):ScreenTarget3D{
    if(![radius,strength,bias,range].every(Number.isFinite)||radius<0||strength<0||strength>1||bias<0||range<=bias)
      throw RangeError('Invalid occlusion parameters')
    return this.run(this.ao,this.target('ao'),{colorMap,depthMap,strength,bias,range,
      pixel:new Vector2(radius/this.width,radius/this.height)})
  }
  /** Motion RG gives previous UV minus current UV. Supply a constant UV offset for a pan. */
  reconstruct(colorMap:ScreenTexture3D,options:{motion?:ScreenTexture3D;offset?:readonly [number,number];cut?:boolean;weight?:number}={}):ScreenTarget3D{
    const {offset=[0,0],motion,weight=.85,cut}=options
    if(![...offset,weight].every(Number.isFinite)||weight<0||weight>=1)throw RangeError('Invalid reconstruction')
    if(cut)this.reset()
    const a=this.target('a'),out=this.history===a?this.target('b'):a
    return this.history=this.run(this.temporal,out,{colorMap,previous:this.history?.texture??colorMap,
      motion:motion??colorMap,vectors:!!motion,shift:new Vector2(...offset),persistence:this.history?weight:0})
  }
  /** Shade a coarse background, intermediate crop and native-resolution focus. */
  regions(shade:(region:DetailRegion3D)=>void,enabled=true):ScreenTarget3D{
    const r=this.renderer,prev=r.getRenderTarget()
    const layer=(id:string,fraction:number,scale:number)=>{
      const w=Math.max(1,Math.round(this.width*fraction)),h=Math.max(1,Math.round(this.height*fraction))
      const width=w/this.width,height=h/this.height
      const target=this.target(id,Math.ceil(w*scale),Math.ceil(h*scale))
      r.setRenderTarget(target)
      shade({target,x:(1-width)/2,y:(1-height)/2,width,height})
      return {target,extent:new Vector2(width,height)}
    }
    try{
      if(!enabled)return layer('uniform',1,1).target
      const outer=layer('outer',1,.25),mid=layer('mid',.6,.5),center=layer('center',.3,1)
      return this.run(this.combine,this.target('composite'),{outerMap:outer.target.texture,
        midMap:mid.target.texture,centerMap:center.target.texture,middle:mid.extent,center:center.extent})
    }finally{r.setRenderTarget(prev)}
  }
  read(target:ScreenTarget3D){
    if(!Array.from(this.targets.values()).includes(target as WebGLRenderTarget))throw Error('Unknown screen target')
    const pixels=new Uint8Array(4*target.width*target.height)
    readTarget(this.renderer,target as WebGLRenderTarget,pixels)
    return pixels
  }
  dispose(){
    if(this.closed)return
    this.closed=true
    this.world.leases.delete(this)
    this.renderer.domElement.removeEventListener('webglcontextlost',this.reset)
    for(const target of this.targets.values())target.dispose()
    this.targets.clear()
    this.reset()
    for(const mesh of [this.ao,this.temporal,this.combine]){mesh.geometry.dispose();mesh.material.dispose()}
  }
}
