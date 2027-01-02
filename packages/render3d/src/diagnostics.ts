import {countSubmission} from './submission-counters.js'
import {submissions} from './submission.js'
import {observeBatches} from './actor-batches.js'
import { AdditiveBlending, MeshBasicMaterial, type Mesh, type Texture } from 'three'
import type { Frame3D, Stats, Viewport3D } from './index.js'
import { surfaces, worlds } from './passes.js'

import {GpuTiming} from './gpu-timing.js'
import {characterPassCounts} from './character-passes.js'
type Stage = 'animation'|'fit'|'physics'
/** Commands seen inside a synchronous WebGL2 submission. Bytes are base-level
 * RGBA8 equivalents, not driver residency or encoded transfer sizes. */
export interface SubmissionCounters {
  uploads:number
  fullSizeUploads:number
  uploadedBytesRGBA8:number
  unknownDimensions:number
  textureCreates:number
  textureDeletes:number
  framebufferCreates:number
  framebufferDeletes:number
  materialSwitches:number
  programBinds:number
  shaderCompiles:number
  programLinks:number
}

/** Count actual group submissions across panels, excluding shader preparation. */
export interface ActorBatchStats3D {
  submissions:number
  instances:number
  fallbacks:Partial<Record<'disabled'|'shadows'|'jitter'|'unsupported'|'count'|'materialOrRig'|'coincident',number>>
}

export interface FrameMeasurement3D extends Stats {
  /** Null when command observation was requested but unavailable. */
  commands?:SubmissionCounters|null
  screenItems?:number
  inputToSubmitMs?:number
  actorBatches?:ActorBatchStats3D
  sequence?:number
  startMs?:number
  cause?:string
  revision:number
  stale:boolean
  stages:Partial<Record<Stage,number>>
  submitMs:number
  gpuMs:number|null
  passes:number
  programs:number
  newPrograms:number
}

const active = new WeakSet<object>()

/** Attach to an existing viewport. GPU queries never wait for the device. */
export class FrameProfiler3D {
  private readonly renderer
  private readonly gl:WebGL2RenderingContext
  private readonly timing:GpuTiming
  private readonly history:FrameMeasurement3D[] = []
  private stages:FrameMeasurement3D['stages'] = {}
  private sequence=0
  private detachGame?:()=>void
  private inputAt?:number
  private disposed=false
  private readonly heat = new MeshBasicMaterial({color:0xff8020,blending:AdditiveBlending,
    opacity:.12,transparent:true,depthWrite:false,depthTest:false,toneMapped:false})

  constructor(private readonly view:Viewport3D, private readonly capacity=120, private readonly commands=false) {
    const renderer=surfaces.get(view), world=worlds.get(view)
    if(!renderer||!world||view.status==='disposed')throw Error('Expected live viewport')
    if(!Number.isInteger(capacity)||capacity<1||capacity>10000)throw RangeError('Invalid sample capacity')
    this.renderer=renderer
    this.gl=renderer.getContext() as WebGL2RenderingContext
    renderer.domElement.addEventListener('webglcontextlost',this.lost)
    renderer.domElement.addEventListener('webglcontextrestored',this.restore)
    this.timing=new GpuTiming(this.gl)
    const observers=world.observers??=new Set()
    observers.add(this)
  }

  /** Observe managed game flushes without inserting a second loop. */
  observeGame(){
    if(this.disposed||submissions.has(this.view))throw Error('Game observer unavailable')
    const submit=(draw:()=>Stats,items:number)=>{
      const before=this.sequence
      const result=this.measure(before+1,draw)
      if(before!==this.sequence)this.history[this.history.length-1].screenItems=items
      return result
    }
    submissions.set(this.view,submit)
    const detach=()=>{
      if(submissions.get(this.view)===submit)submissions.delete(this.view)
      if(this.detachGame===detach)this.detachGame=undefined
    }
    return this.detachGame=detach
  }

  /** Earliest pending input in performance.now() units. Excludes display scanout. */
  noteInput(at=performance.now()){
    if(this.disposed||!Number.isFinite(at)||at<0||at>performance.now())throw RangeError('Invalid input timestamp')
    this.inputAt=Math.min(this.inputAt??at,at)
  }

  private lost=()=>{this.inputAt=undefined;this.timing.lost();this.stages={}}
  private restore=()=>{this.timing.restore()}

  get capabilities(){
    const c=this.renderer.capabilities
    return {backend:'webgl2' as const,gpuTimer:this.timing.supported,maxTextureSize:c.maxTextureSize,
      maxRenderbufferSize:this.gl.getParameter?.(this.gl.MAX_RENDERBUFFER_SIZE)??null,
      maxCubeSize:c.maxCubemapSize,parallelCompile:!!this.gl.getExtension('KHR_parallel_shader_compile'),
      maxSamples:c.maxSamples,maxAttributes:c.maxAttributes,maxVertexTextures:c.maxVertexTextures,
      floatTargets:!!this.gl.getExtension('EXT_color_buffer_float'),shaderStallMs:null}
  }

  /** Time synchronous host work preceding the next submission. */
  time<T>(stage:Stage,work:()=>T):T {
    if(this.disposed)throw Error('Profiler disposed')
    const start=performance.now()
    try{return work()}finally{this.stages[stage]=(this.stages[stage]??0)+(performance.now()-start)}
  }

