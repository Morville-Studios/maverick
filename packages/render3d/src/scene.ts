import {maskDepth} from './screen-masks.js'

/** Right-handed metres, +Y up. Angles are radians. Colors are sRGB hex integers. */
export type Vec3 = readonly [number, number, number]
export type Camera = {
  position: Vec3
  target: Vec3
  near?: number
  far?: number
} & ({ kind: 'perspective', fov: number } | { kind: 'orthographic', height: number })

export interface Node3D {
  id: string
  parent?: string
  shape: 'group' | 'box' | 'sphere'
  position?: Vec3
  /** Local XYZ Euler rotation. */
  rotation?: Vec3
  scale?: Vec3
  color?: number
  /** sRGB self illumination for non-screen meshes. */
  emissive?:number
  materialProgram?: import('./material-program.js').MaterialProgram3D
  roughness?: number
  metalness?: number
  castShadow?: boolean
  receiveShadow?: boolean
}

/** One component of a GLB weight vector. Both ordinals belong to this loaded revision. */
export interface ClipMorphBinding3D {
  readonly mesh:number
  readonly meshName:string
  readonly index:number
  readonly target:string
}

export interface AssetInfo {
  readonly id: string
  readonly clips: readonly {
    name: string
    duration: number
    /** Pass to Actor3D.bakedMorphs when reserving the clip. Empty means no weight tracks.
     * A null or absent result cannot establish ownership. Keep live edits disabled then. */
    readonly morphBindings?:readonly ClipMorphBinding3D[]|null
  }[]
  readonly materials: readonly string[]
  readonly joints: readonly string[]
  readonly morphs?: readonly string[]
  readonly textures: number
  /** Indexed by readPose/readGeometry. Names describe meshes after loading. */
  readonly meshes?: readonly {name:string; skinned:boolean; vertices:number; triangles?:number; morphs:readonly string[]}[]
}

export interface Motion {
  clip: string
  seconds: number
  loop?: boolean
}
/** Per-joint offsets in binding order, XYZW rotations and XYZ translations. */
export interface LocalPose3D {
  readonly joints: readonly string[]
  readonly rotations: Float32Array
  readonly translations: Float32Array
}

/** Caller-certified conservative world sphere in metres. Cover the entire
 * deformed pose, including morphs, hair and all instances of a live group. */
export interface AnimatedBounds3D {
  center: Vec3
  radius: number
  revision: number
}
export type {MorphBinding3D,MorphGain3D,MeshMorph3D,MorphWriter3D,MorphReport3D} from './morph-types.js'
export interface Actor3D {
  /** Per-mesh replacements then deltas after the sampled GLB pose. */
  meshMorphs?:readonly import('./morph-types.js').MeshMorph3D[]
  /** Authored targets reserved for the GLB mixer. Reject live writers. */
  bakedMorphs?:readonly import('./morph-types.js').MorphBinding3D[]
  /** Capture a diagnostic snapshot for view.readMorphs(id). */
  inspectMorphs?:boolean
  portrait?:import('./portrait.js').Portrait3D
  shader?:import('./shader-graph.js').ShaderGraph3D
  /** Opt in to per-camera skinned mesh rejection for the matching frame revision. */
  animatedBounds?: AnimatedBounds3D
  id: string
  asset: string
  /** A rigid GLB can follow another actor's named joint. Its TRS then describes
   * the prop pivot in joint space and is evaluated after the host's pose. */
  attachedTo?: {actor:string; joint:string}
  position?: Vec3
  rotation?: Vec3
  scale?: number
  colors?: Readonly<Record<string, number>>
  /** Absolute named GLB weights, applied after the sampled clips. */
  morphs?: Readonly<Record<string,number>>
  /** Added after authored GLB weights and absolute overrides, bounded to [-1,1]. */
  morphOffsets?: Readonly<Record<string,number>>
  /** Added after the clip, before jointOffsets. Apply root travel only once. */
  localPose?: LocalPose3D
  /** Local additive joint angles in radians, reset between samples. */
  jointOffsets?: Readonly<Record<string,Vec3>>
  /** Activate these GLB actions in order before sampling. Duplicate or unknown
   * names reject the frame. Unlisted clips append on first use. Omit to keep
   * the current order, or supply [] to return to lazy registration. Resupply
   * on restoration after removal or asset replacement. */
  clipOrder?: readonly string[]
  showSkeleton?: boolean
  /** Absolute GLB accents. Only listed non-root joints with authored tracks are replaced. */
  clipLayers?: readonly (Motion & { mask: Readonly<Record<string,number>>; weight?: number })[]
  /** Reserve joints for baked base playback. Conflicting live offsets and accents are rejected. */
  bakedJoints?: readonly string[]
  motion?: Motion
  blend?: Motion & { weight: number }
  /** Explicit simultaneous clip weights, summing to one. Mutually exclusive with motion/blend. */
  motions?: readonly (Motion & { weight: number })[]
  castShadow?: boolean
  receiveShadow?: boolean
}

