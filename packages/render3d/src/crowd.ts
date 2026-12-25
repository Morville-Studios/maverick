import { projection, detailIndex, validateLimits, type DetailLimits3D, type DetailView3D } from './detail.js'
export { projectedDetail3D, type DetailLimits3D, type DetailView3D } from './detail.js'
import type { Camera, LiveInstance, LiveSkin, Motion, ScreenItem, Vec3 } from './scene.js'
export {CrowdPlanner3D} from './terrain.js'

export type CrowdTier3D = 'full' | 'reduced' | 'impostor'
type RigTier = Exclude<CrowdTier3D, 'impostor'>
export interface CrowdActor3D {
  id: string
  /** Shared mesh and palette identity. Change it when replacing a rig or animation set. */
  skin: string
  /** Column-major transform with translation at the feet. */
  model: Float32Array
  /** World-space bounding sphere centred one radius above the feet. */
  radius: number
  motion: Motion
  /** Keys for independently animated variants, e.g. an individual facial pose. */
  variant?: string
  /** Gameplay owns transitions and clocks, including while off screen. */
  action?: 'strike' | 'defeat'
  physics?: boolean
}
export interface CrowdPose3D {
  skin: string
  tier: RigTier
  variant?: string
  action?: CrowdActor3D['action']
  motion: Motion
}
export interface CrowdOptions3D {
  /** World-space distance thresholds and dead band, in metres. */
  pixels?: DetailLimits3D
  reduceAt: number
  impostorAt: number
  hysteresis: number
  /** Unique new samples and live physics tickets per update. */
  poseBudget: number
  physicsBudget: number
  /** Hard per-view limits including actors sharing cached poses. Omit for legacy behavior. */
  instanceBudget?: number
  spriteBudget?: number
  cacheEntries: number
  reducedFps: number
}
export interface CrowdView3D {
  /** Overlay the actual drawing tiers. Green is full, amber reduced, blue billboard. */
  debugTiers?:boolean
  /** Other required views for conservative detail selection. Render each view separately. */
  otherViews?: readonly DetailView3D[]
  camera: Camera
  /** Logical viewport dimensions for aspect ratio and screen-space impostors. */
  width: number
  height: number
}
type AtlasFrame = Pick<ScreenItem,'crop'> & { image: NonNullable<ScreenItem['image']> }
export interface CrowdResources3D {
  /** In stable submission order. Unused slots receive empty instance arrays. */
  skins: ReadonlyMap<string, Record<RigTier,LiveSkin>>
  /** Return a palette in bind order. Scratch buffers are copied before reuse. */
  sample(pose: CrowdPose3D): Float32Array
  /** Choose an image or atlas frame from the actor's original absolute time. */
  impostor?(actor: CrowdActor3D): AtlasFrame | undefined
}

function validPalette(palette: Float32Array, size?: number) {
  if (!(palette instanceof Float32Array) || !palette.length || palette.length % 16 ||
      (size !== undefined && palette.length !== size) || !palette.every(Number.isFinite))
    throw new RangeError('Invalid crowd palette')
}

export interface BakedCrowdPoses3D {
  data: Float32Array
  width: number
  height: number
  /** Borrowed immutable row, clamped for a non-looping action. */
  at(seconds: number, loop?: boolean): Float32Array
}

/** RGBA float texture rows, four texels per joint. Each row is one baked pose. */
export function bakeCrowdPoses3D(frames: number, fps: number, sample: (seconds:number) => Float32Array): BakedCrowdPoses3D {
  if (!Number.isSafeInteger(frames) || frames < 1 || !Number.isFinite(fps) || fps <= 0)
    throw new RangeError('Invalid baked animation')
  const first = sample(0)
  validPalette(first)
  const stride = first.length
  const data: Float32Array = new Float32Array(frames*stride)
  data.set(first)
  for (let i=1;i<frames;i++) {
    const pose = sample(i/fps)
    validPalette(pose,stride)
    data.set(pose,i*stride)
  }
  return {
    data, width: stride/4, height: frames,
    /** Borrowed immutable row, clamped for a non-looping action. */
    at(seconds: number, loop = true): Float32Array {
      const index = Math.floor(seconds*fps)
      if (!Number.isSafeInteger(index) || seconds < 0) throw new RangeError('Invalid pose time')
      const row = loop ? index%frames : Math.min(frames-1,index)
      return data.subarray(row*stride,(row+1)*stride)
    }
  }
}

interface History {
  tier: CrowdTier3D
  sampled: number
  simulated: number
}

/** Presentation and optional physics scheduling only. Never advances gameplay time. */
export class CrowdDirector3D {
  private readonly config: CrowdOptions3D
  private readonly cache = new Map<string, Float32Array>()
  private history = new Map<string, History>()
  private tick=0

  constructor(options: CrowdOptions3D) {
    const {reduceAt,impostorAt,hysteresis,reducedFps,poseBudget,physicsBudget,cacheEntries} = options
    if (![reduceAt,impostorAt,hysteresis,reducedFps].every(Number.isFinite) || hysteresis<0 ||
        reduceAt<=hysteresis || impostorAt-reduceAt<=2*hysteresis || reducedFps<=0 ||
        ![poseBudget,physicsBudget,cacheEntries,options.instanceBudget??0,options.spriteBudget??0].every(n=>Number.isSafeInteger(n) && n>=0))
      throw new RangeError('Invalid crowd budgets or distances')
    if(options.pixels) validateLimits(options.pixels,2)
    this.config=structuredClone(options)
  }

  reset(): void {
    this.history.clear()
    this.cache.clear()
    this.tick=0
  }

