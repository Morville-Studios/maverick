import {shaderTexture} from './shader-image.js'
import {atlasItems,strictScreens} from './glyph-atlas.js'
import {drawActors} from './actor-batches.js'
import {writeBrush,brushVertex,brushFragment,brushSample,brushCoverage,brushColor} from './brush-shader.js'
import {drawGraphs} from './shader-binding.js'
import { ScreenEffectsPass } from './effects.js'
import { ScreenMaskStack, maskDeclarations, maskCoverage, quadCoverage } from './screen-masks.js'
import { drawLabel } from './screen-text.js'
import { imageWidth, imageHeight, validateScreen } from './scene.js'
import {
  AdditiveBlending, NormalBlending, CustomBlending, DstColorFactor, OneMinusSrcAlphaFactor, OneFactor, DoubleSide,
  BufferAttribute, BufferGeometry, Color, DataTexture, DynamicDrawUsage, Mesh, MeshBasicMaterial,
  LinearFilter, LinearMipmapLinearFilter, NearestFilter, OrthographicCamera, Raycaster, Scene, NoColorSpace, SRGBColorSpace, Texture,
  Vector2, WebGLRenderTarget, type Camera, type MeshStandardMaterial, type WebGLRenderer
} from 'three'
import type { Frame3D, ScreenItem, ScreenPass } from './scene.js'

// Return a fresh snapshot even when multiple panels reuse an evaluated scene.
export function frameStats(renderer: WebGLRenderer, status: import('./index.js').Status, drawn: boolean) {
  const { render, memory } = renderer.info
  return { status, draws: drawn ? ('drawCalls' in render ? Number(render.drawCalls) : render.calls) : 0, triangles: drawn ? render.triangles : 0,
    textures: memory.textures, geometries: memory.geometries }
}

// One bank per viewport. Only the world pass is redirected, never HUD or offscreen draws.
type WorldRenderer = WebGLRenderer & {
  releaseBank?:(dispose:boolean)=>void
  present?:(scene:Scene,camera:Camera,draw:(lens?:Camera,content?:Scene)=>void)=>void
}
// Optional world effects share the viewport lifecycle without owning a frame loop.
export const worlds = new WeakMap<object,{
  scene:Scene
  passes:ScreenPasses
  leases:Set<{dispose():void}>
  /** Lifecycle only. Observers do not add scene content or invalidate static lighting. */
  observers?:Set<{dispose():void}>
  reflection:import('./reflections.js').SceneReflection
  jointMatrix(actor:string,joint:string):import('three').Matrix4
}>()
export const surfaces = new WeakMap<object, WorldRenderer>()
// Optional depth probes use the same camera before any overlay clears depth.
export const afterWorld = new WeakMap<WebGLRenderer,(camera:Camera)=>void>()
function drawWorld(renderer:WorldRenderer, scene:Scene, camera:Camera,compact=false) {
  const draw=(lens=camera,content=scene)=>drawGraphs(content,()=>drawActors(content,lens,renderer,()=>renderer.render(content,lens),compact&&!renderer.present))
  if (renderer.present) renderer.present(scene,camera,draw)
  else {
    draw()
    afterWorld.get(renderer)?.(camera)
  }
}

type ImageSource = NonNullable<ScreenItem['image']>
type Screen = NonNullable<Frame3D['screens']>[number]

// Stream one quad per sprite in authored order. Only adjacent items sharing
// a texture can be combined without changing transparent composition.
class Batch {
  readonly mesh = new Mesh(new BufferGeometry(), new MeshBasicMaterial({
    transparent: true, vertexColors: true, depthTest: false, depthWrite: false,
    toneMapped: false, side: DoubleSide, forceSinglePass: true
  }))
  #capacity = 0
  #count = 0
  readonly #tint = new Color()
  #masks?:ScreenMaskStack
  #detail=false

