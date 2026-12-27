import {drawActors} from './actor-batches.js'
import {drawGraphs} from './shader-binding.js'
import { ScreenEffectsPass } from './effects.js'
import { ScreenMaskStack, maskDeclarations, maskCoverage } from './screen-masks.js'
import { drawLabel } from './screen-text.js'
import { imageWidth, imageHeight, validateScreen } from './scene.js'
import {
  AdditiveBlending, NormalBlending, CustomBlending, DstColorFactor, OneMinusSrcAlphaFactor, OneFactor, DoubleSide,
  BufferAttribute, BufferGeometry, Color, DataTexture, DynamicDrawUsage, Mesh, MeshBasicMaterial,
  LinearFilter, NearestFilter, OrthographicCamera, Raycaster, Scene, NoColorSpace, SRGBColorSpace, Texture,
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
  leases:Set<{dispose():void}>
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
  private capacity = 0
  private count = 0
  private readonly tint = new Color()
  private masks?:ScreenMaskStack

  constructor() {
    this.mesh.frustumCulled = false
    this.mesh.material.onBeforeCompile = shader => {
      shader.vertexShader = 'attribute vec4 coverage, clipA, clipB; flat out vec4 boundsA, boundsB; varying vec4 mask; varying vec2 point;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nmask=coverage; boundsA=clipA; boundsB=clipB; point=position.xy;')
      // A retained material may revisit an earlier shader variant.
      if(this.masks)Object.assign(shader.uniforms,this.masks.uniforms)
      const masked=!!shader.defines?.SCREEN_MASKS
      shader.fragmentShader = (masked?maskDeclarations:'')+
        'flat in vec4 boundsA, boundsB; varying vec2 point; varying vec4 mask;\n' +
        shader.fragmentShader.replace('#include <map_fragment>', `
          #ifdef CANVAS_UPLOAD
            vec4 texel = texture2D(map, vMapUv);
            if (texel.a > 0.) texel.rgb /= texel.a;
            diffuseColor *= sRGBTransferEOTF(texel);
          #else
            #include <map_fragment>
          #endif
        `).replace('#include <opaque_fragment>', `
          if(mask.z != 0.){
            float r=length(mask.xy);
            float d=abs(mask.z)-r;
            if(mask.w>0.) d=min(d,mask.w-d);
            diffuseColor.a*=clamp(.5+sign(mask.z)*d/max(fwidth(r),.0001),0.,1.);
          }
          vec2 clipQuad[4]=vec2[4](boundsA.xy,boundsA.zw,boundsB.xy,boundsB.zw);
          bool pos=false,neg=false;
          for(int i=0;i<4;i++){
            vec2 a=clipQuad[i], b=clipQuad[(i+1)%4];
            float crossZ=(b.x-a.x)*(point.y-a.y)-(b.y-a.y)*(point.x-a.x);
            pos=pos||crossZ>0.; neg=neg||crossZ<0.;
          }
          if(pos&&neg) discard;
          ${masked?maskCoverage:''}
          #include <opaque_fragment>
        `)
    }
  }

  blend: ScreenItem['blend']
  begin(map: Texture | null, order: number, blend: ScreenItem['blend'],
    masks:ScreenItem['masks'],texture:(item:ScreenItem)=>Texture|null) {
    this.blend = blend
    this.count = 0
    this.mesh.renderOrder = order
    const material = this.mesh.material as MeshBasicMaterial & { defines?: Record<string, number> }
    if (!!material.map !== !!map) material.needsUpdate = true
    material.defines ??= {}
    if(masks?.length){
      this.masks??=new ScreenMaskStack()
      this.masks.set(masks,texture)
      if(!material.defines.SCREEN_MASKS){
        material.defines.SCREEN_MASKS=1
        material.needsUpdate=true
      }
    }else if(material.defines.SCREEN_MASKS){
      delete material.defines.SCREEN_MASKS
      this.masks!.uniforms.maskImages.value.fill(null)
      material.needsUpdate=true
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
    const left = clip ? Math.max(x,clip[0]) : x
    const top = clip ? Math.max(y,clip[1]) : y
    const right = clip ? Math.min(x+width,clip[0]+clip[2]) : x+width
    const bottom = clip ? Math.min(y+height,clip[1]+clip[3]) : y+height
    if (left >= right || top >= bottom) return
    if (this.count === this.capacity) this.grow()
    const {position,uv,color} = this.mesh.geometry.attributes
    const i = this.count++ * 4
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
    if (item.transform) {
      const t = item.transform
      const a=t[0], b=t[1], c=t[2], d=t[3], e=t[4], f=t[5]
      for (let k=i;k<i+4;k++) {
        const px=position.getX(k), py=position.getY(k)
        position.setXY(k,a*px+c*py+e,b*px+d*py+f)
      }
    }
    const iw = image ? imageWidth(image) : 1
    const ih = image ? imageHeight(image) : 1
    const sx = crop?.[0] ?? 0, sy = crop?.[1] ?? 0
    const sw = crop?.[2] ?? iw, sh = crop?.[3] ?? ih
    const u0 = (sx + (left-x)/width * sw) / iw, u1 = (sx + (right-x)/width * sw) / iw
    const v0 = (sy + (top-y)/height * sh) / ih, v1 = (sy + (bottom-y)/height * sh) / ih
    uv.setXY(i,u0,v0)
    uv.setXY(i+1,u0,v1)
    uv.setXY(i+2,u1,v1)
    uv.setXY(i+3,u1,v0)
    this.tint.setHex(item.color ?? 0xffffff)
    for (let k=i;k<i+4;k++) color.setXYZW(k,this.tint.r,this.tint.g,this.tint.b,item.opacity ?? 1)
  }

  private grow() {
    this.capacity = Math.max(2,this.capacity * 2)
    const geometry = new BufferGeometry()
    const prior = this.mesh.geometry
    for (const [key,size] of [['position',3],['color',4],['coverage',4],['clipA',4],['clipB',4],['uv',2]] as const) {
      const data = new Float32Array(4 * size * this.capacity)
      if (prior.attributes[key]) data.set(prior.attributes[key].array)
      geometry.setAttribute(key,new BufferAttribute(data,size).setUsage(DynamicDrawUsage))
    }
    const index = new Uint32Array(6*this.capacity)
    for (let i=0;i<this.capacity;i++) {
      const a = 4*i
      index.set([a,a+1,a+2,a,a+2,a+3],6*i)
    }
    geometry.setIndex(new BufferAttribute(index,1))
    this.mesh.geometry = geometry
    prior.dispose()
  }

  finish() {
    const geometry = this.mesh.geometry
    this.mesh.visible = this.count > 0
    geometry.setDrawRange(0,6*this.count)
    const {position,color,coverage,uv,clipA,clipB} = geometry.attributes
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
  private readonly scene = new Scene()
  private readonly camera = new OrthographicCamera(0,1,0,1,0,2)
  private readonly batches: Batch[] = []
  private readonly linearKeys = new WeakMap<ImageSource,object>()
  private readonly textures = new Map<string | object,Texture>()
  private readonly used = new Set<string | object>()
  private readonly targets = new Map<string,WebGLRenderTarget>()
  private readonly surfaces = new Map<Mesh,string>()
  private readonly ray = new Raycaster()
  private worldCamera?: Camera
  private cursor = 0
  private effects?: ScreenEffectsPass

  constructor(private readonly renderer: WebGLRenderer) {
    this.camera.position.z = 1
  }

  private readonly texture=(item: ScreenItem): Texture | null => {
    if (!item.image && item.text === undefined) return null
    let key: string | object = item.image ?? JSON.stringify([item.text,item.font,item.width,item.height,item.smoothing,item.textStyle])
    // One atlas may be drawn with both sampling modes in the same frame.
    if (item.image && item.smoothing) {
      key = this.linearKeys.get(item.image) ?? {}
      this.linearKeys.set(item.image,key)
    }
    const first = !this.used.has(key)
    this.used.add(key)
    const previous = this.textures.get(key)
    if (previous) {
      if (item.dynamic && item.image && first) {
        const source = item.image
        if (previous.userData.width !== imageWidth(source) || previous.userData.height !== imageHeight(source)) {
          previous.dispose()
        }
        previous.needsUpdate = true
      }
      if (item.image) {
        previous.userData.width = imageWidth(item.image)
        previous.userData.height = imageHeight(item.image)
      }
      return previous
    }
    let image = item.image
    if (!image) {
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
    texture.userData.width = imageWidth(image)
    texture.userData.height = imageHeight(image)
    texture.flipY = false
    // A premultiplied RGBA8 canvas can stay on Chromium's GPU copy path.
    // Undo premultiplication and decode sRGB on sample for the material.
    texture.premultiplyAlpha = !!item.dynamic && !item.smoothing
    texture.colorSpace = texture.premultiplyAlpha ? NoColorSpace : SRGBColorSpace
    texture.generateMipmaps = false
    texture.magFilter = texture.minFilter = item.smoothing ? LinearFilter : NearestFilter
    texture.needsUpdate = true
    this.textures.set(key,texture)
    return texture
  }

  private plate?: DataTexture

  // Present the integrated image and graphics together without evaluating the world again.
  compose(width:number,height:number,rgba:Uint8Array|Uint8ClampedArray,screen:ScreenPass|readonly ScreenPass[]) {
    const renderer=this.renderer
    const layers:readonly ScreenPass[]=Array.isArray(screen)?screen:[screen]
    for(const layer of layers)validateScreen(layer,renderer.capabilities.maxTextureSize)
    const gl=renderer.getContext()
    if(width!==gl.drawingBufferWidth||height!==gl.drawingBufferHeight||rgba.length!==width*height*4)
      throw RangeError('Exposure target resized')
    const source=new Uint8Array(rgba.buffer,rgba.byteOffset,rgba.byteLength)
    if(!this.plate||this.plate.image.width!==width||this.plate.image.height!==height){
      this.plate?.dispose()
      this.plate=new DataTexture(source,width,height)
      this.plate.colorSpace=SRGBColorSpace
    }else this.plate.image.data=source
    this.plate.needsUpdate=true
    const clear=renderer.autoClear
    const color=renderer.getClearColor(new Color()),alpha=renderer.getClearAlpha()
    try{
      renderer.autoClear=false
      renderer.setClearColor(0,0)
      renderer.clear()
      this.draw({width,height,items:[{x:0,y:0,width,height}]},this.plate)
      for(const layer of layers)if(layer.capture!==false)this.draw(layer)
    }finally{
      renderer.autoClear=clear
      renderer.setClearColor(color,alpha)
      this.end()
    }
  }

  private draw(pass: ScreenPass, plate?:Texture, flipTarget = false) {
    const start = this.cursor
    let batch: Batch | undefined
    let masks:ScreenItem['masks']
    for (const item of pass.items) {
      if (!item.width || !item.height || item.opacity === 0) continue
      const map = plate ?? this.texture(item)
      if (!batch || batch.mesh.material.map !== map || batch.blend !== (item.blend ?? 'normal') || masks!==item.masks) {
        batch = this.batches[this.cursor] ??= new Batch()
        masks=item.masks
        batch.begin(map,this.cursor++,item.blend ?? 'normal',masks,this.texture)
        this.scene.add(batch.mesh)
      }
      batch.append(item)
    }
    for (let i=start;i<this.cursor;i++) this.batches[i].finish()
    this.camera.right = pass.width
    this.camera.top = flipTarget ? pass.height : 0
    this.camera.bottom = flipTarget ? 0 : pass.height
    this.camera.updateProjectionMatrix()
    try { this.renderer.render(this.scene,this.camera) }
    finally { this.scene.clear() }
    if (pass.effects) (this.effects ??= new ScreenEffectsPass()).draw(this.renderer,pass)
  }

  // Only the last presented world can receive pointer input.
  pick(x: number,y: number,scene: Scene) {
    if (!this.worldCamera || !this.surfaces.size || !(x>=0 && x<=1 && y>=0 && y<=1)) return null
    this.ray.setFromCamera(new Vector2(2*x-1,1-2*y),this.worldCamera)
    const hit = this.ray.intersectObjects(scene.children,true).find(hit => hit.object instanceof Mesh && hit.object.visible)
    if (!hit?.uv) return null
    const node = this.surfaces.get(hit.object as Mesh)
    if (!node) return null
    const target = this.targets.get(node)!
    return {node,x:hit.uv.x*target.width,y:(1-hit.uv.y)*target.height}
  }

  private screen(pass: Screen,mesh: Mesh) {
    let target = this.targets.get(pass.node)
    if (!target) {
      target = new WebGLRenderTarget(pass.width,pass.height,{depthBuffer:false,magFilter:NearestFilter,minFilter:NearestFilter})
      this.targets.set(pass.node,target)
    }
    target.setSize(pass.width,pass.height)
    this.surfaces.set(mesh,pass.node)
    this.renderer.setRenderTarget(target)
    // WebGPU samples the first row of a render target at v=0. The top of
    // the mesh is v=1 on both backends. Reverse only the offscreen draw so
    // labels line up with pickScreen and leave the on-screen HUD upright.
    this.draw(pass, undefined, 'isWebGPURenderer' in this.renderer)
    this.renderer.setRenderTarget(null)
    const material = mesh.material as MeshStandardMaterial
    if (!material.emissiveMap) material.needsUpdate = true
    material.emissiveMap = target.texture
    material.emissive.setHex(0xffffff)
    material.color.setHex(0)
  }

  render(scene: Scene,camera: Camera,frame: Frame3D,object: (id: string) => Mesh,capture: boolean,
    reflection?:import('./reflections.js').SceneReflection) {
    this.surfaces.clear()
    this.worldCamera = camera
    const renderer = this.renderer
    if (!reflection && !frame.overlays?.length && !frame.screens?.length) {
      this.dispose()
      drawWorld(renderer,scene,camera,!capture&&!frame.actors?.some(a=>a.attachedTo))
      return
    }
    const autoClear = renderer.autoClear
    const autoReset = renderer.info.autoReset
    renderer.info.autoReset = false
    if (autoReset) renderer.info.reset()
    try {
      const active = new Set<string>()
      for (const pass of frame.screens ?? []) {
        active.add(pass.node)
        this.screen(pass,object(pass.node))
      }
      for (const [id,target] of this.targets) {
        if (!active.has(id)) {
          target.dispose()
          this.targets.delete(id)
        }
      }
      // Capture after updating world screens. Keep all six faces in the draw counts.
      if(reflection)drawGraphs(scene,()=>reflection.capture(renderer,scene))
      drawWorld(renderer,scene,camera)
      renderer.autoClear = false
      if (frame.overlays?.length) renderer.clearDepth()
      for (const pass of frame.overlays ?? []) {
        if (!capture || pass.capture !== false) this.draw(pass)
      }
    } finally {
      renderer.setRenderTarget(null)
      renderer.autoClear = autoClear
      renderer.info.autoReset = autoReset
      this.end()
    }
  }

  private end() {
    while (this.batches.length > this.cursor) this.batches.pop()!.dispose()
    this.cursor = 0
    for (const [key,texture] of this.textures) {
      if (!this.used.has(key)) {
        texture.dispose()
        this.textures.delete(key)
      }
    }
    this.used.clear()
  }

  dispose() {
    this.cursor = 0
    this.used.clear()
    this.end()
    for (const target of this.targets.values()) target.dispose()
    this.targets.clear()
    this.surfaces.clear()
    this.plate?.dispose()
    this.plate=undefined
    this.effects?.dispose()
    this.effects = undefined
    this.worldCamera = undefined
  }
}