  prepare(actors: readonly CrowdActor3D[], view: CrowdView3D, assets: CrowdResources3D) {
    const project=projection(view)
    const others=this.config.pixels ? (view.otherViews??[]).map(projection) : []
    const tiers:CrowdTier3D[]=['full','reduced','impostor']
    const distances=[this.config.reduceAt,this.config.impostorAt]
    const {poseBudget,physicsBudget,reducedFps,cacheEntries}=this.config
    const next = new Map<string,History>()
    const visible: {actor:CrowdActor3D; state:History; screen:NonNullable<ReturnType<typeof project>>}[]=[]
    const culled: string[]=[], deferred: string[]=[], physics: string[]=[]
    for (const actor of actors) {
      const {id,skin,radius,model,motion}=actor
      if (!id || next.has(id) || !skin || !Number.isFinite(radius) || radius<=0 ||
          !(model instanceof Float32Array) || model.length!==16 || !model.every(Number.isFinite) ||
          !motion.clip || !Number.isFinite(motion.seconds) || motion.seconds<0)
        throw new RangeError('Invalid crowd actor '+id)
      const previous=this.history.get(id)
      const center:Vec3=[model[12],model[13]+radius,model[14]]
      const screen=project(center,radius)
      const state = {tier:previous?.tier ?? 'full',sampled:previous?.sampled ?? 0,simulated:previous?.simulated ?? 0}
      next.set(id,state)
      if (!screen) { culled.push(id); continue }
      let {distance,size}=screen
      for(const projectOther of others){
        const other=projectOther(center,radius)
        if(other){distance=Math.min(distance,other.distance);size=Math.max(size,other.size)}
      }
      state.tier=tiers[detailIndex(distance,size,distances,previous?tiers.indexOf(previous.tier):-1,
        this.config.hysteresis,this.config.pixels)]
      visible.push({actor,state,screen})
    }

    const frame=this.tick+1
    type Candidate = typeof visible[number]
    const prioritize = (key:'sampled'|'simulated') => (a:Candidate,b:Candidate) =>
      Number(!!b.actor.action)-Number(!!a.actor.action) ||
      a.state[key]-b.state[key] || a.screen.distance-b.screen.distance
    for (const {actor,state} of visible.filter(c=>c.actor.physics).sort(prioritize('simulated'))) {
      if (physics.length===physicsBudget) break
      physics.push(actor.id)
      state.simulated=frame
    }
    const instances=new Map<string,Record<RigTier,LiveInstance[]>>()
    const liveGroups: LiveSkin[]=[]
    for (const [id,skins] of assets.skins) {
      const full: LiveInstance[]=[], reduced: LiveInstance[]=[]
      instances.set(id,{full,reduced})
      liveGroups.push({...skins.full,instances:full},{...skins.reduced,instances:reduced})
    }
    const poses=new Map<string,Float32Array>()
    const sprites: {depth:number; item:ScreenItem}[]=[]
    const markers:ScreenItem[]=[]
    let samples=0, shared=0, full=0, reduced=0
    for (const {actor,state,screen} of visible.sort(prioritize('sampled'))) {
      const {skin,action,variant,motion}=actor
      const tier=state.tier
      if (tier!=='impostor' && full+reduced<(this.config.instanceBudget??Infinity)) {
        const rig=assets.skins.get(skin)?.[tier]
        if (!rig) throw new RangeError('Missing '+tier+' crowd skin '+skin)
        const seconds=tier==='reduced' && !action ? Math.floor(motion.seconds*reducedFps)/reducedFps : motion.seconds
        const key=JSON.stringify([skin,tier,variant,action,motion.clip,seconds,motion.loop!==false])
        const baked=!variant && !action && rig.bakedMotion?.clip===motion.clip
          ? rig.bakedMotion.poses.at(seconds,motion.loop!==false)
          : undefined
        let palette=baked ?? poses.get(key) ?? this.cache.get(key)
        if (palette) shared++
        else if (samples<poseBudget) {
          const output=assets.sample({skin,tier,variant,action,motion:{...motion,seconds}})
          validPalette(output,rig.palette.length)
          palette=output.slice()
          samples++
        }
        if (palette) {
          if (palette.length!==rig.palette.length) throw new RangeError('Changed crowd rig without reset')
          if(!baked)poses.set(key,palette)
          instances.get(skin)![tier].push({model:actor.model,palette})
          state.sampled=frame
          if(view.debugTiers)markers.push({x:screen.x-4,y:screen.y-4,width:8,height:8,
            color:tier==='full'?0x30db68:0xffbb33})
          if (tier==='full') full++
          else reduced++
          continue
        }
      }
      // No stale-pose fallback. A host may supply an action-specific billboard
      // even when the current frame's evaluation budget is exhausted.
      if(sprites.length>=(this.config.spriteBudget??Infinity)){deferred.push(actor.id);continue}
      const sprite=assets.impostor?.(actor)
      if (!sprite || screen.depth<=0) { deferred.push(actor.id); continue }
      const {depth,x,y,size}=screen
      if(view.debugTiers)markers.push({x:x-4,y:y-4,width:8,height:8,color:0x3399ff})
      sprites.push({depth,item:{...sprite,x:x-size/2,y:y-size/2,width:size,height:size}})
    }
    for (const [key,palette] of poses) {
      this.cache.delete(key)
      this.cache.set(key,palette)
    }
    while (this.cache.size>cacheEntries) this.cache.delete(this.cache.keys().next().value!)
    this.tick=frame
    this.history=next
    sprites.sort((a,b)=>b.depth-a.depth)
    return {liveGroups, physics, culled, deferred,
      overlay:{width:view.width,height:view.height,items:sprites.map(s=>s.item).concat(markers)},
      stats:{full,reduced,impostors:sprites.length,samples,shared,cached:this.cache.size}}
  }
}