  constructor(layer:boolean) {
    this.mesh.frustumCulled = false
    if(layer)Object.assign(this.mesh.material,{defines:{SCREEN_LAYER:1}})
    this.mesh.material.onBeforeCompile = shader => {
      const detail=!!shader.defines?.SCREEN_BRUSH
      shader.vertexShader = (detail?brushVertex:'')+
        'attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nmask=coverage; boundsA=clipA; boundsB=clipB; point=position.xy;'+
          (detail?'boxCoords=brushBox;shapeParams=brushShape;displayParams=brushFx;':''))
      // A retained material may revisit an earlier shader variant.
      if(this.#masks)Object.assign(shader.uniforms,this.#masks.uniforms)
      const masked=!!shader.defines?.SCREEN_MASKS
      shader.fragmentShader = quadCoverage+(detail?brushFragment:'')+(masked?maskDeclarations:'')+
        'flat in vec4 boundsA, boundsB; varying vec2 point; varying vec4 mask;\n' +
        shader.fragmentShader.replace('#include <colorspace_fragment>',(layer?
          'gl_FragColor=sRGBTransferOETF(gl_FragColor);\n':'#include <colorspace_fragment>\n')+(detail?brushColor:''))
        .replace('#include <map_fragment>', /* glsl */ `
          ${detail?brushSample:''}
          {
          #ifdef CANVAS_UPLOAD
            vec4 texel = texture2D(map, vMapUv);
            #ifndef GPU_IMAGE
              if (texel.a > 0.) texel.rgb /= texel.a;
            #endif
            diffuseColor *= sRGBTransferEOTF(texel);
          #else
            #include <map_fragment>
          #endif
          }
        `).replace('#include <opaque_fragment>', /* glsl */ `
          ${detail?brushCoverage:''}
          if(mask.z != 0.){
            float r=length(mask.xy);
            float d=abs(mask.z)-r;
            float pixelWidth=max(fwidth(r),.0001);
            float discAlpha=clamp(.5+d/pixelWidth,0.,1.);
            if(mask.w>0.)discAlpha-=clamp(.5+(d-mask.w)/pixelWidth,0.,1.);
            diffuseColor.a*=mask.z>0.?discAlpha:1.-discAlpha;
          }
          if(!insideScreenQuad(point,boundsA,boundsB))discard;
          ${masked?maskCoverage:''}
          #include <opaque_fragment>
        `)
    }
  }

