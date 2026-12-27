import {portraitBinding} from './portrait-binding.js'
import {validatePortrait3D} from './portrait.js'
import {SmallMorphs} from './small-morphs.js'
import {ActorBatches} from './actor-batches.js'
import {bindGraph} from './shader-binding.js'
import {cacheSkinUpdates} from './skin-cache.js'
import {validateLayers} from './clip-ownership.js'
import { applyLayers, clipTime, forgetClips, registerClips } from './clip-layers.js'
import { AnimatedBounds } from './animated-bounds.js'
import { samplePose, sampleGeometry, type PoseSample3D, type GeometrySample3D } from './pose-output.js'
import { bindActorMaterials, releasePool, type ActorMaterialPool } from './actor-materials.js'
import {
  AnimationAction, AnimationMixer, Bone, Color, Group, LoadingManager, Material, Mesh,
  Object3D, Quaternion, Scene, Skeleton, SkeletonHelper, SkinnedMesh, Texture, Vector3
} from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
import type { Actor3D, AssetInfo, Motion, Vec3 } from './scene.js'
import { preflight } from './preflight.js'

import { AssetError } from './scene.js'
export { AssetError } from './scene.js'

/** Validate before mutating the renderer or committing a streamed variant. */
export function validateActorPose(actor: Actor3D, info: AssetInfo) {
  validateLayers(actor,info)
  if(actor.portrait!==undefined)validatePortrait3D(actor.portrait,info.materials)
  if (actor.clipOrder !== undefined && (!Array.isArray(actor.clipOrder) ||
    new Set(actor.clipOrder).size !== actor.clipOrder.length ||
    actor.clipOrder.some(name => !info.clips.some(c => c.name === name))))
    throw new AssetError(actor.asset, 'unknown or duplicate clip order')
  if (actor.blend && (!actor.motion || actor.blend.clip === actor.motion.clip ||
    !(actor.blend.weight >= 0 && actor.blend.weight <= 1))) throw new RangeError('Invalid crossfade')
  if (actor.motions && (actor.motion || actor.blend || !actor.motions.length ||
    new Set(actor.motions.map(m => m.clip)).size !== actor.motions.length ||
    actor.motions.some(m => !Number.isFinite(m.weight) || m.weight < 0 || m.weight > 1) ||
    Math.abs(actor.motions.reduce((sum,m) => sum + m.weight, 0) - 1) > 1e-6))
    throw new RangeError('Invalid weighted motions')
  for (const m of [...(actor.motions ?? []), actor.motion, actor.blend]) {
    if (m && (!Number.isFinite(m.seconds) || !info.clips.some(c => c.name === m.clip)))
      throw new AssetError(actor.asset, 'invalid clip or seconds for ' + m.clip)
  }
  if(actor.localPose){
    const {joints,translations,rotations}=actor.localPose
    if(!Array.isArray(joints)||new Set(joints).size!==joints.length||joints.some(n=>!info.joints.includes(n))||
      !(translations instanceof Float32Array)||translations.length!==3*joints.length||!translations.every(Number.isFinite)||
      !(rotations instanceof Float32Array)||rotations.length!==4*joints.length||
      joints.some((_,i)=>Math.abs(new Quaternion().fromArray(rotations,i*4).lengthSq()-1)>1e-4)||!rotations.every(Number.isFinite))
      throw new AssetError(actor.asset,'invalid local pose binding')
  }
  for(const [name,value] of Object.entries(actor.morphOffsets??{}))
    if(!info.morphs?.includes(name)||!Number.isFinite(value))
      throw new AssetError(actor.asset,'invalid morph offset '+name)
  for(const [name,value] of Object.entries(actor.morphs??{}))
    if(!info.morphs?.includes(name)||!Number.isFinite(value)||Math.abs(value)>1)
      throw new AssetError(actor.asset,'invalid morph '+name)
  for(const [name,value] of Object.entries(actor.jointOffsets??{}))
    if(!info.joints.includes(name)||!Array.isArray(value)||value.length!==3||!value.every(Number.isFinite))
      throw new AssetError(actor.asset,'invalid joint '+name)
  for (const [name, color] of Object.entries(actor.colors ?? {})) {
    if (!info.materials.includes(name) || !Number.isInteger(color) || color < 0 || color > 0xffffff)
      throw new AssetError(actor.asset, 'invalid material override ' + name)
  }
}

