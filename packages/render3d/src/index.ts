import {createScreenImage,createShaderImage,disposeSnapshots} from './shader-image.js'
import {strictScreens,type ScreenOptions} from './glyph-atlas.js'
export type {GlyphAtlas,AtlasGlyph,ScreenOptions} from './glyph-atlas.js'
import type {ScreenImage,ShaderImage,ShaderImageOptions} from './gpu-image-types.js'
export type {GPUImage,GPUSnapshot,SnapshotOptions,ScreenImage,ShaderImage,ShaderImageOptions,ShaderImageUniform,
  ShaderImageDraw,ShaderImageSource} from './gpu-image-types.js'
import {characterPasses} from './character-passes.js'
import {prepareCharacterPrograms} from './character-programs.js'
import {uploadTextures} from './preparation-timing.js'
import {bindGraph} from './shader-binding.js'
import {applyMaterial3D,validateMaterial3D} from './material-program.js'
import {startPreparationTrace, type PreparationMeasure3D} from './preparation-timing.js'
export type {PreparationTiming3D, PreparationMeasure3D} from './preparation-timing.js'
import { preparePrograms, initializers, checkAbort } from './shader-ready.js'
import { frameStats, ScreenPasses, surfaces, worlds } from './passes.js'
import { SceneReflection } from './reflections.js'
import {MaterialVariants} from './material-variants.js'
import {lightingSignature} from './static-lighting.js'
import { LivePreview } from './live.js'
import { actorOpaqueSort } from './actor-materials.js'
import { Cast } from './actors.js'
import {
  Vector3, WebGPUCoordinateSystem, AmbientLight, BoxGeometry, Color, DirectionalLight, Group, Mesh, MeshStandardMaterial,
  OrthographicCamera, PCFSoftShadowMap, PerspectiveCamera, Scene, SphereGeometry
} from 'three'
import { validateFrame, type ScreenPass, type Frame3D, type Node3D, type Sample, type AssetInfo, type Vec3 } from './scene.js'
export * from './scene.js'
export {worldToIso,isoToWorld,type IsometricTileSize,createScreenViewport} from './screen.js'
export {screenTextRuns,snapshotScreenImage} from './screen-content.js'
export {layoutScreenText, type ScreenTextStyle} from './screen-text.js'
export {createNative2D,type NativeSurface2D,type Draw2D,type DrawPaint,type Gradient2D} from './native2d.js'
export * from './character.js'
export * from './navigation.js'

export type Status = 'ready' | 'suspended' | 'lost' | 'disposed'
export interface Stats {
  status: Status
  draws: number
  triangles: number
  geometries: number
  textures: number
}
export interface Viewport3D {
  readonly authoredCel?: boolean
  loadGLB(id: string, bytes: ArrayBuffer, signal?: AbortSignal): Promise<AssetInfo>
  unloadGLB(id: string): void
  joints(id: string): Record<string, Vec3>
  readonly status: Status
  /** CSS pixels. For offline frames use the output dimensions and ratio 1. */
  resize(width: number, height: number, pixelRatio?: number): void
  render(frame: Frame3D, options?: {
    capture?: boolean
    clear?: boolean
    /** Update the current scene for pose queries without drawing. Render the final frame normally. */
    evaluateOnly?: boolean
  }): Stats
  render2D(pass: ScreenPass, background?: number): Stats
  /** Normalized pointer relative to the viewport, with (0,0) at top left. */
  pickScreen(x: number, y: number): {node:string, x:number, y:number} | null
  sample(seconds: number, sceneAt: Sample): Stats
  dispose(): void
}
import {openSurface} from './surface.js'
import {studioPreview} from './studio-preview.js'
import {ViewportError} from './viewport-error.js'
export {ViewportError}
type Part = Group | Mesh<BoxGeometry | SphereGeometry, MeshStandardMaterial>
type Entry = { shape: Node3D['shape'], object: Part }

import type {GeometrySample3D, PoseSample3D} from './pose-sample.js'
export type {GeometrySample3D, PoseSample3D} from './pose-sample.js'