export type Surface = 'skin' | 'hair' | 'eye' | 'fabric' | 'oral' | 'standard'

/** Borrowed buffers in bind space. Color factors are linear. */
export interface SkinPart {
  /** Nine vec4 displacements and one support plane per vertex, in bind space. */
  fitField?: Float32Array
  surface?: Surface
  positions: Float32Array
  normals: Float32Array
  uvs: Float32Array
  joints: Uint16Array
  weights: Float32Array
  indices: Uint16Array | Uint32Array
  colors?: Float32Array
  color?: Vec3
  metallic?: number
  roughness?: number
  cutoff?: number
  albedo?: ImageBitmap
  normal?: ImageBitmap
  metalRough?: ImageBitmap
}
export interface LiveInstance {
  /** Column-major actor transform and a matching joint palette. */
  model: Float32Array
  palette: Float32Array
}
export interface LiveSkin {
  /** Immutable baked rows. Matching instances share one GPU animation texture. */
  bakedMotion?: {clip:string; poses:import('./crowd.js').BakedCrowdPoses3D}
  animatedBounds?: AnimatedBounds3D
  /** Omit for one actor. An empty list hides the cast. */
  instances?: readonly LiveInstance[]
  style?: 'material' | 'cel' | 'clay'
  grayscale?: boolean
  /** Nine shape weights then a positive uniform scale. Omit to disable. */
  fitWeights?: Float32Array
  /** Replace this list on topology, material or static buffer changes. */
  parts: readonly SkinPart[]
  /** Per-draw inspection alpha in parts order, from 0 (no surface or shadow)
   * to 1 (authored material). Missing entries default to 1. Applies to every instance. */
  partOpacity?: readonly (number | undefined)[]
  /** Column-major world times inverse bind matrices, packed in joint order. */
  palette: Float32Array
  /** Indices of parts with updated position or normal data. Defaults to all. */
  changed?: readonly number[]
  segments?: Float32Array
  wireframe?: boolean
}
/** Top-left coordinates in logical pixels. Images are immutable while in use. */
export interface ScreenEffects {
  ambient?: number
  darkness?: number
  lights?: readonly {x:number, y:number, radius:number, intensity:number, color:number, height?:number}[]
  /** Logical screen coordinates. Supply normals only for a surface that uses normal mapping. */
  shadows?: {
    blockers: readonly (readonly {x:number,y:number}[])[]
    normalAt?:(x:number,y:number)=>readonly [number,number,number]
  }
  vignette?: number
  tint?: number
  glow?: number
}

/** Clip in logical pass coordinates, independent of the item's local transform.
 * The whole source image is mapped to the rectangle. Only alpha contributes. */
export interface ScreenMask {
  x:number
  y:number
  width:number
  height:number
  shape?:'rectangle'|'ellipse'
  /** Four convex vertices in mask space. Repeat the final point for a triangle. */
  polygon?:readonly number[]
  /** Logical corner radius for a rectangular mask. */
  radius?:number
  /** Screen to local mask coordinates. */
  inverse?:readonly [number,number,number,number,number,number]
  image?:ScreenItem['image']
  smoothing?:boolean
  dynamic?:boolean
  /** Complement the resulting coverage, including the area outside the rectangle. */
  inverted?:boolean
}

