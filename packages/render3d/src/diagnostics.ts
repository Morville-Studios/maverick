import {observeBatches} from './actor-batches.js'
import { AdditiveBlending, MeshBasicMaterial, type Mesh, type Texture } from 'three'
import type { Frame3D, Stats, Viewport3D } from './index.js'
import { surfaces, worlds } from './passes.js'

type Timer = {TIME_ELAPSED_EXT:number; GPU_DISJOINT_EXT:number}
type Stage = 'animation'|'fit'|'physics'
/** Count actual group submissions across panels, excluding shader preparation. */
export interface ActorBatchStats3D {
  submissions:number
  instances:number
  fallbacks:Partial<Record<'disabled'|'shadows'|'jitter'|'unsupported'|'count'|'materialOrRig'|'coincident',number>>
}

export interface FrameMeasurement3D extends Stats {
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
  private timer:Timer|null = null
  private readonly pending = new Map<WebGLQuery,FrameMeasurement3D>()
  private readonly history:FrameMeasurement3D[] = []
  private stages:FrameMeasurement3D['stages'] = {}
  private sequence=0
  private disposed=false
  private readonly heat = new MeshBasicMaterial({color:0xff8020,blending:AdditiveBlending,
    opacity:.12,transparent:true,depthWrite:false,depthTest:false,toneMapped:false})

  constructor(private readonly view:Viewport3D, private readonly capacity=120) {
    const renderer=surfaces.get(view), world=worlds.get(view)
    if(!renderer||!world||view.status==='disposed')throw Error('Expected live viewport')
    if(!Number.isInteger(capacity)||capacity<1||capacity>10000)throw RangeError('Invalid sample capacity')
    this.renderer=renderer
    this.gl=renderer.getContext() as WebGL2RenderingContext
    renderer.domElement.addEventListener('webglcontextlost',this.lost)
    renderer.domElement.addEventListener('webglcontextrestored',this.restore)
    this.restore()
    world.leases.add(this)
  }

  private lost=()=>{this.timer=null;this.pending.clear();this.stages={}}
  private restore=()=>{this.timer=this.gl.getExtension('EXT_disjoint_timer_query_webgl2')}

  get capabilities(){
    const c=this.renderer.capabilities
    return {backend:'webgl2' as const,gpuTimer:!!this.timer,maxTextureSize:c.maxTextureSize,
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

  private poll(){
    const {gl,timer}=this
    if(!timer||!this.pending.size)return
    const invalid=gl.getParameter(timer.GPU_DISJOINT_EXT)
    for(const [query,sample] of this.pending){
      if(!invalid&&!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))continue
      if(!invalid)sample.gpuMs=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6
      this.pending.delete(query)
      gl.deleteQuery(query)
    }
  }

  measure(revision:number,draw:()=>Stats,expected=revision,cause?:string):Stats {
    if(this.disposed||this.view.status!=='ready'||active.has(this.view))throw Error('Profiler unavailable')
    if(![revision,expected].every(Number.isSafeInteger))throw RangeError('Invalid pose revision')
    this.poll()
    const {gl,timer,renderer:{info}}=this
    const query=timer&&this.pending.size<4&&!gl.getQuery(timer.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)
      ?gl.createQuery():null
    const reset=info.autoReset,frame=info.render.frame,before=info.programs?.length??0
    let sample:FrameMeasurement3D|undefined
    const scene=worlds.get(this.view)!.scene
    const actorBatches:ActorBatchStats3D={submissions:0,instances:0,fallbacks:{}}
    observeBatches(scene,actorBatches)
    active.add(this.view)
    try{
      info.autoReset=false
      info.reset()
      if(query&&timer)gl.beginQuery(timer.TIME_ELAPSED_EXT,query)
      const start=performance.now()
      const stats=draw()
      const submitMs=performance.now()-start, programs=info.programs?.length??0
      if(!this.disposed&&stats.status==='ready'){
        sample={...stats,actorBatches,startMs:performance.now()-submitMs,...(cause?{cause}:{}),sequence:++this.sequence,draws:info.render.calls,triangles:info.render.triangles,revision,stale:revision!==expected,stages:this.stages,submitMs,gpuMs:null,
          passes:info.render.frame-frame,programs,newPrograms:Math.max(0,programs-before)}
        this.history.push(sample)
        if(this.history.length>this.capacity)this.history.shift()
      }
      return stats
    }finally{
      observeBatches(scene)
      active.delete(this.view)
      info.autoReset=reset
      this.stages={}
      if(query&&timer&&this.timer===timer){
        gl.endQuery(timer.TIME_ELAPSED_EXT)
        if(sample&&!this.disposed)this.pending.set(query,sample)
        else gl.deleteQuery(query)
      }
    }
  }

  /** Borrow the last sample until copied. A pending GPU time can resolve on a later poll. */
  latest(){
    this.poll()
    return this.history.at(-1) as Readonly<FrameMeasurement3D>|undefined
  }

  report(){
    this.poll()
    const samples=structuredClone(this.history)
    const cpu=samples.map(s=>s.submitMs).sort((a,b)=>a-b)
    return {samples,stale:samples.filter(s=>s.stale).length,
      p50Ms:cpu[Math.ceil(cpu.length*.5)-1]??null,p95Ms:cpu[Math.ceil(cpu.length*.95)-1]??null}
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
    this.renderer.domElement.removeEventListener('webglcontextlost',this.lost)
    this.renderer.domElement.removeEventListener('webglcontextrestored',this.restore)
    for(const q of this.pending.keys())this.gl.deleteQuery(q)
    this.pending.clear()
    this.heat.dispose()
    worlds.get(this.view)?.leases.delete(this)
  }
}