  measure(revision:number,draw:()=>Stats,expected=revision,cause?:string):Stats {
    if(this.disposed||this.view.status!=='ready'||active.has(this.view))throw Error('Profiler unavailable')
    if(![revision,expected].every(Number.isSafeInteger))throw RangeError('Invalid pose revision')
    const {info}=this.renderer
    const reset=info.autoReset,frame=info.render.frame,before=info.programs?.length??0
    let sample:FrameMeasurement3D|undefined
    const scene=worlds.get(this.view)!.scene
    const actorBatches:ActorBatchStats3D={submissions:0,instances:0,fallbacks:{}}
    observeBatches(scene,actorBatches)
    active.add(this.view)
    const trace=this.commands?countSubmission(this.renderer):null
    let query:ReturnType<GpuTiming['begin']>=null
    try{
      info.autoReset=false
      info.reset()
      query=this.timing.begin()
      const start=performance.now()
      const stats=draw()
      const submitMs=performance.now()-start, programs=info.programs?.length??0
      if(!this.disposed&&stats.status==='ready'){
        sample={...stats,actorBatches,startMs:performance.now()-submitMs,...(cause?{cause}:{}),sequence:++this.sequence,draws:info.render.calls,triangles:info.render.triangles,revision,stale:revision!==expected,stages:this.stages,submitMs,gpuMs:null,
          passes:info.render.frame-frame,programs,newPrograms:Math.max(0,programs-before)}
        if(this.commands)sample.commands=trace?.counters??null
        if(this.inputAt!==undefined){
          sample.inputToSubmitMs=performance.now()-this.inputAt
          this.inputAt=undefined
        }
        this.history.push(sample)
        if(this.history.length>this.capacity)this.history.shift()
      }
      return stats
    }finally{
      trace?.detach()
      observeBatches(scene)
      active.delete(this.view)
      info.autoReset=reset
      this.stages={}
      this.timing.end(query,this.disposed?undefined:sample)
    }
  }

  /** Borrow the last sample until copied. A pending GPU time can resolve on a later poll. */
  latest(){
    this.timing.poll()
    return this.history.at(-1) as Readonly<FrameMeasurement3D>|undefined
  }

  report(){
    this.timing.poll()
    const samples=structuredClone(this.history)
    const cpu=samples.map(s=>s.submitMs).sort((a,b)=>a-b)
    const gpu=samples.flatMap(s=>s.gpuMs===null?[]:[s.gpuMs]).sort((a,b)=>a-b)
    const inputs=samples.flatMap(s=>s.inputToSubmitMs===undefined?[]:[s.inputToSubmitMs]).sort((a,b)=>a-b)
    const distribution=(values:number[])=>({
      samples:values.length,p50Ms:values[Math.ceil(values.length*.5)-1]??null,
      p95Ms:values[Math.ceil(values.length*.95)-1]??null,p99Ms:values[Math.ceil(values.length*.99)-1]??null
    })
    const {p50Ms,p95Ms,p99Ms}=distribution(cpu)
    return {samples,gpu:distribution(gpu),inputToSubmit:distribution(inputs),stale:samples.filter(s=>s.stale).length,
      p50Ms,p95Ms,p99Ms}
  }

  /** Approximate additive world overdraw. Screen layers are excluded. */
  overdraw(frame:Frame3D):Stats {
    const scene=worlds.get(this.view)?.scene
    if(!scene||this.disposed)throw Error('Profiler unavailable')
    const saved=scene.overrideMaterial
    scene.overrideMaterial=this.heat
    try{return this.view.render({...frame,background:0,screens:[],overlays:[]})}
    finally{scene.overrideMaterial=saved}
  }

  /** Detached lifetime counts for opt-in transmission copies, or null when disabled.
   * Held and pending count original materials separately. No GPU bytes are inferred. */
  characterPasses(){
    return characterPassCounts(this.renderer)
  }

  /** Count shared backing stores once. Texture estimate assumes base-level RGBA8. */
  memory(){
    const scene=worlds.get(this.view)?.scene
    if(!scene||this.disposed)throw Error('Profiler unavailable')
    const buffers=new Set<ArrayBufferLike>(), textures=new Set<Texture>()
    let textureBytesRGBA8=worlds.get(this.view)!.reflection?.colorBytes??0
    scene.traverse(node=>{
      const {geometry,material}=node as Mesh
      if(!geometry||!material)return
      for(const a of [geometry.index,...Object.values(geometry.attributes),...Object.values(geometry.morphAttributes).flat()])
        if(a)buffers.add(a.array.buffer)
      for(const m of Array.isArray(material)?material:[material]){
        for(const value of Object.values(m)){
          const t=value as Texture
          if(!t?.isTexture||textures.has(t)||!t.image?.width||!t.image.height)continue
          textures.add(t)
          textureBytesRGBA8+=t.image.width*t.image.height*4
        }
      }
    })
    return {geometryBytes:[...buffers].reduce((n,b)=>n+b.byteLength,0),textureBytesRGBA8}
  }

  dispose(){
    if(this.disposed)return
    this.disposed=true
    this.detachGame?.()
    this.renderer.domElement.removeEventListener('webglcontextlost',this.lost)
    this.renderer.domElement.removeEventListener('webglcontextrestored',this.restore)
    this.timing.dispose()
    this.heat.dispose()
    worlds.get(this.view)?.observers?.delete(this)
  }
}