function resources(root: Object3D, cloned=false) {
  const materials = new Set<Material>(), textures = new Set<Texture>()
  const meshes: Mesh[] = [], bones: Bone[] = []
  const skins = new Set<Skeleton>()
  root.traverse(o => {
    if (o instanceof Bone) bones.push(o)
    if (o instanceof Mesh) {
      meshes.push(o)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m)
    }
  })
  if(cloned)shareActorSkins(meshes)
  for(const mesh of meshes)if(mesh instanceof SkinnedMesh)skins.add(mesh.skeleton)
  for (const material of materials) {
    for (const v of Object.values(material)) if (v instanceof Texture) textures.add(v)
  }
  return { meshes, bones, skins, materials, textures }
}

function release(model: GLTF, close: boolean) {
  for (const scene of model.scenes) {
    const res = resources(scene)
    for (const mesh of res.meshes) mesh.geometry.dispose()
    for (const material of res.materials) material.dispose()
    for (const skin of res.skins) skin.dispose()
    for (const texture of res.textures) {
      texture.dispose()
      if (close) texture.image?.close?.()
    }
  }
}

// Native image decode cannot be interrupted. Relinquish the ID immediately
// and dispose the old parse if it eventually succeeds after a cancellation.
function parseModel(start: () => Promise<GLTF>, signal: AbortSignal) {
  return new Promise<GLTF>((resolve, reject) => {
    const cancel = () => reject(new DOMException('Cancelled GLB decode', 'AbortError'))
    signal.addEventListener('abort', cancel, {once:true})
    start().then(model => {
      signal.removeEventListener('abort', cancel)
      if (signal.aborted) release(model,true)
      else resolve(model)
    }, error => {
      signal.removeEventListener('abort', cancel)
      reject(error)
    })
  })
}

interface Asset {
  animatedMaterial?:boolean
  pool?: ActorMaterialPool
  model: GLTF
  info: AssetInfo
  clone: (source: Object3D) => Object3D
}

// SkeletonUtils clones the same skin once per mesh. Three.js updates and
// uploads a palette once per skeleton per frame. Reuse it only for identical
// ordered bones and inverse binds inside this freshly cloned actor.
export function shareActorSkins(meshes:readonly Mesh[]){
  const palettes=new Map<Skeleton['boneInverses'],Skeleton>()
  for(const mesh of meshes){
    if(!(mesh instanceof SkinnedMesh))continue
    const skin=mesh.skeleton
    const shared=palettes.get(skin.boneInverses)
    if(!shared)palettes.set(skin.boneInverses,skin)
    else if(shared!==skin&&shared.bones.length===skin.bones.length&&
      shared.bones.every((bone,i)=>bone===skin.bones[i])){
      mesh.skeleton=shared
    }
  }
}

// A cached batch can draw a previously sampled pose without evaluating
// every copy of the same clip. Traversals, new samples and public reads
// always resolve the current action before inspecting the rig.
class ActorRoot extends Group {
  pending?:AnimationMixer
  resolvePose(){
    if(this.pending){
      this.pending.update(0)
      this.pending=undefined
    }
  }
  override updateMatrixWorld(force?:boolean){
    this.resolvePose()
    super.updateMatrixWorld(force)
  }
}

