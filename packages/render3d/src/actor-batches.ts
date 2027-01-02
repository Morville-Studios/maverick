import {drawSmallCast} from './small-morphs.js'
import {sharedOpaqueParts} from './actor-materials.js'
import {viewScope} from './skin-cache.js'
import type {ActorBatchStats3D} from './diagnostics.js'
import {Matrix4,MeshStandardMaterial,SkinnedMesh,type Group,type Camera,type Object3D,type Scene} from 'three'
import type {Actor3D} from './scene.js'
import {submitTransparent} from './actor-transparent.js'
import {CastBatch,compatible,type Part,type Entry} from './actor-cast-batch.js'

const cache=new WeakMap<Scene,ActorBatches>()
export const canBatchActors=(scene:Scene)=>cache.get(scene)?.sharedMaterials===true
export const releaseSharedActors=(scene:Scene)=>cache.get(scene)?.releaseShared()
const identity=new Matrix4()

const observations=new WeakMap<Scene,ActorBatchStats3D>()
type PanelMode='shadows'|'jitter'|'shared'
const panelModes=new WeakMap<Scene,PanelMode>()
/** Scope the policy to one beauty draw, never data passes or XR. */
export function drawPanelActors(scene:Scene,mode:PanelMode,draw:()=>void){
  const previous=panelModes.get(scene)
  panelModes.set(scene,mode)
  try{return draw()}finally{
    if(previous)panelModes.set(scene,previous)
    else panelModes.delete(scene)
  }
}
type ShadowMap=import('three').WebGLRenderer['shadowMap']
// Three builds its visible draw list, then derives the shadow list from the
// same scene. During that traversal only, restore the isolated caster layers.
// No depth shader substitution or approximation of the animated geometry.
function drawWithCasters(shadow:ShadowMap,casters:Map<Part,number>,draw:()=>void){
  const render=shadow.render
  try{
    shadow.render=function(lights,scene,camera){
      for(const [part,mask] of casters)part.layers.mask=mask
      try{render.call(this,lights,scene,camera)}
      finally{for(const part of casters.keys())part.layers.mask=0}
    }
    return draw()
  }finally{shadow.render=render}
}
export function observeBatches(scene:Scene,stats?:ActorBatchStats3D){
  if(stats)observations.set(scene,stats)
  else observations.delete(scene)
}
function fallback(stats:ActorBatchStats3D,reason:keyof ActorBatchStats3D['fallbacks']){
  stats.fallbacks[reason]=(stats.fallbacks[reason]??0)+1
}

/** Opt-in, plain repeated GLBs only. Keep original meshes for inspection and
 * passes that replace materials, including exact ID, depth and motion capture. */