export interface ScreenItem {
  /** Sample a cached one-row color ramp along a line or concentric radial axis. */
  gradient?:readonly [number,number,number,number] | readonly [number,number,number,number,number,number]
  /** Box coverage in local coordinates. Positive radius rounds corners, negative bevels them. */
  box?:readonly [centerX:number,centerY:number,halfWidth:number,halfHeight:number,radius:number,lineWidth:number]
  /** Blur radius of the shape's shadow. */
  blur?:number
  /** Grayscale amount and brightness multiplier in display color space. */
  adjust?:readonly [number,number]
  /** Up to eight nested masks. Share the same array across adjacent siblings to batch them. */
  masks?:readonly ScreenMask[]
  /** Circular coverage in local pixels. A negative radius cuts out the centre. */
  circle?: readonly [number,number,number,number]
  /** Four convex clip vertices in logical screen coordinates. */
  polygon?: readonly number[]
  blend?: 'normal' | 'additive' | 'multiply'
  /** Canvas affine coefficients, applied after logical clipping. */
  transform?: readonly [number,number,number,number,number,number]
  x: number
  y: number
  width: number
  height: number
  color?: number
  opacity?: number
  text?: string
  font?: string
  textStyle?: import('./screen-text.js').ScreenTextStyle
  /** Upload changed pixels once per frame for a mutable source. */
  dynamic?: boolean
  smoothing?: boolean
  /** Prefilter a complete static image for minification. Never applied to atlas crops. */
  mipmaps?:boolean
  /** Borrowed for this draw. The caller closes decoded frames after rendering. */
  image?: import('./game-video.js').VideoImage | import('./gpu-image-types.js').GPUImage | HTMLImageElement | HTMLCanvasElement | ImageData | ImageBitmap | OffscreenCanvas | VideoFrame
  /** Atlas rectangle in source pixels. */
  crop?: readonly [number, number, number, number]
  /** Clip rectangle in logical pixels. */
  clip?: readonly [number, number, number, number]
}
export interface ScreenPass {
  effects?: ScreenEffects
  width: number
  height: number
  items: readonly ScreenItem[]
  /** Set false to omit a HUD from a capture. */
  capture?: boolean
}
/** One world-space probe shared by live and loaded actors. World nodes
 * contribute even outside the view. Opted-in guests contribute instead of receiving. */
export interface ReflectionProbe3D {
  position: Vec3
  /** Reuse the previous capture when size and position are unchanged. */
  refresh?: boolean
  /** Cube face resolution. Defaults to 64. */
  size?: 32 | 64 | 128 | 256
  /** Linear highlight multiplier. Defaults to 0.35. */
  intensity?: number
  /** Optional subset of supplied material roles. */
  surfaces?: readonly Surface[]
  /** Loaded actor IDs and zero-based live group slots. Guests never sample this probe. */
  /** Prefilter reflections by the receiving material roughness. */
  blur?:boolean
  /** Local probes bind only the named frame nodes. */
  receivers?:readonly string[]
  contributors?: {
    actors?:readonly string[]
    liveGroups?:readonly number[]
    /** Selected rows per live group. */
    instances?:readonly {group:number,indices:readonly number[]}[]
    nodes?:readonly string[]
  }
}
export interface Frame3D {
  /** Reuse eligible static WebGL2 shadow and reflection maps until world inputs change. */
  cacheLighting?:boolean
  reflectionProbe?: ReflectionProbe3D
  reflectionProbes?:readonly ReflectionProbe3D[]
  /** Nonnegative safe integer. Change for each new pose/transform sample.
   * Missing, invalid or mismatched bounds leave animated meshes uncullable. */
  boundsRevision?: number
  overlays?: readonly ScreenPass[]
  screens?: readonly (ScreenPass & { node: string })[]
  live?: LiveSkin
  /** Separate meshes and materials per wardrobe, in stable slot order. */
  liveGroups?: readonly LiveSkin[]
  actors?: readonly Actor3D[]
  camera: Camera
  nodes: readonly Node3D[]
  background?: number
  ambient?: number
  sun?: { position: Vec3, intensity: number, shadows?: boolean, shadowSize?: 256|512|1024|2048
    /** Optional light-space cube. Centre, side length and normal bias use world units. Bias is normalized depth. */
    shadowFocus?: {center:Vec3, size:number, normalBias?:number, bias?:number,
      /** Extra metres toward the light for overhead casters. Does not expand the lateral footprint. */
      casterReach?:number}
  }
}
export type Sample = (seconds: number) => Frame3D