function instantiate(asset: Asset, scene: Scene, studio: boolean, cachePoses:boolean,batch:boolean) {
  const root = asset.clone(asset.model.scene)
  const parent = new ActorRoot()
  parent.add(root)
  const mixer = new AnimationMixer(root)
  const actions = new Map<string, AnimationAction>()
  const { meshes, bones, skins } = resources(root,true)
  if(cachePoses)for(const skin of skins)cacheSkinUpdates(skin)
  let held:Motion|undefined
  let simpleClip:string|undefined
  const byName=new Map(bones.map(b=>[b.name,b]))
  const firstSkin=meshes.findIndex(m=>m instanceof SkinnedMesh)
  const morphs=meshes.filter(m=>m.morphTargetInfluences && m.morphTargetDictionary)
  const restore: Array<()=>void>=[]
  // Disable rest-pose culling before studio hair clones inherit the mesh flags.
  for(const mesh of meshes)if(mesh instanceof SkinnedMesh)mesh.frustumCulled=false
  let portrait:ReturnType<typeof portraitBinding>|undefined
  const materials=bindActorMaterials(meshes,studio,asset.pool)
  scene.add(parent)
  let bounds: AnimatedBounds | undefined
  let helper: SkeletonHelper | undefined
  let order: readonly string[] = []
  function register(name: string) {
    let action = actions.get(name)
    if (!action) {
      action = mixer.clipAction(asset.model.animations.find(c => c.name === name)!)
      actions.set(name, action)
    }
    action.play()
    action.paused = true
    return action
  }
  function configure(names: readonly string[]) {
    if (names.length === order.length && names.every((name,i) => name === order[i])) return
    // Three blends quaternions in activation order. Reuse cached bindings,
    // restoring the original pose before reactivating in authored order.
    mixer.stopAllAction()
    order = [...names]
    for (const name of names) register(name)
  }
  function apply(motion: Motion, weight: number) {
    const action = register(motion.clip)
    action.time = clipTime(motion,action.getClip().duration)
    action.setEffectiveWeight(weight)
  }
  return {
    asset,morphs,
    update(actor: Actor3D, revision?: number, contributor=false) {
      parent.userData.actorId=actor.id
      parent.matrixAutoUpdate=true
      parent.position.set(...(actor.position ?? zero))
      parent.rotation.set(...(actor.rotation ?? zero))
      parent.scale.setScalar(actor.scale ?? 1)
      const simple=batch&&actor.motion&&!actor.clipOrder&&!actor.blend&&!actor.motions&&!actor.clipLayers&&
        !actor.jointOffsets&&!actor.morphs&&!actor.morphOffsets&&!actor.localPose&&!actor.colors&&
        !actor.shader&&!actor.portrait&&!portrait&&!actor.showSkeleton&&!actor.animatedBounds&&!bounds&&!actor.attachedTo&&
        !asset.animatedMaterial&&!contributor&&actor.castShadow===undefined&&actor.receiveShadow===undefined
      if(simple&&simpleClip===actor.motion!.clip&&!cachePoses){
        const action=actions.get(simpleClip)!
        action.time=clipTime(actor.motion!,action.getClip().duration)
        parent.pending=mixer
        return
      }
      parent.resolvePose()
      simpleClip=undefined
      if (actor.showSkeleton && !helper) {
        helper = new SkeletonHelper(root)
        helper.setColors(new Color(0x61ffdf), new Color(0xffc468))
        helper.frustumCulled = false
        helper.renderOrder = 100
        scene.add(helper)
      }
      if (helper) helper.visible = !!actor.showSkeleton
      for (const mesh of meshes) {
        mesh.castShadow = actor.castShadow ?? true
        mesh.receiveShadow = actor.receiveShadow ?? true
      }
      portrait?.reset()
      materials.update(actor.colors,contributor)
      if(actor.portrait){
        portrait??=portraitBinding(meshes)
        portrait.apply(actor.portrait)
      }else if(portrait){portrait.dispose();portrait=undefined}
      // Restore the previous sample before the mixer reads any properties.
      for(let i=restore.length-1;i>=0;i--)restore[i]()
      restore.length=0
      if (actor.clipOrder) configure(actor.clipOrder)
      // Snapshot scalar inputs so in-place changes invalidate the sample. Layers,
      // additive offsets, bindings and morph adjustments always use the full path.
      const single=cachePoses&&!actor.clipOrder&&!actor.blend&&!actor.motions&&!actor.clipLayers&&
        !actor.jointOffsets&&!actor.morphs&&!actor.morphOffsets&&!actor.localPose?actor.motion:undefined
      if(!single||!held||single.clip!==held.clip||single.seconds!==held.seconds||single.loop!==held.loop){
        held=undefined
        // Each sample is absolute. No accumulated mixer time or fade history.
        for (const action of actions.values()) action.setEffectiveWeight(0)
        if (actor.motions) for (const motion of actor.motions) apply(motion, motion.weight)
        else {
          if (actor.motion) apply(actor.motion, 1 - (actor.blend?.weight ?? 0))
          if (actor.blend) apply(actor.blend, actor.blend.weight)
        }
        mixer.update(0)
        if(single)held={clip:single.clip,seconds:single.seconds,loop:single.loop}
      }
      if(actor.clipLayers?.length)applyLayers(actor,asset.info,byName,restore)
      const overrides=actor.morphs??{},offsets=actor.morphOffsets??{}
      for(const name of new Set([...Object.keys(overrides),...Object.keys(offsets)]))for(const mesh of morphs){
        const i=mesh.morphTargetDictionary![name]
        if(!Number.isInteger(i))continue
        const weights=mesh.morphTargetInfluences!,previous=weights[i]
        restore.push(()=>{weights[i]=previous})
        weights[i]=Math.min(1,Math.max(-1,(overrides[name]??previous)+(offsets[name]??0)))
      }
      if(actor.localPose){
        const {joints,translations,rotations}=actor.localPose
        const delta=new Vector3(),rotation=new Quaternion()
        joints.forEach((name,i)=>{
          const bone=byName.get(name)!
          const pos=bone.position.clone(),rot=bone.quaternion.clone()
          restore.push(()=>{bone.position.copy(pos);bone.quaternion.copy(rot)})
          bone.position.add(delta.fromArray(translations,i*3))
          bone.quaternion.multiply(rotation.fromArray(rotations,i*4)).normalize()
        })
      }
      for(const [name,angles] of Object.entries(actor.jointOffsets??{})){
        const bone=byName.get(name)!
        const previous=bone.quaternion.clone()
        restore.push(()=>bone.quaternion.copy(previous))
        bone.rotateX(angles[0]);bone.rotateY(angles[1]);bone.rotateZ(angles[2])
      }
      if(actor.animatedBounds || bounds){
        bounds ??= new AnimatedBounds(parent)
        bounds.update(actor.shader?.offset?undefined:actor.animatedBounds,revision)
      }
      for(const mesh of meshes)bindGraph(scene,mesh,actor.shader)
      if(simple)simpleClip=actor.motion!.clip
    },
    joint(name:string) {
      parent.resolvePose()
      const joint=byName.get(name)
      if(!joint)throw new RangeError('Missing attachment joint '+name)
      joint.updateWorldMatrix(true,false)
      return joint
    },
    follow(joint:Bone) {
      // Keep resource ownership separate. Reparenting a borrowed mesh to
      // a bone would make it part of the host's traversal during disposal.
      parent.updateMatrix()
      parent.matrix.premultiply(joint.matrixWorld)
      parent.matrixAutoUpdate=false
    },
    readPose(mesh=firstSkin,into?:PoseSample3D) {
      parent.updateMatrixWorld(true)
      return samplePose(asset.info.id,mesh,meshes[mesh],into)
    },
    readGeometry(mesh:number,into?:GeometrySample3D) {
      parent.updateMatrixWorld(true)
      return sampleGeometry(asset.info.id,mesh,meshes[mesh],into)
    },
    joints(): Record<string, Vec3> {
      parent.updateMatrixWorld(true)
      return Object.fromEntries(bones.map(b => [b.name, new Vector3().setFromMatrixPosition(b.matrixWorld).toArray()]))
    },
    dispose(retiring?:Array<()=>void>) {
      helper?.removeFromParent()
      helper?.dispose()
      parent.removeFromParent()
      mixer.stopAllAction()
      mixer.uncacheRoot(root)
      for(const mesh of meshes)bindGraph(scene,mesh)
      if(retiring){
        if(portrait)retiring.push(portrait.dispose)
        retiring.push(materials.dispose)
      }else{
        portrait?.dispose()
        materials.dispose()
      }
      for (const s of skins) s.dispose()
    }
  }
}

