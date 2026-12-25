import {acquireDevice} from './gpu-device.js'

export type Storage3D=Float32Array|Uint32Array|Int32Array
export interface Dispatch3D {
  id:string
  after?:readonly string[]
  /** Group zero storage buffers in binding order. One entry point called main. */
  bindings:readonly string[]
  shader:string
  groups:number
  repeat?:number
  cpu?:(buffers:Readonly<Record<string,Storage3D>>,iteration:number)=>void
}
export interface ComputePlan3D {
  storage:Readonly<Record<string,Storage3D>>
  passes:readonly Dispatch3D[]
  read:readonly string[]
}
function schedule(plan:ComputePlan3D,limit:number){
  const passes=new Map(plan.passes.map(p=>[p.id,p]))
  if(passes.size!==plan.passes.length)throw Error('Duplicate compute pass')
  const sorted:Dispatch3D[]=[],pending=new Set<string>(),done=new Set<string>()
  const visit=(id:string)=>{
    if(done.has(id))return
    const p=passes.get(id)
    if(!p||pending.has(id))throw Error('Missing or cyclic compute dependency '+id)
    pending.add(id)
    p.after?.forEach(visit)
    pending.delete(id)
    if(!Number.isSafeInteger(p.groups)||p.groups<1||p.groups>65535||
      !Number.isSafeInteger(p.repeat??1)||(p.repeat??1)<1||(p.repeat??1)>65535)throw RangeError('Invalid dispatch count')
    if(new Set(p.bindings).size!==p.bindings.length)throw Error('Duplicate storage binding')
    done.add(id);sorted.push(p)
  }
  for(const id of passes.keys())visit(id)
  let bytes=0
  for(const [id,data] of Object.entries(plan.storage)){
    if(!id||!(data instanceof Float32Array||data instanceof Int32Array||data instanceof Uint32Array)||!data.length)
      throw TypeError('Expected nonempty 32-bit storage')
    bytes+=data.byteLength
  }
  for(const id of [...plan.read,...sorted.flatMap(p=>p.bindings)])
    if(!Object.hasOwn(plan.storage,id))throw Error('Missing storage '+id)
  const read=[...new Set(plan.read)]
  for(const id of read)bytes+=plan.storage[id].byteLength
  if(bytes>limit)throw RangeError('Compute storage budget exceeded')
  return {sorted,read,bytes}
}

/** Inputs stay caller-owned. Each run starts from a snapshot and returns owned typed arrays. */
export async function createCompute3D(options:{backend?:'auto'|'cpu'|'webgpu',maxBytes?:number,signal?:AbortSignal}={}){
  const limit=options.maxBytes??128*1024*1024
  if(!Number.isSafeInteger(limit)||limit<1)throw RangeError('Invalid storage budget')
  let device:GPUDevice|undefined,reason:string|undefined,disposed=false,busy=false
  const live=(signal?:AbortSignal)=>{
    signal?.throwIfAborted()
    if(disposed)throw Error('Compute disposed')
  }
  async function acquire(signal?:AbortSignal){
    live(signal)
    if(options.backend==='cpu')return
    try{
      const next=(await acquireDevice([],signal)).device
      if(disposed){next.destroy();throw Error('Compute disposed')}
      device=next;reason=undefined
      next.lost.then(info=>{if(device===next){device=undefined;reason=info.message||'Device lost'}})
    }catch(e){
      live(signal)
      if(options.backend==='webgpu')throw e
      reason=e instanceof Error?e.message:String(e)
    }
  }
  await acquire(options.signal)
  return {
    get backend(){return device?'webgpu' as const:'cpu' as const},
    get reason(){return reason},
    async recover(signal?:AbortSignal){
      live(signal)
      if(busy)throw Error('Compute busy')
      if(!device){busy=true;try{await acquire(signal)}finally{busy=false}}
    },
    dispose(){disposed=true;device?.destroy();device=undefined},
    async run(plan:ComputePlan3D,signal?:AbortSignal){
      live(signal)
      if(busy)throw Error('Compute busy')
      const {sorted,read,bytes}=schedule(plan,limit)
      const storage:Record<string,Storage3D>=Object.fromEntries(Object.entries(plan.storage).map(([k,v])=>[k,v.slice()]))
      const gpu=device
      const owned:GPUBuffer[]=[]
      busy=true
      let scope=false
      try{
        if(!gpu){
          if(options.backend==='webgpu')throw Error('Recover the lost WebGPU device')
          for(const p of sorted){
            if(!p.cpu)throw Error('No CPU fallback for '+p.id)
            for(let i=0;i<(p.repeat??1);i++){live(signal);p.cpu(storage,i)}
          }
        }else{
          gpu.pushErrorScope('validation')
          scope=true
          const allocate=(size:number,usage:number)=>{
            if(size>gpu.limits.maxBufferSize||size>gpu.limits.maxStorageBufferBindingSize)throw RangeError('Device storage limit')
            const b=gpu.createBuffer({size,usage})
            owned.push(b);return b
          }
          const buffers=new Map<string,GPUBuffer>()
          for(const [id,data] of Object.entries(storage)){
            const b=allocate(data.byteLength,GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST)
            buffers.set(id,b)
            gpu.queue.writeBuffer(b,0,data.buffer as ArrayBuffer)
          }
          const encoder=gpu.createCommandEncoder()
          for(const p of sorted){
            if(p.groups>gpu.limits.maxComputeWorkgroupsPerDimension||p.bindings.length>gpu.limits.maxStorageBuffersPerShaderStage)
              throw RangeError('Device dispatch limit')
            const pipeline=await gpu.createComputePipelineAsync({layout:'auto',compute:{
              module:gpu.createShaderModule({code:p.shader}),entryPoint:'main'}})
            live(signal)
            const group=gpu.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:
              p.bindings.map((id,binding)=>({binding,resource:{buffer:buffers.get(id)!}}))})
            const pass=encoder.beginComputePass()
            pass.setPipeline(pipeline);pass.setBindGroup(0,group)
            for(let i=0;i<(p.repeat??1);i++)pass.dispatchWorkgroups(p.groups)
            pass.end()
          }
          const outputs=read.map(id=>{
            const size=storage[id].byteLength
            const b=allocate(size,GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ)
            encoder.copyBufferToBuffer(buffers.get(id)!,0,b,0,size)
            return b
          })
          live(signal)
          gpu.queue.submit([encoder.finish()])
          await Promise.all(outputs.map(async(b,i)=>{
            await b.mapAsync(GPUMapMode.READ)
            new Uint8Array(storage[read[i]].buffer).set(new Uint8Array(b.getMappedRange()))
            b.unmap()
          }))
          if(!outputs.length)await gpu.queue.onSubmittedWorkDone()
          scope=false
          const validation=await gpu.popErrorScope()
          if(validation)throw Error(validation.message)
          if(device!==gpu)throw Error('Compute device lost')
        }
        live(signal)
        return {bytes,output:Object.fromEntries(read.map(id=>[id,storage[id]]))}
      }finally{
        if(scope&&gpu)void gpu.popErrorScope()
        for(const b of owned)b.destroy()
        busy=false
      }
    }
  }
}
