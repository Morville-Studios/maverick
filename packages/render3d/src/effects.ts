import {
  Camera, DataTexture, FloatType, FramebufferTexture, Mesh, PlaneGeometry,
  RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, type WebGLRenderer
} from 'three'
import type {ScreenPass} from './scene.js'
import {ScreenShadowFields,shadowCoverage} from './screen-shadows.js'

function rgb(out:Vector3,hex:number) {
  return out.set(hex>>16,(hex>>8)&255,hex&255).divideScalar(255)
}

// Apply lighting in screen space before later HUD passes, keeping the source on the GPU.
export class ScreenEffectsPass {
  #source?:FramebufferTexture
  #lights?:DataTexture
  readonly #shadows=new ScreenShadowFields()
  readonly #scene=new Scene()
  readonly #camera=new Camera()
  readonly #uniforms={
    ...this.#shadows.uniforms,
    frame:{value:null as FramebufferTexture|null}, lights:{value:null as DataTexture|null},
    count:{value:0}, size:{value:new Vector2()}, ambient:{value:new Vector3()},
    tint:{value:new Vector3()}, darkness:{value:0}, glow:{value:0}, vignette:{value:0},
    linearTarget:{value:false}
  }
  readonly #quad=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms:this.#uniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:/* glsl */ `varying vec2 coord;
      void main(){ coord=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:/* glsl */ `
      ${shadowCoverage}
      uniform sampler2D frame, lights;
      uniform vec3 tint,ambient;
      uniform float darkness,vignette,glow;
      uniform vec2 size;
      uniform int count;
      uniform bool linearTarget;
      varying vec2 coord;
      void main(){
        vec4 src=texture2D(frame,coord);
        if(linearTarget) src=sRGBTransferOETF(src);
        vec2 p=vec2(coord.x,1.-coord.y)*size;
        float shade=darkness;
        vec3 emission=vec3(0.);
        for(int i=0;i<count;i++){
          vec4 light=texelFetch(lights,ivec2(0,i),0);
          float d=distance(p,light.xy)/light.z;
          if(d>=1.)continue;
          vec4 tintHeight=texelFetch(lights,ivec2(1,i),0);
          float f=light.w*(1.-d);
          if(shadowed) f*=visibility(p,light.xy,tintHeight.a);
          shade*=1.-f;
          if(shadowed||d<.65) emission+=tintHeight.rgb*.22*(shadowed?f:light.w);
        }
        float coverage=shadowed?min(1.,shade+max(emission.r,max(emission.g,emission.b))):shade;
        vec3 c=clamp(src.rgb*(1.-coverage)+ambient*shade+emission,0.,1.);
        float r=min(size.x,size.y);
        float edge=clamp((length(p-.5*size)-.25*r)/(.72*max(size.x,size.y)-.25*r),0.,1.);
        c=clamp(c*tint*(1.+glow),0.,1.)*(1.-.85*vignette*edge);
        gl_FragColor=vec4(c,src.a);
        if(linearTarget) gl_FragColor=sRGBTransferEOTF(gl_FragColor);
      }`
  }))
  constructor(){
    this.#quad.frustumCulled=false
    this.#scene.add(this.#quad)
  }
  draw(renderer:WebGLRenderer,pass:ScreenPass){
    const fx=pass.effects!, u=this.#uniforms
    const target=renderer.getRenderTarget()
    if (!target && renderer.getContext().getContextAttributes()?.alpha === false)
      throw new Error('Screen effects require an RGBA WebGL2 context')
    const {width,height}=target??renderer.domElement
    if(!this.#source||this.#source.image.width!==width||this.#source.image.height!==height){
      this.#source?.dispose()
      this.#source=new FramebufferTexture(width,height)
    }
    const lights=fx.lights??[]
    if(lights.length>renderer.capabilities.maxTextureSize)throw new RangeError('Too many lights')
    if(!this.#lights||this.#lights.image.height<lights.length){
      this.#lights?.dispose()
      const n=Math.max(1,lights.length)
      this.#lights=new DataTexture(new Float32Array(n*8),2,n,RGBAFormat,FloatType)
      this.#lights.needsUpdate=true
    }
    const data=this.#lights.image.data as unknown as Float32Array
    this.#shadows.set(fx.shadows,pass.width,pass.height,renderer.capabilities.maxTextureSize)
    lights.forEach(({x,y,radius,intensity,color,height},i)=>{
      data.set([x,y,radius,intensity,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,height??radius/4],8*i)
    })
    if(lights.length)this.#lights.needsUpdate=true
    u.linearTarget.value=!!target&&!target.texture.userData.screenLayer
    u.frame.value=this.#source
    u.lights.value=this.#lights
    u.count.value=lights.length
    u.size.value.set(pass.width,pass.height)
    rgb(u.ambient.value,fx.ambient??0x050814)
    rgb(u.tint.value,fx.tint??0xffffff)
    u.darkness.value=fx.darkness??0
    u.glow.value=fx.glow??0
    u.vignette.value=fx.vignette??0
    // Three may reuse the cached slot-zero binding while the light sampler
    // remains active. A framebuffer copy always writes to the active unit.
    renderer.state.activeTexture(renderer.getContext().TEXTURE0)
    renderer.copyFramebufferToTexture(this.#source)
    const clear=renderer.autoClear
    renderer.autoClear=false
    try { renderer.render(this.#scene,this.#camera) }
    finally { renderer.autoClear=clear }
  }
  dispose(){
    this.#shadows.dispose()
    this.#source?.dispose()
    this.#lights?.dispose()
    this.#quad.geometry.dispose()
    this.#quad.material.dispose()
  }
}