const zero = [0, 0, 0] as const
export class Cast {
  private readonly assets = new Map<string, Asset>()
  private readonly pending = new Map<string, AbortController>()
  private readonly actors = new Map<string, ReturnType<typeof instantiate>>()
  // Keep the last material reference alive until the successor has acquired
  // its Three.js programs. Detach actors and release their skeletons immediately.
  private readonly retiring?:Array<()=>void>
  releaseRetired(){
    if(!this.retiring?.length)return
    for(const release of this.retiring)release()
    this.retiring.length=0
  }
  private readonly shapes?:SmallMorphs
  private readonly batches?:ActorBatches
  constructor(private readonly scene: Scene, private readonly studio: boolean, private readonly shareMaterials=false,
      private readonly cachePoses=false,batch=false,webgl=false) {
    if(webgl)this.retiring=[]
    if(batch)this.batches=new ActorBatches(scene)
    else if(webgl&&!studio)this.shapes=new SmallMorphs(scene)
  }

  async load(id: string, bytes: ArrayBuffer, signal?: AbortSignal): Promise<AssetInfo> {
    if (!id || this.pending.has(id) || this.assets.has(id)) throw new AssetError(id, 'missing or duplicate ID')
    const controller = new AbortController()
    this.pending.set(id, controller)
    const abort = () => controller.abort()
    signal?.addEventListener('abort', abort, { once: true })
    let parsed: GLTF | undefined
    try {
      signal?.throwIfAborted()
      const source = bytes.slice(0)
      preflight(source)
      const [{ GLTFLoader }, { clone }] = await Promise.all([
        import('three/addons/loaders/GLTFLoader.js'), import('three/addons/utils/SkeletonUtils.js')
      ])
      controller.signal.throwIfAborted()
      const manager = new LoadingManager()
      let failed = false
      manager.onError = () => { failed = true }
      parsed = await parseModel(() => new GLTFLoader(manager).parseAsync(source, ''), controller.signal)
      controller.signal.throwIfAborted()
      if (failed) throw Error('texture decode failed')
      const res = resources(parsed.scene)
      if (!res.meshes.length) throw Error('empty scene')
      const names = new Set<string>()
      const clips = parsed.animations.map(c => {
        if (!c.name || names.has(c.name) || !Number.isFinite(c.duration) || c.duration <= 0 || !c.validate())
          throw Error('invalid animation ' + c.name)
        names.add(c.name)
        return Object.freeze({ name: c.name, duration: c.duration })
      })
      const info: AssetInfo = Object.freeze({
        id, clips: Object.freeze(clips), textures: res.textures.size,
        morphs: Object.freeze([...new Set(res.meshes.flatMap(m=>Object.keys(m.morphTargetDictionary??{})))]),
        meshes: Object.freeze(res.meshes.map(m=>Object.freeze({name:m.name,skinned:m instanceof SkinnedMesh,
          vertices:m.geometry.getAttribute('position').count,
          triangles:Math.floor((m.geometry.index?.count??m.geometry.getAttribute('position').count)/3),
          morphs:Object.freeze(Object.keys(m.morphTargetDictionary??{}))}))),
        joints: Object.freeze(res.bones.map(b => b.name)),
        materials: Object.freeze(Array.from(res.materials, m => m.name))
      })
      const animatedMaterial=parsed.animations.some(clip=>clip.tracks.some(t=>t.name.includes('.material')))
      const pool=this.shareMaterials&&!animatedMaterial?new Map():undefined
      registerClips(info,parsed.animations,res.bones)
      this.assets.set(id, { model: parsed, info, clone, pool, animatedMaterial:animatedMaterial })
      return info
    } catch (error) {
      if (parsed) release(parsed, true)
      if (controller.signal.aborted || signal?.aborted) throw new DOMException('Cancelled GLB '+id, 'AbortError')
      throw new AssetError(id, error instanceof Error ? error.message : 'decode failed', error)
    } finally {
      signal?.removeEventListener('abort', abort)
      if (this.pending.get(id) === controller) this.pending.delete(id)
    }
  }