  blend: ScreenItem['blend']
  get detail(){return this.#detail}
  begin(map: Texture | null, order: number, blend: ScreenItem['blend'],
    masks:ScreenItem['masks'],texture:(item:ScreenItem)=>Texture|null,detail:boolean) {
    this.blend = blend
    this.#count = 0
    this.mesh.renderOrder = order
    const material = this.mesh.material as MeshBasicMaterial & { defines?: Record<string, number> }
    if (!!material.map !== !!map) material.needsUpdate = true
    material.defines ??= {}
    if(this.#detail!==detail){
      this.#detail=detail
      if(detail)material.defines.SCREEN_BRUSH=1
      else delete material.defines.SCREEN_BRUSH
      material.needsUpdate=true
    }
    if(masks?.length){
      this.#masks??=new ScreenMaskStack()
      this.#masks.set(masks,texture)
      if(!material.defines.SCREEN_MASKS){
        material.defines.SCREEN_MASKS=1
        material.needsUpdate=true
      }
    }else if(material.defines.SCREEN_MASKS){
      delete material.defines.SCREEN_MASKS
      this.#masks!.uniforms.maskImages.value.fill(null)
      material.needsUpdate=true
    }
    const gpuImage = !!map?.isRenderTargetTexture && map.colorSpace === NoColorSpace && !map.userData.screenLayer
    if (gpuImage !== !!material.defines.GPU_IMAGE) {
      if (gpuImage) material.defines.GPU_IMAGE = 1
      else delete material.defines.GPU_IMAGE
      material.needsUpdate = true
    }
    const upload = map?.colorSpace === NoColorSpace
    if (upload !== !!material.defines.CANVAS_UPLOAD) {
      if (upload) material.defines.CANVAS_UPLOAD = 1
      else delete material.defines.CANVAS_UPLOAD
      material.needsUpdate = true
    }
    material.map = map
    material.blending = blend === 'multiply' ? CustomBlending : blend === 'additive' ? AdditiveBlending : NormalBlending
    material.blendSrc = DstColorFactor
    material.blendDst = OneMinusSrcAlphaFactor
    material.blendSrcAlpha = OneFactor
    if (material.premultipliedAlpha !== (blend === 'multiply')) {
      material.premultipliedAlpha = blend === 'multiply'
      material.needsUpdate = true
    }
  }

  append(item: ScreenItem) {
    const {x,y,width,height,clip,crop,image} = item
    // Include the outside half of the analytic coverage ramp. Otherwise subpixel
    // edges are cut off by the quad before the distance shader can shade them.
    const edge=(item.box||item.circle&&item.circle[2]>0)&&(!image||item.gradient)&&item.blur===undefined
    const t=edge&&item.transform
    const padX=t?1/Math.max(.01,Math.hypot(t[0],t[1])):edge?1:0
    const padY=t?1/Math.max(.01,Math.hypot(t[2],t[3])):edge?1:0
    const left = clip ? Math.max(x-padX,clip[0]) : x-padX
    const top = clip ? Math.max(y-padY,clip[1]) : y-padY
    const right = clip ? Math.min(x+width+padX,clip[0]+clip[2]) : x+width+padX
    const bottom = clip ? Math.min(y+height+padY,clip[1]+clip[3]) : y+height+padY
    if (left >= right || top >= bottom) return
    if (this.#count === this.#capacity) this.#grow()
    if(this.#detail&&!this.mesh.geometry.attributes.brushBox)this.#brushAttributes(this.mesh.geometry)
    const {position,uv,color} = this.mesh.geometry.attributes
    const i = this.#count++ * 4
    position.setXYZ(i,left,top,0)
    position.setXYZ(i+1,left,bottom,0)
    position.setXYZ(i+2,right,bottom,0)
    position.setXYZ(i+3,right,top,0)
    // Per-quad clip coordinates keep adjacent shapes in one ordered batch.
    const {coverage,clipA,clipB}=this.mesh.geometry.attributes
    const p=item.polygon
    for(let k=i;k<i+4;k++){
      if(p){
        clipA.setXYZW(k,p[0],p[1],p[2],p[3])
        clipB.setXYZW(k,p[4],p[5],p[6],p[7])
      }else{
        clipA.setXYZW(k,0,0,0,0)
        clipB.setXYZW(k,0,0,0,0)
      }
      const c=item.circle
      if(c) coverage.setXYZW(k,position.getX(k)-c[0],position.getY(k)-c[1],c[2],c[3])
      else coverage.setXYZW(k,0,0,0,0)
    }
    const iw = image ? imageWidth(image) : 1
    const ih = image ? imageHeight(image) : 1
    const sx = crop?.[0] ?? 0, sy = crop?.[1] ?? 0
    const sw = crop?.[2] ?? iw, sh = crop?.[3] ?? ih
    const u0 = (sx + (left-x)/width * sw) / iw, u1 = (sx + (right-x)/width * sw) / iw
    const v0 = (sy + (top-y)/height * sh) / ih, v1 = (sy + (bottom-y)/height * sh) / ih
    if (image && 'kind' in image && image.kind==='gpu-image') {
      uv.setXY(i,u0,1-v0)
      uv.setXY(i+1,u0,1-v1)
      uv.setXY(i+2,u1,1-v1)
      uv.setXY(i+3,u1,1-v0)
    } else {
    uv.setXY(i,u0,v0)
    uv.setXY(i+1,u0,v1)
    uv.setXY(i+2,u1,v1)
    uv.setXY(i+3,u1,v0)
    }
    if(this.#detail)writeBrush(this.mesh.geometry,i,item)
    if (item.transform) {
      const t = item.transform
      const a=t[0], b=t[1], c=t[2], d=t[3], e=t[4], f=t[5]
      for (let k=i;k<i+4;k++) {
        const px=position.getX(k), py=position.getY(k)
        position.setXY(k,a*px+c*py+e,b*px+d*py+f)
      }
    }
    this.#tint.setHex(item.color ?? 0xffffff)
    for (let k=i;k<i+4;k++) color.setXYZW(k,this.#tint.r,this.#tint.g,this.#tint.b,item.opacity ?? 1)
  }

  #brushAttributes(geometry:BufferGeometry,prior?:BufferGeometry){
    for(const name of ['brushBox','brushShape','brushFx']){
      const data=new Float32Array(this.#capacity*16)
      if(prior?.attributes[name])data.set(prior.attributes[name].array)
      geometry.setAttribute(name,new BufferAttribute(data,4).setUsage(DynamicDrawUsage))
    }
  }
  #grow() {
    this.#capacity = Math.max(2,this.#capacity * 2)
    const geometry = new BufferGeometry()
    const prior = this.mesh.geometry
    if(this.#detail)this.#brushAttributes(geometry,prior)
    for (const [key,size] of [['position',3],['color',4],['coverage',4],['clipA',4],['clipB',4],['uv',2]] as const) {
      const data = new Float32Array(4 * size * this.#capacity)
      if (prior.attributes[key]) data.set(prior.attributes[key].array)
      geometry.setAttribute(key,new BufferAttribute(data,size).setUsage(DynamicDrawUsage))
    }
    const index = new Uint32Array(6*this.#capacity)
    for (let i=0;i<this.#capacity;i++) {
      const a = 4*i
      index.set([a,a+1,a+2,a,a+2,a+3],6*i)
    }
    geometry.setIndex(new BufferAttribute(index,1))
    this.mesh.geometry = geometry
    prior.dispose()
  }

  finish() {
    const geometry = this.mesh.geometry
    this.mesh.visible = this.#count > 0
    geometry.setDrawRange(0,6*this.#count)
    // Clipping can reject the entire batch before its first allocation.
    if(!this.#count)return
    const {position,color,coverage,uv,clipA,clipB} = geometry.attributes
    if(this.#detail){
      const {brushBox,brushShape,brushFx}=geometry.attributes
      brushBox.needsUpdate=brushShape.needsUpdate=brushFx.needsUpdate=true
    }
    clipA.needsUpdate = clipB.needsUpdate = true
    position.needsUpdate = color.needsUpdate = coverage.needsUpdate = uv.needsUpdate = true
  }

  dispose() {
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}

export class ScreenPasses {
  readonly #scene = new Scene()
  readonly #camera = new OrthographicCamera(0,1,0,1,0,2)
  readonly #batches: Batch[] = []
  readonly #linearKeys = new WeakMap<ImageSource,object>()
  readonly #mipKeys = new WeakMap<ImageSource,object>()
  readonly #textures = new Map<string | object,Texture>()
  readonly #used = new Set<string | object>()
  readonly #updated = new Set<string | object>()
  readonly #targets = new Map<string,WebGLRenderTarget>()
  readonly #surfaces = new Map<Mesh,string>()
  readonly #ray = new Raycaster()
  #worldCamera?: Camera
  #cursor = 0
  #split = false
  #effects?: ScreenEffectsPass

  constructor(private readonly renderer: WebGLRenderer) {
    this.#camera.position.z = 1
  }

  readonly #texture=(item: ScreenItem): Texture | null => {
    let image: ScreenItem['image'] | HTMLVideoElement = item.image
    if(image&&strictScreens.has(this.renderer)){
      const limit=this.renderer.capabilities.maxTextureSize
      if(imageWidth(image)>limit||imageHeight(image)>limit)throw RangeError('Image exceeds strict GPU texture limit')
    }
    if (image && 'kind' in image) {
      if(image.kind==='gpu-image')return shaderTexture(image,this.renderer)
      if(!image.width||!image.height)throw Error('Video frame unavailable')
      image=image.source
    }
    if (!item.image && item.text === undefined) return null
    let key: string | object = item.image ?? JSON.stringify([item.text,item.font,item.width,item.height,item.smoothing,item.textStyle])
    const mipmaps=!!item.mipmaps&&!!item.smoothing&&!item.crop
    // Atlas regions never use downsampled neighbors.
    if (item.image && item.smoothing) {
      const keys=mipmaps?this.#mipKeys:this.#linearKeys
      key = keys.get(item.image) ?? {}
      keys.set(item.image,key)
    }
    const first = item.dynamic && !this.#updated.has(key)
    if(first)this.#updated.add(key)
    this.#used.add(key)
    const previous = this.#textures.get(key)
    if (previous) {
      if (first && item.image) {
        const source = item.image
        if (previous.userData.width !== imageWidth(source) || previous.userData.height !== imageHeight(source)) {
          previous.dispose()
        }
        if('kind' in source && source.kind==='video-image')previous.image=source.source
        previous.needsUpdate = true
      }
      if (item.image) {
        previous.userData.width = imageWidth(item.image)
        previous.userData.height = imageHeight(item.image)
      }
      return previous
    }
    if (!image) {
      if(strictScreens.has(this.renderer))throw Error('Strict GPU text requires an atlas')
      // Rasterize the individual label once, never the whole HUD.
      const label = this.renderer.domElement.ownerDocument.createElement('canvas')
      label.width = Math.ceil(item.width)
      label.height = Math.ceil(item.height)
      const context = label.getContext('2d')
      if (!context) throw new Error('Cannot rasterize text')
      context.font = item.font ?? '16px sans-serif'
      drawLabel(context,item.text!,label.width,label.height,item.textStyle)
      image = label
    }
    const texture = new Texture(image)
    texture.userData.width = item.image ? imageWidth(item.image) : item.width
    texture.userData.height = item.image ? imageHeight(item.image) : item.height
    texture.flipY = false
    // A premultiplied RGBA8 canvas can stay on Chromium's GPU copy path.
    // Undo premultiplication and decode sRGB on sample for the material.
    // Filter covered display colors for high-quality minification. Averaging
    // straight alpha mixes unused transparent RGB into thin outlined artwork.
    texture.premultiplyAlpha = !!item.dynamic && !item.smoothing || mipmaps
    texture.colorSpace = texture.premultiplyAlpha ? NoColorSpace : SRGBColorSpace
    texture.generateMipmaps = mipmaps
    texture.magFilter = item.smoothing ? LinearFilter : NearestFilter
    texture.minFilter = mipmaps?LinearMipmapLinearFilter:texture.magFilter
    texture.needsUpdate = true
    this.#textures.set(key,texture)
    return texture
  }

  #plate?: DataTexture

  /** Keep the same display-space alpha and blending as a visible 2D layer. */
  layer(pass:ScreenPass,target:WebGLRenderTarget){
    const renderer=this.renderer
    validateScreen(pass,renderer.capabilities.maxTextureSize)
    const clear=renderer.autoClear,previous=renderer.getRenderTarget()
    const color=renderer.getClearColor(new Color()),alpha=renderer.getClearAlpha()
    try{
      renderer.autoClear=false
      renderer.setRenderTarget(target)
      renderer.setClearColor(0,0)
      renderer.clear()
      this.#draw(pass)
    }finally{
      renderer.setRenderTarget(previous)
      renderer.autoClear=clear
      renderer.setClearColor(color,alpha)
      this.#end()
    }
  }

  // Present the integrated image and graphics together without evaluating the world again.
  compose(width:number,height:number,rgba:Uint8Array|Uint8ClampedArray,screen:ScreenPass|readonly ScreenPass[]) {
    const renderer=this.renderer
    const layers:readonly ScreenPass[]=Array.isArray(screen)?screen:[screen]
    for(const layer of layers)validateScreen(layer,renderer.capabilities.maxTextureSize)
    const gl=renderer.getContext()
    if(width!==gl.drawingBufferWidth||height!==gl.drawingBufferHeight||rgba.length!==width*height*4)
      throw RangeError('Exposure target resized')
    const source=new Uint8Array(rgba.buffer,rgba.byteOffset,rgba.byteLength)
    if(!this.#plate||this.#plate.image.width!==width||this.#plate.image.height!==height){
      this.#plate?.dispose()
      this.#plate=new DataTexture(source,width,height)
      this.#plate.colorSpace=SRGBColorSpace
    }else this.#plate.image.data=source
    this.#plate.needsUpdate=true
    const clear=renderer.autoClear
    const color=renderer.getClearColor(new Color()),alpha=renderer.getClearAlpha()
    try{
      renderer.autoClear=false
      renderer.setClearColor(0,0)
      renderer.clear()
      this.#draw({width,height,items:[{x:0,y:0,width,height}]},this.#plate)
      for(const layer of layers)if(layer.capture!==false)this.#draw(layer)
    }finally{
      renderer.autoClear=clear
      renderer.setClearColor(color,alpha)
      this.#end()
    }
  }

  #draw(pass: ScreenPass, plate?:Texture, flipTarget = false) {
    const start = this.#cursor
    let batch: Batch | undefined
    let masks:ScreenItem['masks']
    const strict=strictScreens.get(this.renderer)
    for (const item of strict?atlasItems(strict,pass.items):pass.items) {
      if (!item.width || !item.height || item.opacity === 0) continue
      const map = plate ?? this.#texture(item)
      const detail=!!(item.box||item.adjust||item.gradient)
      if (!batch || batch.detail!==detail || batch.mesh.material.map !== map || batch.blend !== (item.blend ?? 'normal') || masks!==item.masks) {
        batch = this.#batches[this.#cursor] ??= new Batch(!!this.renderer.getRenderTarget()?.texture.userData.screenLayer)
        masks=item.masks
        batch.begin(map,this.#cursor++,item.blend ?? 'normal',masks,this.#texture,detail)
        this.#scene.add(batch.mesh)
      }
      batch.append(item)
    }
    for (let i=start;i<this.#cursor;i++) this.#batches[i].finish()
    this.#camera.right = pass.width
    this.#camera.top = flipTarget ? pass.height : 0
    this.#camera.bottom = flipTarget ? 0 : pass.height
    this.#camera.updateProjectionMatrix()
    try { this.renderer.render(this.#scene,this.#camera) }
    finally { this.#scene.clear() }
    if (pass.effects) (this.#effects ??= new ScreenEffectsPass()).draw(this.renderer,pass)
  }

  // Only the last presented world can receive pointer input.
  pick(x: number,y: number,scene: Scene) {
    if (!this.#worldCamera || !this.#surfaces.size || !(x>=0 && x<=1 && y>=0 && y<=1)) return null
    this.#ray.setFromCamera(new Vector2(2*x-1,1-2*y),this.#worldCamera)
    const hit = this.#ray.intersectObjects(scene.children,true).find(hit => hit.object instanceof Mesh && hit.object.visible)
    if (!hit?.uv) return null
    const node = this.#surfaces.get(hit.object as Mesh)
    if (!node) return null
    const target = this.#targets.get(node)!
    return {node,x:hit.uv.x*target.width,y:(1-hit.uv.y)*target.height}
  }

  #screen(pass: Screen,mesh: Mesh) {
    let target = this.#targets.get(pass.node)
    if (!target) {
      target = new WebGLRenderTarget(pass.width,pass.height,{depthBuffer:false,magFilter:NearestFilter,minFilter:NearestFilter})
      this.#targets.set(pass.node,target)
    }
    target.setSize(pass.width,pass.height)
    this.#surfaces.set(mesh,pass.node)
    this.renderer.setRenderTarget(target)
    // WebGPU samples the first row of a render target at v=0. The top of
    // the mesh is v=1 on both backends. Reverse only the offscreen draw so
    // labels line up with pickScreen and leave the on-screen HUD upright.
    this.#draw(pass, undefined, 'isWebGPURenderer' in this.renderer)
    this.renderer.setRenderTarget(null)
    const material = mesh.material as MeshStandardMaterial
    if (!material.emissiveMap) material.needsUpdate = true
    material.emissiveMap = target.texture
    material.emissive.setHex(0xffffff)
    material.color.setHex(0)
  }

  render(scene: Scene,camera: Camera,frame: Frame3D,object: (id: string) => Mesh,capture: boolean,
    reflection?:import('./reflections.js').SceneReflection) {
    this.#surfaces.clear()
    this.#worldCamera = camera
    const renderer = this.renderer
    if (!reflection && !frame.overlays?.length && !frame.screens?.length) {
      this.dispose()
      drawWorld(renderer,scene,camera,!capture&&!frame.actors?.some(a=>a.attachedTo))
      return
    }
    this.overlay(frame.overlays,capture,()=>{
      const active = new Set<string>()
      for (const pass of frame.screens ?? []) {
        active.add(pass.node)
        this.#screen(pass,object(pass.node))
      }
      for (const [id,target] of this.#targets) {
        if (!active.has(id)) {
          target.dispose()
          this.#targets.delete(id)
        }
      }
      // Capture after updating world screens. Keep all six faces in the draw counts.
      if(reflection)drawGraphs(scene,()=>reflection.capture(renderer,scene))
      drawWorld(renderer,scene,camera)
    })
  }

  // A snapshot splits one frame into submissions. A subsequent HUD pass must
  // leave the presented meshes, screen targets and picking camera intact.
  overlay(layers:Frame3D['overlays'],capture=false,world?:()=>void) {
    const renderer=this.renderer
    const autoClear = renderer.autoClear
    const autoReset = renderer.info.autoReset
    renderer.info.autoReset = false
    if (autoReset) renderer.info.reset()
    try {
      world?.()
      renderer.autoClear = false
      if (layers?.length) renderer.clearDepth()
      for (const pass of layers ?? []) {
        if (!capture || pass.capture !== false) this.#draw(pass)
      }
    } finally {
      renderer.setRenderTarget(null)
      renderer.autoClear = autoClear
      renderer.info.autoReset = autoReset
      this.#end()
    }
  }

  // Keep earlier batches and their textures until the last overlay has been submitted.
  split(){this.#split=true}
  finishSplit(){
    if(!this.#split)return
    this.#split=false
    this.#end()
  }

  #end() {
    // A rejected sprite can interrupt encoding before #draw reaches render().
    this.#scene.clear()
    this.#updated.clear()
    if(this.#split)return
    while (this.#batches.length > this.#cursor) this.#batches.pop()!.dispose()
    this.#cursor = 0
    for (const [key,texture] of this.#textures) {
      if (!this.#used.has(key)) {
        texture.dispose()
        this.#textures.delete(key)
      }
    }
    this.#used.clear()
  }

  dispose() {
    this.#split = false
    this.#cursor = 0
    this.#used.clear()
    this.#end()
    for (const target of this.#targets.values()) target.dispose()
    this.#targets.clear()
    this.#surfaces.clear()
    this.#plate?.dispose()
    this.#plate=undefined
    this.#effects?.dispose()
    this.#effects = undefined
    this.#worldCamera = undefined
  }
}