/** Read the most recently evaluated actor. Pass an earlier result to reuse its arrays. */
export interface SamplingViewport3D extends Viewport3D {
  /** Composite a logical 2D pass into a reusable transparent WebGL2 texture. */
  createScreenImage(width:number,height:number):ScreenImage
  /** Render a procedural texture on the same WebGL2 context. */
  createShaderImage(options:ShaderImageOptions):ShaderImage
  /** Detached report for actors submitted with inspectMorphs. */
  readMorphs?(id:string):import('./morph-types.js').MorphReport3D[]
  readPose(id:string,mesh?:number,into?:PoseSample3D):PoseSample3D
  readGeometry(id:string,mesh:number,into?:GeometrySample3D):GeometrySample3D
}

export interface MountedViewport3D extends SamplingViewport3D {
  readonly canvas: HTMLCanvasElement
}

const mountedHosts = new WeakSet<HTMLElement>()

export interface ActorRenderOptions3D {
  /** Opt in to early WebGL2 shader preparation and transmission material reuse. */
  prepareCharacterPasses?:boolean
  /** Opt in to a higher precision four-sample Studio display for direct,
   * unshadowed previews with hair fringes on compatible WebGL2 devices. */
  stableStudioPreview?: boolean
  /** Keep up to four untextured procedural layouts for each of up to 64 WebGL2 nodes. */
  cacheMaterialVariants?:boolean
  studio?: boolean
  /** Keep authored vertex colors and opacity in cinematic and XR cel views. */
  authoredCel?: boolean
  /** Share opaque GLB materials between actors. May change ordering at equal depth. */
  shareActorMaterials?: boolean
  /** Reuse unchanged absolute motion and bone palettes across repeated views. */
  cacheActorPoses?: boolean
  /** Batch compatible repeated GLB skins. Original meshes remain available for capture. */
  batchActorSkins?: boolean
}

/** Append one engine-owned surface. The host drives subsequent resize and sampling. */
export function mountViewport(host: HTMLElement, options: ActorRenderOptions3D = {}): MountedViewport3D {
  if (mountedHosts.has(host)) throw new ViewportError('surface-busy')
  const canvas = host.ownerDocument.createElement('canvas')
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  mountedHosts.add(host)
  let view: SamplingViewport3D
  try {
    view = createViewport(canvas, options)
  } catch (error) {
    mountedHosts.delete(host)
    throw error
  }

  const disposeRenderer = view.dispose
  const mounted = Object.assign(view, { canvas })
  mounted.dispose = () => {
    if (view.status === 'disposed') return
    try {
      disposeRenderer()
      // A fresh canvas on every mount would otherwise consume browser context slots
      // until garbage collection, potentially evicting another editor's context.
      canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
    } finally {
      canvas.remove()
      mountedHosts.delete(host)
    }
  }
  try {
    mounted.resize(host.clientWidth, host.clientHeight, host.ownerDocument.defaultView?.devicePixelRatio ?? 1)
    host.appendChild(canvas)
    return mounted
  } catch (error) {
    mounted.dispose()
    throw error
  }
}

/** One host-owned canvas. No clock, resize observer, Game, or UI dependencies. */
export type ViewOptions=ActorRenderOptions3D & ScreenOptions & { retain2D?: boolean }
export function createViewport(canvas: HTMLCanvasElement, options: ViewOptions = {}): SamplingViewport3D {
  return createSceneViewport(canvas,options,openSurface)
}