  unload(id: string) {
    this.releaseRetired()
    this.shapes?.dispose()
    this.batches?.dispose()
    this.pending.get(id)?.abort()
    this.pending.delete(id)
    const asset = this.assets.get(id)
    if (!asset) return
    for (const [key, actor] of this.actors) {
      if (actor.asset === asset) {
        actor.dispose()
        this.actors.delete(key)
      }
    }
    releasePool(asset.pool)
    release(asset.model, true)
    forgetClips(asset.info)
    this.assets.delete(id)
  }

  sync(list: readonly Actor3D[],revision?:number,contributors?:ReadonlySet<string>) {
    this.releaseRetired()
    const ids = new Map<string,Actor3D>()
    for (const actor of list) {
      const asset = this.assets.get(actor.asset)
      if (!asset) throw new AssetError(actor.asset, 'not loaded')
      if (!actor.id || ids.has(actor.id)) throw new RangeError('Duplicate or empty actor ID')
      ids.set(actor.id,actor)
      validateActorPose(actor, asset.info)
    }
    for(const actor of list){
      if(!actor.attachedTo)continue
      const target=ids.get(actor.attachedTo.actor)
      const joint=actor.attachedTo.joint
      if(!target||target.attachedTo||!this.assets.get(target.asset)!.info.joints.includes(joint))
        throw new AssetError(actor.asset,'missing or cyclic joint attachment '+joint)
      if(this.assets.get(actor.asset)!.info.joints.length)
        throw new AssetError(actor.asset,'joint attachments require a rigid prop')
    }
    for (const [id, actor] of this.actors) {
      if (!ids.has(id)) { actor.dispose(list.length?this.retiring:undefined); this.actors.delete(id) }
    }
    for (const spec of list) {
      const asset = this.assets.get(spec.asset)!
      let actor = this.actors.get(spec.id)
      if (actor?.asset !== asset) {
        const next = instantiate(asset, this.scene, this.studio, this.cachePoses,!!this.batches)
        actor?.dispose(this.retiring)
        this.actors.set(spec.id, next)
        actor = next
      }
      actor.update(spec,revision,contributors?.has(spec.id))
    }
    if(this.shapes){
      // A reflection probe also draws outside drawActors. Its contributors
      // must use the same native shape arithmetic in both passes.
      const small=!contributors&&list.length<=4&&!list.some(a=>a.shader||a.portrait)
      this.shapes.sync(small?list.flatMap(a=>this.current(a.id).morphs.filter(m=>m instanceof SkinnedMesh)):[])
    }
    this.batches?.sync(contributors?[]:list.filter(a=>!this.assets.get(a.asset)!.animatedMaterial))
    for(const {id,attachedTo} of list)if(attachedTo){
      this.current(id).follow(this.current(attachedTo.actor).joint(attachedTo.joint))
    }
  }

  current(id: string) {
    const instance = this.actors.get(id)
    if (!instance) throw new RangeError('Unknown actor ' + id)
    return instance
  }

  reset(dispose: boolean) {
    this.releaseRetired()
    this.shapes?.dispose()
    this.batches?.dispose()
    for (const controller of this.pending.values()) controller.abort()
    this.pending.clear()
    for (const actor of this.actors.values()) actor.dispose()
    this.actors.clear()
    for (const asset of this.assets.values()) {
      releasePool(asset.pool)
      if(dispose)forgetClips(asset.info)
      release(asset.model, dispose)
    }
    if (dispose) this.assets.clear()
  }
}