export class ActorBatches {
  #active=new Map<string,CastBatch>()
  #entries=new Map<string,Entry[]>()
  #parts=new WeakMap<Object3D,Part[]>()
  #partial?:ActorBatches
  #list:readonly Actor3D[]=[]
  #filtered=new WeakMap<Object3D,Part[]>()
  constructor(private scene:Scene,readonly sharedMaterials=false,private partial=false){
    if(!partial)cache.set(scene,this)
  }
  shared(){
    if(!this.#partial){
      this.#partial=new ActorBatches(this.scene,true,true)
      this.#partial.sync(this.#list)
    }
    return this.#partial
  }
  sync(list:readonly Actor3D[]){
    this.#list=list
    this.#partial?.sync(list)
    this.#entries.clear()
    const byId=new Map(list.map(a=>[a.id,a]))
    for(const root of this.scene.children){
      const spec=byId.get(root.userData.actorId)
      if(!spec||spec.attachedTo||spec.animatedBounds||spec.showSkeleton||spec.localPose||spec.shader||(!this.partial&&spec.portrait))continue
      let parts=this.#parts.get(root)
      if(!parts){
        const found:Part[]=[]
        let valid=true
        root.traverse(o=>{
          if(o instanceof SkinnedMesh){
            // WebGL2 guarantees sixteen vertex inputs. Reserve ten for the
            // per-instance tint and transforms, falling back for wider layouts.
            if(Object.keys(o.geometry.attributes).length>6)valid=false
            found.push(o)
          }
          else if('isMesh' in o)valid=false
        })
        this.#parts.set(root,parts=valid?found:[])
      }
      if(!parts.length)continue
      // Keep portrait surfaces and sorted transparency on the original rig.
      // The subset has its own cache, never used by plain or data passes.
      if(this.partial){
        const materials=spec.portrait?.materials
        const next=parts.filter(p=>p.material instanceof MeshStandardMaterial&&
          !p.material.transparent&&p.material.depthWrite&&!materials?.[p.material.name])
        if(!next.length)continue
        const prior=this.#filtered.get(root)
        if(prior&&prior.length===next.length&&prior.every((p,i)=>p===next[i]))parts=prior
        else this.#filtered.set(root,parts=next)
      }
      const entries=this.#entries.get(spec.asset)??[]
      entries.push({root,spec,parts})
      this.#entries.set(spec.asset,entries)
    }
    for(const [key,batch] of this.#active){
      const entries=this.#entries.get(key)
      if(!entries||entries.length!==batch.count||entries.some((e,i)=>e.parts!==batch.originals[i])){
        batch.dispose()
        this.#active.delete(key)
      }
    }
  }
  private compactDraw(camera:Camera,draw:()=>void,renderer?:import('three').WebGLRenderer){
    if(!this.#entries.size||this.scene.overrideMaterial||!this.scene.matrixWorld.equals(identity))return false
    const omitted=new Set<Object3D>()
    for(const [id,entries] of this.#entries){
      const batch=this.#active.get(id)
      if(!batch?.ready)return false
      const positions=new Set<string>()
      for(const {root,parts,spec} of entries){
        if(!root.visible||!root.matrixAutoUpdate||spec.colors||!spec.motion||spec.clipOrder||spec.clipLayers||spec.blend||
          spec.morphs||spec.morphOffsets||spec.meshMorphs||spec.jointOffsets||
          root.parent!==this.scene)return false
        // A resident pose bypasses material updates. Recheck the shared opaque
        // receiver before reusing it. The ordinary path handles mixed flags.
        if(parts.some((p,i)=>!p.visible||!(p.material instanceof MeshStandardMaterial)||
          (batch.meshes[i]&&p.receiveShadow!==batch.meshes[i].receiveShadow)))return false
        const position=root.position.toArray().join('/')
        if(positions.has(position))return false
        positions.add(position)
        omitted.add(root)
      }
    }
    const original=this.scene.children,automatic=this.scene.matrixWorldAutoUpdate
    const undo:(()=>void)[]=[]
    try{
      // Draw the original scene with the crowd replaced only during submission.
      // The source rigs stay parented, with their local animation intact for reads.
      const objects=this.scene.children=original.filter(o=>!omitted.has(o))
      camera.updateMatrixWorld()
      this.scene.updateMatrixWorld()
      this.scene.matrixWorldAutoUpdate=false
      const actorsOnly=objects.every(o=>o.children.length===0&&!('material' in o))
      const groups:CastBatch[]=[]
      for(const [id,entries] of this.#entries){
        const batch=this.#active.get(id)!
        if(!batch.prepare(entries,camera,true,renderer)){
          batch.ready=false
          return false
        }
        objects.push(batch.group)
        if(batch.alpha.length)groups.push(batch)
      }
      if(groups.length&&(!actorsOnly||!submitTransparent(groups,camera,objects))){
        for(const [id,entries] of this.#entries)this.#active.get(id)!.submitAlpha(entries,objects,undo)
      }
      const stats=observations.get(this.scene)
      if(stats)for(const entries of this.#entries.values()){
        stats.submissions++
        stats.instances+=entries.length
      }
      draw()
      return true
    }finally{
      this.scene.matrixWorldAutoUpdate=automatic
      this.scene.children=original
      for(const restore of undo)restore()
    }
  }
  draw(camera:Camera,draw:()=>void,compact=false,renderer?:import('three').WebGLRenderer,shadow?:ShadowMap){
    if(compact&&this.compactDraw(camera,draw,renderer))return
    // Capture materials and coincident roots require the original traversal including
    // Three's matrix propagation, sorting and state updates.
    const stats=observations.get(this.scene)
    if(stats&&!this.#entries.size)fallback(stats,'unsupported')
    if(!Array.from(this.#entries.values()).some(entries=>entries.length>=2&&entries.length<=1024&&
      entries.every(e=>e.parts.every(p=>p.material instanceof MeshStandardMaterial))&&
      new Set(entries.map(e=>e.root.position.toArray().join('/'))).size===entries.length)){
      if(stats)for(const entries of this.#entries.values()){
        fallback(stats,entries.length<2||entries.length>1024?'count':
          entries.some(e=>e.parts.some(p=>!(p.material instanceof MeshStandardMaterial)))?'materialOrRig':'coincident')
      }
      return draw()
    }
    const hidden:(()=>void)[]=[],added:Group[]=[]
    const casters=shadow?new Map<Part,number>():undefined
    const automatic=this.scene.matrixWorldAutoUpdate
    try{
      camera.updateMatrixWorld()
      this.scene.updateMatrixWorld()
      this.scene.matrixWorldAutoUpdate=false
      for(const [id,entries] of this.#entries){
        if(entries.length<2||entries.length>1024){if(stats)fallback(stats,'count');continue}
        if(this.partial&&entries.some(e=>e.parts.length!==entries[0].parts.length||
          e.parts.some((p,i)=>p.geometry!==entries[0].parts[i].geometry))){
          if(stats)fallback(stats,'materialOrRig')
          continue
        }
        if(!entries.every(e=>e.root.visible&&compatible(e.parts)&&
          e.parts.every((p,i)=>p.receiveShadow===entries[0].parts[i].receiveShadow))){
          if(stats)fallback(stats,'materialOrRig')
          continue
        }
        // Coincident submissions must retain original per-actor depth tie order.
        const positions=new Set(entries.map(e=>e.root.position.toArray().join('/')))
        if(positions.size!==entries.length){if(stats)fallback(stats,'coincident');continue}
        let batch=this.#active.get(id)
        if(!batch){
          this.#active.set(id,batch=new CastBatch(entries.length,entries,this.partial))
          if(this.partial)for(const mesh of batch.meshes)if(mesh)sharedOpaqueParts.add(mesh)
        }
        batch.ready=false
        batch.prepare(entries,camera,false,undefined,this.partial?viewScope(this.scene):undefined)
        if(casters)for(const {parts} of entries)for(const p of parts)
          if(!p.material.transparent)casters.set(p,p.layers.mask)
        batch.hideSources(entries,hidden)
        batch.ready=!this.partial&&batch.compact&&!batch.packed&&entries.every(({spec:s})=>!s.colors&&s.motion&&!s.morphs&&!s.morphOffsets&&!s.meshMorphs&&
          !s.clipLayers&&!s.clipOrder&&!s.jointOffsets&&!s.blend)
        this.scene.add(batch.group)
        added.push(batch.group)
        if(stats){stats.submissions++;stats.instances+=entries.length}
      }
      return shadow&&casters?.size?drawWithCasters(shadow,casters,draw):draw()
    }finally{
      this.scene.matrixWorldAutoUpdate=automatic
      for(const restore of hidden)restore()
      for(const group of added)group.removeFromParent()
    }
  }
  releaseShared(){
    this.#partial?.dispose()
    this.#partial=undefined
  }
  dispose(){
    this.releaseShared()
    this.#list=[]
    for(const batch of this.#active.values())batch.dispose()
    this.#active.clear()
    this.#entries.clear()
  }
}

export function drawActors(scene:Scene,camera:Camera,renderer:import('three').WebGLRenderer,draw:()=>void,compact=false){
  // Updating a shadow map needs the original casters. A subsequent stereo
  // eye can sample the same map while batching the visible skinned meshes.
  const shadow=renderer.shadowMap
  const updating=shadow.enabled&&(shadow.autoUpdate||shadow.needsUpdate)
  const mode=panelModes.get(scene)
  // Subpixel jitter can expose depth ties between independently drawn parts.
  // Retain original actor ordering for exact shutter samples.
  const batches=mode==='shared'?cache.get(scene)?.shared():mode!=='jitter'&&(!updating||mode==='shadows')&&cache.get(scene)
  if(!batches){
    const stats=observations.get(scene)
    if(stats)fallback(stats,!cache.has(scene)?'disabled':mode==='jitter'?'jitter':'shadows')
    return drawSmallCast(scene,draw)
  }
  if(updating)return batches.draw(camera,draw,false,renderer,shadow)
  if(!compact||!renderer.info.autoReset)return batches.draw(camera,draw,compact,renderer)
  // Account for the shape pass and main draw together even without a profiler.
  renderer.info.reset()
  renderer.info.autoReset=false
  try{return batches.draw(camera,draw,compact,renderer)}
  finally{renderer.info.autoReset=true}
}