/** @internal Shared scene ownership for both Three.js backends. */
export function createSceneViewport(canvas:HTMLCanvasElement,{ studio = false, authoredCel = false, retain2D = false, strictGPU, glyphs, shareActorMaterials = false, cacheActorPoses = false, batchActorSkins = false, cacheMaterialVariants = false, prepareCharacterPasses = false, stableStudioPreview=false }:ViewOptions,open:typeof openSurface,
  gpu?:{check:(frame:Frame3D)=>void,compile:(scene:Scene,camera:PerspectiveCamera|OrthographicCamera)=>Promise<void>}):SamplingViewport3D {
  const surface=open(canvas,retain2D,releaseScene)
  const {renderer,status,ensureLive}=surface
  if(strictGPU)strictScreens.set(renderer,{glyphs})
  if (shareActorMaterials) renderer.setOpaqueSort(actorOpaqueSort)
  if(!gpu)renderer.shadowMap.type = PCFSoftShadowMap
  const scene = new Scene()
  // Three r180 stamps shadow casters with the following frame (#35099).
  // When shadows stop, refresh each visible palette once after world matrices
  // resolve. Neither a second draw nor a mutation of renderer.info is needed.
  if(!gpu){
    let shadowed=false
    scene.onBeforeRender=()=>{
      const active=renderer.shadowMap.enabled
      // Individual actors can stop casting even while the sun stays active.
      const skins=cast.shadowExits!
      if(shadowed&&!active){
        scene.traverseVisible(node=>{
          const skin=(node as import('three').SkinnedMesh).skeleton
          if(skin)skins.add(skin)
        })
      }
      if(skins.size){
        if(shadowed)for(const skin of skins)skin.update()
        skins.clear()
      }
      shadowed=active
    }
  }
  const characters=prepareCharacterPasses&&!gpu?characterPasses(renderer,scene):undefined
  const passes = new ScreenPasses(renderer)
  const reflection = new SceneReflection()
  const variants=!gpu&&cacheMaterialVariants?new MaterialVariants():undefined
  let lighting:string|undefined,preparedLight:string|undefined,reuse=false
  const stable=stableStudioPreview&&studio&&!gpu&&!retain2D&&!shareActorMaterials&&!batchActorSkins
    ?studioPreview(renderer):undefined
  const cast = new Cast(scene,studio,shareActorMaterials,cacheActorPoses,batchActorSkins,!gpu,!!characters,!!stable)
  const previews: LivePreview[] = []
  const background = new Color()
  scene.background = retain2D ? null : background
  if (retain2D) renderer.setClearColor(0,0)
  const sun = new DirectionalLight()
  if(gpu){
    sun.shadow.camera.coordinateSystem=WebGPUCoordinateSystem
    sun.shadow.camera.updateProjectionMatrix()
  }
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.015
  if (studio) {
    sun.color.setRGB(1.84/1.88,1,1.94/1.88)
    sun.shadow.intensity = .8
    sun.shadow.normalBias = .006
    sun.shadow.bias = -.00035
  }
  const defaultBias=sun.shadow.bias,defaultNormalBias=sun.shadow.normalBias
  const shadowCenter=new Vector3()
  let focused=false
  const ambient = new AmbientLight()
  scene.add(sun, ambient)
  let box: BoxGeometry | undefined
  let sphere: SphereGeometry | undefined
  const perspective = new PerspectiveCamera()
  const ortho = new OrthographicCamera()
  const objects = new Map<string, Entry>()
  function remove(entry: Entry) {
    entry.object.removeFromParent()
    if (entry.object instanceof Mesh) {
      variants?.release(entry.object)
      bindGraph(scene,entry.object)
      entry.object.material.dispose()
    }
  }
  let revision=0
  const shaderImages=new Set<ShaderImage|ScreenImage>()
  function releaseScene() {
    disposeSnapshots(renderer)
    for(const image of shaderImages)image.dispose()
    stable?.dispose()
    characters?.reset()
    lighting=preparedLight=undefined
    revision++
    surfaces.get(viewport)?.releaseBank?.(surface.disposed)
    sun.shadow.dispose()
    sun.shadow.map=null
    reflection.dispose()
    passes.dispose()
    for (const preview of previews) preview.dispose()
    previews.length = 0
    cast.reset(surface.disposed)
    for (const entry of objects.values()) remove(entry)
    objects.clear()
    box?.dispose()
    sphere?.dispose()
    box = sphere = undefined
  }
  function sync(nodes: Frame3D['nodes'], screens: Frame3D['screens'], allowVariants:boolean) {
    if(!nodes.length&&!objects.size)return
    const ids = new Set(nodes.map(n => n.id))
    for (const [id, entry] of objects) {
      if (!ids.has(id)) {
        remove(entry)
        objects.delete(id)
      }
    }
    for (const n of nodes) {
      const old = objects.get(n.id)
      if (old?.shape === n.shape) continue
      if (old) remove(old)
      const object = n.shape === 'group' ? new Group() :
        new Mesh(n.shape === 'box' ? (box ??= new BoxGeometry()) : (sphere ??= new SphereGeometry(.5,32,24)), new MeshStandardMaterial())
      object.userData.frameNodeId = n.id
      objects.set(n.id, { shape: n.shape, object })
    }
    // Detach changed links first so reversing a hierarchy cannot form a temporary cycle.
    const parentOf = (n: Node3D) => n.parent === undefined ? scene : objects.get(n.parent)!.object
    for (const n of nodes) {
      const o = objects.get(n.id)!.object
      if (o.parent !== parentOf(n)) o.removeFromParent()
    }
    for (const n of nodes) {
      const o = objects.get(n.id)!.object
      if (!o.parent) parentOf(n).add(o)
      // A camera-bank attachment may have owned the full matrix last frame.
      o.matrixAutoUpdate = true
      o.position.set(...(n.position ?? origin))
      o.rotation.set(...(n.rotation ?? origin))
      o.scale.set(...(n.scale ?? unit))
      if (o instanceof Mesh) {
        if(variants){
          if(allowVariants&&!o.material.emissiveMap)variants.select(o,n.materialProgram)
          else variants.release(o)
        }
        if (o.material.emissiveMap && !screens?.some(screen => screen.node === n.id)) {
          o.material.emissiveMap = null
          o.material.emissive.setHex(0)
          o.material.needsUpdate = true
        }
        if(!o.material.emissiveMap)o.material.emissive.setHex(n.emissive??0)
        applyMaterial3D(o.material,n.materialProgram)
        bindGraph(scene,o,n.materialProgram?.enabled===false?undefined:n.materialProgram?.shader)
        o.material.color.setHex(n.color ?? 0xffffff)
        o.material.roughness = n.roughness ?? .65
        o.material.metalness = n.metalness ?? 0
        o.castShadow = n.castShadow ?? true
        o.receiveShadow = n.receiveShadow ?? true
      }
    }
  }
  function setup(frame: Frame3D) {
    gpu?.check(frame)
    validateFrame(frame, renderer.capabilities.maxTextureSize)
    for(const node of frame.nodes)if(node.materialProgram){
      if(node.shape==='group')throw Error('Groups cannot carry materials')
      validateMaterial3D(node.materialProgram)
    }
    // Preparation can replace the scene before a draw, even if later aborted.
    surfaces.get(viewport)?.releaseBank?.(false)
    const contributors=frame.reflectionProbes?.flatMap(p=>p.contributors?.actors??[])??frame.reflectionProbe?.contributors?.actors
    cast.sync(frame.actors ?? [], frame.boundsRevision,contributors?new Set(contributors):undefined)
    const groups = frame.liveGroups ?? (frame.live ? [frame.live] : [])
    while (previews.length > groups.length) previews.pop()!.dispose()
    groups.forEach((input, i) => {
      const preview = previews[i] ??= new LivePreview(scene, studio, i)
      preview.sync(input, renderer.capabilities.maxTextureSize, frame.boundsRevision)
    })
    const probes=frame.reflectionProbes??frame.reflectionProbe
    sync(frame.nodes,frame.screens,!probes&&!frame.screens?.length)
    preparedLight=!gpu&&frame.cacheLighting&&!scene.overrideMaterial&&!renderer.xr.isPresenting&&!worlds.get(viewport)?.leases.size&&
      !surfaces.get(viewport)?.present?lightingSignature(frame):undefined
    reuse=preparedLight!==undefined&&lighting===preparedLight
    lighting=undefined
    reflection.setup(scene,reuse?(frame.reflectionProbes?.map(p=>({...p,refresh:false}))??
      (frame.reflectionProbe?{...frame.reflectionProbe,refresh:false}:undefined)):probes)
    background.setHex(frame.background ?? 0x151a26)
    if(gpu)background.convertLinearToSRGB()
    if (retain2D) scene.background = frame.background === undefined ? null : background
    ambient.intensity = frame.ambient ?? 1
    sun.visible = !!frame.sun
    sun.castShadow = renderer.shadowMap.enabled = !!frame.sun?.shadows
    if (frame.sun) {
      const size=frame.sun.shadowSize??1024
      if(size!==sun.shadow.mapSize.x){
        sun.shadow.map?.dispose()
        sun.shadow.map=null
        sun.shadow.mapSize.set(size,size)
      }
      sun.position.set(...frame.sun.position)
      sun.intensity = frame.sun.intensity
      const focus=frame.sun.shadowFocus
      if(focus||focused){
        const light=sun.shadow.camera
        if(focus){
          // Shift only the orthographic shadow bounds. Keep the light direction unchanged.
          light.position.copy(sun.position)
          light.lookAt(sun.target.position)
          light.worldToLocal(shadowCenter.set(...focus.center))
          const h=focus.size/2
          light.left=shadowCenter.x-h
          light.right=shadowCenter.x+h
          light.bottom=shadowCenter.y-h
          light.top=shadowCenter.y+h
          light.near=-shadowCenter.z-h-(focus.casterReach??0)
          light.far=-shadowCenter.z+h
          sun.shadow.bias=focus.bias??0
          sun.shadow.normalBias=focus.normalBias??3*focus.size/size
        }else{
          light.left=light.bottom=-5
          light.right=light.top=5
          light.near=.5
          light.far=500
          sun.shadow.bias=defaultBias
          sun.shadow.normalBias=defaultNormalBias
        }
        light.updateProjectionMatrix()
        focused=!!focus
      }
    }
    const c = frame.camera
    const aspect = surface.aspect
    const camera = c.kind === 'perspective' ? perspective : ortho
    if (c.kind === 'perspective') {
      perspective.fov = c.fov * 180 / Math.PI
      perspective.aspect = aspect
    } else {
      ortho.top = c.height / 2
      ortho.bottom = -ortho.top
      ortho.right = ortho.top * aspect
      ortho.left = -ortho.right
    }
    camera.near = c.near ?? .05
    camera.far = c.far ?? 500
    camera.position.set(...c.position)
    camera.lookAt(...c.target)
    camera.updateProjectionMatrix()
    return camera
  }
  type Lens=PerspectiveCamera|OrthographicCamera
  function releaseRetired(){
    cast.releaseRetired()
    for(const preview of previews)preview.releaseRetired()
  }
  function render(frame: Frame3D, {capture = false, clear = true, evaluateOnly = false} = {}) {
    ensureLive()
    if (status() !== 'ready') return frameStats(renderer,status(),false)
    revision++
    try{
      const camera=setup(frame)
      if(evaluateOnly)return frameStats(renderer,status(),false)
      return submit(frame,camera,capture,clear)
    }
    finally{releaseRetired()}
  }
  function previewFor(frame:Frame3D){
    return stable&&!surfaces.get(viewport)?.present&&!frame.reflectionProbe&&!frame.reflectionProbes?.length&&
        !frame.screens?.length&&!frame.overlays?.length&&!frame.nodes.length?stable:undefined
  }
  function submit(frame:Frame3D,camera:Lens,capture:boolean,clear:boolean){
    if (retain2D) renderer.autoClear = clear
    const shadows=renderer.shadowMap
    const update=shadows.autoUpdate
    if(reuse)shadows.autoUpdate=false
    characters?.enter()
    try{
      const draw=()=>passes.render(scene,camera,frame,id => objects.get(id)!.object as Mesh,capture,
        frame.reflectionProbe||frame.reflectionProbes?.length ? reflection : undefined)
      const preview=previewFor(frame)
      if(preview)preview.render(scene,draw)
      else draw()
      lighting=preparedLight
    }finally{
      characters?.leave()
      if(characters&&!surfaces.get(viewport)?.present)characters.release()
      if(reuse)shadows.autoUpdate=update
    }
    return frameStats(renderer,status(),true)
  }
  const viewport: SamplingViewport3D = {
    createScreenImage(width,height){
      ensureLive()
      if(gpu)throw Error('Screen images require WebGL2')
      return createScreenImage(renderer,width,height,new ScreenPasses(renderer),shaderImages)
    },
    createShaderImage(options){
      ensureLive()
      if(gpu)throw Error('Shader images require WebGL2')
      return createShaderImage(renderer,options,shaderImages)
    },
    async loadGLB(id, bytes, signal) {
      ensureLive()
      if (surface.lost) throw new Error('Wait for WebGL restoration before loading')
      return cast.load(id, bytes, signal)
    },
    unloadGLB(id) { ensureLive(); characters?.release(); cast.unload(id); revision++; surfaces.get(viewport)?.releaseBank?.(false) },
    joints(id) { ensureLive(); return cast.current(id).joints() },
    readPose(id,mesh,into) { ensureLive(); return cast.current(id).readPose(mesh,into) },
    readMorphs(id) { ensureLive(); return cast.current(id).readMorphs() },
    readGeometry(id,mesh,into) { ensureLive(); return cast.current(id).readGeometry(mesh,into) },
    authoredCel,
    get status() { return status() },
    resize(w,h,ratio){ if(surface.resize(w,h,ratio)){revision++;stable?.dispose();releaseRetired()} },
    render,
    render2D(pass, background = 0) {
      return render({
        nodes: [], background, overlays: [pass],
        camera: { kind: 'orthographic', height: 1, position: [0,0,1], target: [0,0,0] }
      })
    },
    pickScreen(x, y) {
      ensureLive()
      return status() === 'ready' ? passes.pick(x,y,scene) : null
    },
    sample(seconds, sceneAt) {
      ensureLive()
      if (!Number.isFinite(seconds)) throw new RangeError('Invalid time')
      return status() === 'ready' ? render(sceneAt(seconds)) : frameStats(renderer,status(),false)
    },
    dispose() {
      surface.dispose(()=>{
        for(const observer of worlds.get(viewport)?.observers ?? [])observer.dispose()
        for(const lease of worlds.get(viewport)?.leases ?? [])lease.dispose()
        initializers.delete(viewport)
        strictScreens.delete(renderer)
        worlds.delete(viewport)
        scene.clear()
        surfaces.delete(viewport)
      })
    }
  }
  initializers.set(viewport,async (frame,signal,panels,measure)=>{
    checkAbort(signal)
    const token=++revision
    if(gpu && (panels || measure))throw Error("WebGL2 required for panel preparation or WebGL profiling")
    const trace=measure?startPreparationTrace(renderer,measure):undefined
    function check(){
      checkAbort(signal)
      panels?.check()
      if(token!==revision||status()!=='ready')throw new DOMException('Viewport preparation superseded','AbortError')
    }
    let releasePrograms:(()=>void)|undefined
    try {
      const camera=setup(frame)
      trace?.setup()
      if(gpu)await gpu.compile(scene,camera)
      else{
        const early=!!characters&&!renderer.xr.isPresenting
        if(early&&!panels)previewFor(frame)?.prepare(scene)
        await preparePrograms(renderer,scene,camera,check,panels,trace,()=>{
          if(early)for(const program of renderer.info.programs??[])program.getUniforms?.()
          return uploadTextures(renderer,scene,check,trace)
        },early&&(!panels||panels.character==='first')?()=>{
          releasePrograms=prepareCharacterPrograms(renderer,scene,camera)
        }:undefined)
      }
      // Uploads can yield to cancellation even after shader linking.
      check()
      const draw=()=>submit(frame,camera,!!panels?.capture,true)
      if(panels?.character)characters?.enter()
      const result=panels ? panels.present(draw) : draw()
      trace?.presented()
      return result
    } finally {
      if(panels?.character)characters?.leave()
      releasePrograms?.()
      if(token===revision)releaseRetired()
    }
  })
  worlds.set(viewport,{scene,passes,leases:new Set(),reflection,
    jointMatrix:(actor,joint)=>cast.current(actor).joint(joint).matrixWorld})
  if(!gpu)surfaces.set(viewport,renderer)
  return viewport
}

const origin = [0, 0, 0] as const
const unit = [1, 1, 1] as const

export {prepareGLB} from './prepare-glb.js'

/** Submit the exact initial scene under a loading cover to warm shaders, buffers and textures. */
export function prepareFrame(view: Viewport3D, initial: Frame3D | ScreenPass) {
  const result = 'camera' in initial ? view.render(initial) : view.render2D(initial)
  if (result.status !== 'ready') throw Error('Viewport unavailable during preparation: ' + result.status)
  return result
}

export * from './contact-timeline.js'


/** Submit an initial viewport frame after preparing its world materials.
 * Keep frame data stable until settlement. A newer render supersedes this one.
 * Without parallel shader compilation, the driver can block during linking.
 */
export async function prepareFrameAsync(view:Viewport3D,frame:Frame3D,
  {signal,measure}:{signal?:AbortSignal;measure?:PreparationMeasure3D}={}):Promise<Stats>{
  checkAbort(signal)
  const start=initializers.get(view)
  if(!start||view.status!=='ready')throw Error('Viewport unavailable during preparation: '+view.status)
  return start(frame,signal,undefined,measure)
}
