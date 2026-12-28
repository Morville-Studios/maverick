import {Vector4, type Camera, type Scene, type WebGLRenderer} from 'three'
import {drawActors} from './actor-batches.js'
import {frameStats, surfaces} from './passes.js'
import {drawGraphs} from './shader-binding.js'
import {checkAbort, initializers} from './shader-ready.js'
import type {Frame3D, PreparationTiming3D, Stats, Viewport3D} from './index.js'

export interface CharacterVariant3D {
  id: string
  /** Full world snapshot including the active actors. Keep stable until settlement. */
  frame: Frame3D
}
export interface CharacterPreparationOptions3D {
  signal?: AbortSignal
  /** LoadingBatch.task progress heartbeat. */
  pulse?: () => void
  progress?: (id:string, completed:number, total:number) => void
}
export interface CharacterPreparationResult3D {
  id:string
  /** WebGPU compiles the first frame asynchronously. Optional hidden draws require WebGL2. */
  mode:'webgl2'|'webgpu-first'|'webgpu-deferred'
  stats?:Stats
  timing?:PreparationTiming3D
  /** Time to submit depth and other draw-only programs before presentation, included in presentationMs. */
  primeMs:number
  /** Programs allocated between completion of priming and submission of the visible frame. */
  presentationPrograms?:number
  totalMs:number
}

// compile() visits materials but leaves shadow depth programs to the first render.
// Exercise the actual world path with an empty output scissor. Offscreen shadow
// maps are populated normally. No extra canvas, color-space switch or readback.
function prime(renderer:WebGLRenderer,scene:Scene,camera:Camera){
  const box=renderer.getScissor(new Vector4()),test=renderer.getScissorTest()
  const clear=renderer.autoClear
  try{
    renderer.autoClear=false
    renderer.setScissor(0,0,0,0)
    renderer.setScissorTest(true)
    drawGraphs(scene,()=>drawActors(scene,camera,renderer,()=>renderer.render(scene,camera)))
  }finally{
    renderer.autoClear=clear
    renderer.setScissor(box)
    renderer.setScissorTest(test)
  }
}

/** One queue per game viewport. The game owns the frames, GLBs and viewport.
 * Await first() before unlocking interaction. Run variants() only in an idle
 * handoff between renders. A new render supersedes an in-flight compile. */
export class CharacterPreparation3D {
  private active?:AbortController
  private closed=false
  private ready=false

  constructor(private readonly view:Viewport3D){}

  async first(frame:Frame3D,options:CharacterPreparationOptions3D={}){
    const [result]=await this.run([{id:'first',frame}],true,options)
    return result
  }

  /** Each optional variant yields a turn before work begins. No frame is presented. */
  variants(variants:readonly CharacterVariant3D[],options:CharacterPreparationOptions3D={}){
    return this.run(variants,false,options)
  }

  cancel(){this.active?.abort()}
  dispose(){
    this.closed=true
    this.ready=false
    this.cancel()
  }

  private async run(variants:readonly CharacterVariant3D[],first:boolean,
    {signal,pulse,progress}:CharacterPreparationOptions3D){
    if(this.closed)throw Error('Character preparation disposed')
    checkAbort(signal)
    if(!first&&!this.ready)throw Error('Prepare the first frame before optional variants')
    const items=variants.slice()
    if(items.some(v=>!v.id?.trim())||new Set(items.map(v=>v.id)).size!==items.length)
      throw RangeError('Invalid or duplicate character variant')
    this.cancel()
    if(first)this.ready=false
    const owner=this.active=new AbortController()
    const stop=()=>owner.abort()
    signal?.addEventListener('abort',stop,{once:true})
    const results:CharacterPreparationResult3D[]=[]
    try{
      for(const item of items){
        if(!first)await new Promise<void>(resolve=>setTimeout(resolve,0))
        checkAbort(owner.signal)
        progress?.(item.id,results.length,items.length)
        pulse?.()
        const result=await this.prepare(item,first,owner.signal)
        checkAbort(owner.signal)
        results.push(result)
        progress?.(item.id,results.length,items.length)
        pulse?.()
        checkAbort(owner.signal)
      }
      if(first)this.ready=true
      return results
    }finally{
      signal?.removeEventListener('abort',stop)
      if(this.active===owner)this.active=undefined
    }
  }

  private async prepare({id,frame}:CharacterVariant3D,first:boolean,signal:AbortSignal){
    checkAbort(signal)
    const started=performance.now(), view=this.view
    const start=initializers.get(view)
    if(!start||view.status!=='ready')throw Error('Viewport unavailable during preparation: '+view.status)
    const renderer=surfaces.get(view)
    const report:CharacterPreparationResult3D={id,mode:'webgl2',primeMs:0,totalMs:0}
    if(!renderer){
      report.mode=first?'webgpu-first':'webgpu-deferred'
      if(first)report.stats=await start(frame,signal)
    }else{
      if(renderer.present)throw Error('Use camera bank prepareFrameAsync for cinematic views')
      let world:Scene,lens:Camera
      report.stats=await start(frame,signal,{
        character:first?'first':'variant',
        check:()=>checkAbort(signal),
        compile(scene,camera){
          world=scene
          lens=camera
          drawGraphs(scene,()=>drawActors(scene,camera,renderer,()=>renderer.compile(scene,camera)))
        },
        present(submit){
          const begin=performance.now()
          prime(renderer,world,lens)
          report.primeMs=performance.now()-begin
          checkAbort(signal)
          if(view.status!=='ready')throw Error('Viewport lost during character preparation')
          if(!first)return frameStats(renderer,view.status,false)
          const before=renderer.info.programs?.length??0
          const stats=submit()
          report.presentationPrograms=Math.max(0,(renderer.info.programs?.length??0)-before)
          return stats
        }
      },{report:t=>{report.timing=t}})
    }
    report.totalMs=performance.now()-started
    return report
  }
}
