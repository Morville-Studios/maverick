import type {Viewport3D} from './index.js'
import {bounded} from './particles.js'
import {GridPass,gridRenderer} from './runtime-grid.js'

export interface MotionWorkload3D {
  /** Independent [x,y,vx,vy] elements, all in the same coordinate system. */
  state:Float32Array
  steps:number
  dt:number
  acceleration?:readonly [number,number]
  /** Velocity multiplier per tick. */
  drag?:number
  signal?:AbortSignal
}
const pause=()=>new Promise<void>(ok=>setTimeout(ok,0))

/** A non-mutating, fixed-step constant-force integration job. Results preserve input order.
 * Device loss replays the job on CPU from its private snapshot. */
export async function integrateMotion3D(job:MotionWorkload3D,view?:Viewport3D){
  const {steps,dt,drag=1,acceleration:[ax,ay]=[0,0],signal}=job
  signal?.throwIfAborted()
  bounded(steps,1,4096,'integration steps',true)
  bounded(dt,0,1,'timestep')
  bounded(drag,0,1,'drag')
  const n=bounded(job.state.length/4,1,1048576,'state length',true)
  if(!Number.isFinite(ax)||!Number.isFinite(ay)||!job.state.every(Number.isFinite))throw RangeError('Invalid motion job')
  const data=job.state.slice()
  const renderer=gridRenderer(view)
  const w=Math.min(1024,n),h=Math.ceil(n/w)
  if(renderer&&renderer.capabilities.maxTextureSize>=Math.max(w,h)){
    const padded=new Float32Array(w*h*4)
    padded.set(data)
    const pass=new GridPass(renderer,w,h,padded,`
      uniform vec4 params;
      void main(){
        vec4 p=texelFetch(source,ivec2(gl_FragCoord.xy),0);
        p.zw=(p.zw+params.xy*params.z)*params.w;
        p.xy+=p.zw*params.z;
        gl_FragColor=p;
      }`,{params:{value:[ax,ay,dt,drag]}})
    try{
      for(let i=0;i<steps;i++){
        if(i%8===0)await pause()
        signal?.throwIfAborted()
        if(pass.disposed||view?.status!=='ready'||renderer.getContext().isContextLost())break
        pass.step()
        if(i===steps-1){
          const state=pass.read()
          if(!renderer.getContext().isContextLost())return {state:state.slice(0,n*4),backend:'gpu' as const}
        }
      }
    }finally{pass.dispose()}
  }
  const f=Math.fround,x=f(f(ax)*f(dt)),y=f(f(ay)*f(dt)),decay=f(drag),step=f(dt)
  for(let i=0;i<steps;i++){
    if(i%8===0)await pause()
    signal?.throwIfAborted()
    for(let j=0;j<data.length;j+=4){
      data[j+2]=f(data[j+2]+x)*decay
      data[j+3]=f(data[j+3]+y)*decay
      data[j]+=f(data[j+2]*step)
      data[j+1]+=f(data[j+3]*step)
    }
  }
  return {state:data,backend:'cpu' as const}
}