function check(ok: boolean, label: string) {
  if (!ok) throw new RangeError('Invalid 3D ' + label)
}
function vector(v: Vec3) {
  check(v.length === 3 && v.every(Number.isFinite), 'vector')
}
function color(v: number) {
  check(Number.isInteger(v) && v >= 0 && v <= 0xffffff, 'color')
}

export function imageWidth(image:NonNullable<ScreenItem['image']>){
  return 'displayWidth' in image?image.displayWidth:'naturalWidth' in image?image.naturalWidth:image.width
}
export function imageHeight(image:NonNullable<ScreenItem['image']>){
  return 'displayHeight' in image?image.displayHeight:'naturalHeight' in image?image.naturalHeight:image.height
}

export function validateScreen(pass: ScreenPass, limit: number): void {
  check([pass.width, pass.height].every(n => Number.isFinite(n) && n > 0 && n <= limit), 'screen dimensions')
  const fx = pass.effects
  if (fx) {
    for (const amount of [fx.darkness,fx.vignette,fx.glow])
      if (amount !== undefined) check(Number.isFinite(amount) && amount >= 0 && amount <= 1,'effect strength')
    color(fx.ambient ?? 0)
    color(fx.tint ?? 0xffffff)
    if(fx.shadows){
      for(const ring of fx.shadows.blockers)for(const point of ring)
        check(Number.isFinite(point.x)&&Number.isFinite(point.y),'shadow blocker')
    }
    for (const light of fx.lights ?? []) {
      if(light.height!==undefined)check(Number.isFinite(light.height),'light height')
      check([light.x,light.y,light.radius,light.intensity].every(Number.isFinite) &&
        light.radius > 0 && light.intensity >= 0 && light.intensity <= 1,'point light')
      color(light.color)
    }
  }
  for (const item of pass.items) {
    if(item.gradient)check(!!item.image&&[4,6].includes(item.gradient.length)&&item.gradient.every(Number.isFinite),'gradient')
    if(item.box)check(item.box.length===6&&item.box.every(Number.isFinite)&&item.box[2]>=0&&item.box[3]>=0&&
      item.box[4]>=-Math.min(item.box[2],item.box[3])&&item.box[5]>=0,'rounded box')
    if(item.blur!==undefined)check(Number.isFinite(item.blur)&&item.blur>=0,'shadow blur')
    if(item.adjust)check(item.adjust.length===2&&item.adjust.every(Number.isFinite)&&item.adjust[0]>=0&&item.adjust[0]<=1&&item.adjust[1]>=0,'color adjustment')
    if(item.masks!==undefined){
      check(Array.isArray(item.masks)&&item.masks.length<=maskDepth,'mask stack')
      for(const m of item.masks){
        check(!!m&&Number.isFinite(m.x)&&Number.isFinite(m.y)&&
          Number.isFinite(m.width)&&m.width>0&&Number.isFinite(m.height)&&m.height>0,'mask bounds')
        check(m.shape===undefined||m.shape==='rectangle'||m.shape==='ellipse','mask shape')
        if(m.polygon)check(m.polygon.length===8&&m.polygon.every(Number.isFinite)&&
          !m.radius&&m.shape!=='ellipse','mask polygon')
        if(m.radius!==undefined)check(Number.isFinite(m.radius)&&m.radius>=0,'mask radius')
        if(m.inverse)check(m.inverse.length===6&&m.inverse.every(Number.isFinite),'mask transform')
        for(const flag of [m.inverted,m.smoothing,m.dynamic])
          check(flag===undefined||typeof flag==='boolean','mask flag')
        if(m.image!==undefined){
          check(!!m.image&&typeof m.image==='object','mask image')
          const w=imageWidth(m.image),h=imageHeight(m.image)
          check(Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=limit&&h<=limit,'mask dimensions')
        }
      }
    }
    if (item.circle) check(item.circle.length === 4 && item.circle.every(Number.isFinite),'circle')
    if (item.polygon) {
      check(item.polygon.length === 8,'polygon')
      for (let i=0;i<8;i++) check(Number.isFinite(item.polygon[i]),'polygon')
    }
    if (item.transform) check(item.transform.length === 6 && item.transform.every(Number.isFinite),'transform')
    if (item.blend !== undefined) check(item.blend === 'normal' || item.blend === 'additive' || item.blend === 'multiply','blend')
    check(Number.isFinite(item.x) && Number.isFinite(item.y) && Number.isFinite(item.width) && Number.isFinite(item.height) && item.width >= 0 && item.height >= 0, 'screen bounds')
    color(item.color ?? 0xffffff)
    const opacity = item.opacity ?? 1
    check(Number.isFinite(opacity) && opacity >= 0 && opacity <= 1, 'opacity')
    check(!(item.image && item.text !== undefined), 'ambiguous sprite')
    if(item.image&&'displayWidth' in item.image)check(item.image.displayWidth>0&&item.image.displayHeight>0,'closed video frame')
    if (item.text !== undefined) check(typeof item.text === 'string' && item.width <= limit && item.height <= limit, 'text')
    if (item.clip) check(item.clip.length === 4 && item.clip.every(Number.isFinite) && item.clip[2] >= 0 && item.clip[3] >= 0, 'clip')
    if (item.crop) {
      const [x,y,w,h] = item.crop
      check(!!item.image && item.crop.every(Number.isFinite) && x >= 0 && y >= 0 && w > 0 && h > 0 &&
        x+w <= imageWidth(item.image) && y+h <= imageHeight(item.image), 'atlas crop')
    }
  }
}

