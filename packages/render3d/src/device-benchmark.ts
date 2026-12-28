import {createGraphicsSession3D} from './graphics-session.js'
import {FrameProfiler3D,type FrameMeasurement3D} from './diagnostics.js'
import type {Viewport3D} from './index.js'
import {DeviceWorkload3D} from './device-workload.js'
import {deviceClock} from './device-timestamps.js'
import {assessDeviceSample,deviceGrades,deviceMemoryBytes,deviceResources,gradeDevice,
  type DeviceProfile,type DeviceSample,type DeviceScore} from './device-score.js'

export interface DeviceTestOptions {
  signal?:AbortSignal
  progress?:(label:string)=>void
  /** Hard ceiling for the additional typed working set, never above 32 MiB. */
  memoryLimitBytes?:number
}
export interface ScreenTestOptions extends DeviceTestOptions {
  width?:number
  height?:number
  hz?:number
  backend?:'webgl2'|'webgpu'
}

interface Clock {
  request(callback:(ms:number,frame?:unknown)=>void):number
  cancel(id:number):void
  ready(frame?:unknown):boolean
}

/** Shared clock loop. A headset draw must complete within its XR frame callback. */
export async function measureDevice(view:Viewport3D,profile:DeviceProfile,clock:Clock,
  options:DeviceTestOptions):Promise<DeviceScore>{
  const {signal,progress,memoryLimitBytes=32*1024**2}=options
  signal?.throwIfAborted()
  if(!Number.isSafeInteger(memoryLimitBytes)||memoryLimitBytes<0||memoryLimitBytes>32*1024**2)
    throw RangeError('Invalid benchmark memory limit')
  gradeDevice(profile,[])
  const samples:DeviceSample[]=[]
  const workload=new DeviceWorkload3D(view)
  const profiler=profile.backend==='webgl2'?new FrameProfiler3D(view):undefined
  let revision=0
  try{
    for(const resource of deviceResources)for(const grade of deviceGrades){
      signal?.throwIfAborted()
      const bytes=resource==='memory'?deviceMemoryBytes(grade):undefined
      if(bytes!==undefined&&bytes>memoryLimitBytes)break
      progress?.((resource==='cpu'?'CPU':resource==='memory'?'Memory':'Graphics')+' · '+grade)
      signal?.throwIfAborted()
      try{workload.prepare(resource,grade)}
      catch(error){
        if(resource==='memory'&&error instanceof RangeError)break
        throw error
      }
      const framesMs:number[]=[],cpuMs:number[]=[],draws:Readonly<FrameMeasurement3D>[]=[]
      const timer=resource==='graphics'&&profile.backend==='webgpu'?deviceClock(view):undefined
      await new Promise<void>((resolve,reject)=>{
        let warm=8,last:number|undefined,handle:number,done=false
        const timeout=setTimeout(()=>finish(Error('Benchmark frame timeout')),15000)
        const abort=()=>finish(signal?.reason??new Error('Cancelled'))
        function finish(error?:unknown){
          if(done)return
          done=true
          clearTimeout(timeout)
          signal?.removeEventListener('abort',abort)
          clock.cancel(handle)
          if(error!==undefined)reject(error)
          else resolve()
        }
        function step(ms:number,frame?:unknown){
          if(done)return
          try{
            if(!clock.ready(frame)){
              if(last!==undefined)throw Error('Tracking interrupted')
              handle=clock.request(step)
              return
            }
            if(last!==undefined){
              if(ms<=last)throw Error('Invalid presentation clock')
              framesMs.push(ms-last)
              if(framesMs.length===32)return finish()
            }
            const start=performance.now()
            workload.update()
            const cost=performance.now()-start
            const first=timer?.index()
            const stats=profiler?profiler.measure(++revision,()=>workload.draw()):workload.draw()
            if(stats.status!=='ready'||!stats.draws)throw Error('Benchmark scene unavailable')
            if(warm>0)warm--
            else{
              last=ms
              cpuMs.push(cost)
              if(first!==undefined)timer?.record(first)
              const draw=profiler?.latest()
              if(draw)draws.push(draw)
            }
            handle=clock.request(step)
          }catch(error){finish(error)}
        }
        signal?.addEventListener('abort',abort,{once:true})
        try{handle=clock.request(step)}catch(error){finish(error)}
      }).finally(()=>timer?.stop())
      profiler?.latest()
      const gpuMs=timer?await timer.resolve():draws.flatMap(d=>d.gpuMs===null?[]:[d.gpuMs])
      if(view.status==='lost'||view.status==='disposed')throw Error('Benchmark device lost')
      const sample={resource,grade,framesMs,cpuMs,...(gpuMs.length>=30?{gpuMs}:{}),bytes}
      samples.push(sample)
      if(assessDeviceSample(profile,sample)!=='pass')break
    }
    signal?.throwIfAborted()
    return gradeDevice(profile,samples)
  }finally{
    profiler?.dispose()
    workload.dispose()
  }
}

/** The host pauses gameplay and resumes it after this promise settles. */
export async function testDevice3D(options:ScreenTestOptions={}):Promise<DeviceScore>{
  const {width=1920,height=1080,hz=60,backend='webgl2',signal}=options
  signal?.throwIfAborted()
  const profile:DeviceProfile={mode:'pc',width,height,hz,backend}
  gradeDevice(profile,[])
  if(width*height>4096*2160||width>8192||height>8192)throw RangeError('Benchmark resolution too high')
  const host=document.createElement('div')
  const open=(requiredFeatures:string[])=>createGraphicsSession3D(host,{backend,requiredFeatures},signal)
  const session=backend==='webgpu'?await open(['timestamp-query']).catch(()=>{
    signal?.throwIfAborted()
    return open([])
  }):await open([])
  try{
    session.resize(width,height)
    if(session.canvas.width!==width||session.canvas.height!==height||session.info.actual!==backend)
      throw Error('Benchmark settings unavailable')
    return await measureDevice(session.view,profile,{
      request:fn=>requestAnimationFrame(fn),cancel:id=>cancelAnimationFrame(id),
      ready(){
        if(document.hidden)throw Error('Keep this page visible during testing')
        return true
      }
    },options)
  }finally{session.dispose()}
}