/** Validate before mutating the retained scene. Parents may follow their children. */
export function validateFrame(frame: Frame3D, textureLimit = Infinity): void {
  const c = frame.camera
  vector(c.position)
  vector(c.target)
  check(c.position.some((v,i) => v !== c.target[i]), 'camera direction')
  const near = c.near ?? 0.05, far = c.far ?? 500
  check(near > 0 && far > near && Number.isFinite(far), 'clip range')
  check(c.kind === 'perspective' ? c.fov > 0 && c.fov < Math.PI :
    c.kind === 'orthographic' && c.height > 0 && Number.isFinite(c.height), 'projection')
  const probes=frame.reflectionProbes??(frame.reflectionProbe===undefined?[]:[frame.reflectionProbe])
  check(Array.isArray(probes)&&probes.length<=4&&!(frame.reflectionProbe&&frame.reflectionProbes),'reflection probe count')
  let bound:Set<string>|undefined
  for (const probe of probes) {
    if(frame.reflectionProbes)check(Array.isArray(probe?.receivers)&&!!probe.receivers.length,'local probe receivers')
    if(probe?.receivers){
      check(Array.isArray(probe.receivers),'probe receivers')
      for(const id of probe.receivers){
        bound??=new Set()
        check(!bound.has(id)&&frame.nodes.some(n=>n.id===id&&n.shape!=='group'),'probe receiver')
        bound.add(id)
      }
    }
    check(probe?.blur===undefined||typeof probe.blur==='boolean','probe blur')
    check(!!probe && Array.isArray(probe.position),'reflection probe')
    vector(probe.position)
    check(probe.refresh===undefined||typeof probe.refresh==='boolean','reflection refresh')
    if(probe.contributors!==undefined){
      const guests=probe.contributors
      check(!!guests&&typeof guests==='object'&&!Array.isArray(guests),'probe contributors')
      const {actors,liveGroups,instances}=guests
      if(guests.nodes)check(Array.isArray(guests.nodes)&&guests.nodes.every((id:string)=>typeof id==='string'&&!!id),'probe nodes')
      if(instances!==undefined){
        const groups=frame.liveGroups??(frame.live?[frame.live]:[])
        check(Array.isArray(instances)&&new Set(instances.map(x=>x.group)).size===instances.length,'probe instance groups')
        for(const {group,indices} of instances){
          const count=groups[group]?.instances?.length
          check(Number.isSafeInteger(group)&&count!==undefined&&!liveGroups?.includes(group)&&Array.isArray(indices)&&
            new Set(indices).size===indices.length&&indices.every((i:number)=>Number.isSafeInteger(i)&&i>=0&&i<count),'probe instances')
        }
      }
      if(actors!==undefined)check(Array.isArray(actors)&&actors.every(id=>typeof id==='string'&&id.length>0)&&
        new Set(actors).size===actors.length,'probe actors')
      if(liveGroups!==undefined)check(Array.isArray(liveGroups)&&liveGroups.every(i=>Number.isSafeInteger(i)&&i>=0)&&
        new Set(liveGroups).size===liveGroups.length,'probe live groups')
    }
    const size=probe.size??64, strength=probe.intensity??.35
    check([32,64,128,256].includes(size)&&size<=textureLimit,'reflection resolution')
    check(Number.isFinite(strength)&&strength>=0,'reflection intensity')
    if(probe.surfaces!==undefined)check(Array.isArray(probe.surfaces)&&
      probe.surfaces.every(role=>['eye','skin','hair','oral','fabric','standard'].includes(role)), 'reflection surfaces')
  }
  color(frame.background ?? 0)
  const ambient = frame.ambient ?? 1
  check(Number.isFinite(ambient) && ambient >= 0, 'ambient')
  if (frame.sun) {
    check([256,512,1024,2048].includes(frame.sun.shadowSize??1024),'shadow size')
    const focus=frame.sun.shadowFocus
    if(focus!==undefined){
      check(!!focus&&Array.isArray(focus.center)&&Number.isFinite(focus.size)&&focus.size>0&&
        Number.isFinite(focus.casterReach??0)&&(focus.casterReach??0)>=0&&
        Number.isFinite(focus.normalBias??0)&&(focus.normalBias??0)>=0&&
        Number.isFinite(focus.bias??0)&&Math.abs(focus.bias??0)<=1,'shadow focus')
      vector(focus.center)
    }
    vector(frame.sun.position)
    check(frame.sun.position.some(v => v !== 0) && frame.sun.intensity >= 0 &&
      Number.isFinite(frame.sun.intensity), 'sun')
  }
  for (const actor of frame.actors ?? []) {
    if (actor.position) vector(actor.position)
    if (actor.rotation) vector(actor.rotation)
    if (actor.scale !== undefined) check(Number.isFinite(actor.scale) && actor.scale > 0, 'actor scale')
  }
  check(!(frame.live && frame.liveGroups), "ambiguous live groups")
  validateNodes(frame,textureLimit)
  for(const pass of frame.overlays??[])validateScreen(pass,textureLimit)
}

function validateNodes(frame:Frame3D,textureLimit:number){
  if(Array.isArray(frame.nodes)&&frame.nodes.length===0&&frame.screens==null)return
  const byId = new Map<string, Node3D>()
  let hasParents=false
  for (const node of frame.nodes) {
    if(node.parent!==undefined)hasParents=true
    check(!!node.id && !byId.has(node.id), 'node ID')
    check(['group','box','sphere'].includes(node.shape), 'shape')
    byId.set(node.id, node)
    if (node.position) vector(node.position)
    if (node.rotation) vector(node.rotation)
    if (node.scale) {
      vector(node.scale)
      check(node.scale.every(n => n > 0), 'scale')
    }
    color(node.color ?? 0xffffff)
    if(node.emissive!==undefined)check(Number.isInteger(node.emissive)&&node.emissive>=0&&node.emissive<=0xffffff,'emissive')
    for (const v of [node.roughness ?? 1, node.metalness ?? 0]) check(v >= 0 && v <= 1, 'material')
  }
  let assigned:Set<string>|undefined
  for (const screen of frame.screens ?? []) {
    assigned??=new Set()
    check(byId.get(screen.node)?.shape === 'box' && !assigned.has(screen.node), 'screen node')
    assigned.add(screen.node)
    validateScreen(screen, textureLimit)
    check(Number.isInteger(screen.width) && Number.isInteger(screen.height), 'texture dimensions')
  }
  if(!hasParents)return
  // Mark each ancestor with the node that first reached it. Revisiting a
  // mark from this walk is a cycle. An earlier walk already reached a root.
  const visited = new Map<string,Node3D>()
  for (const node of frame.nodes) {
    let cursor: Node3D | undefined = node
    while (cursor && cursor.parent!==undefined) {
      const previous=visited.get(cursor.id)
      check(previous!==node,'parent cycle')
      if(previous)break
      visited.set(cursor.id,node)
      cursor = byId.get(cursor.parent)
      check(!!cursor, 'missing parent')
    }
  }
}

export class AssetError extends Error {
  constructor(readonly assetId: string, reason: string, cause?: unknown) {
    super('GLB ' + assetId + ': ' + reason, { cause })
    this.name = 'AssetError'
  }
}
