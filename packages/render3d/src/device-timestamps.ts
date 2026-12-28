import type {Viewport3D} from './index.js'

// Three's aggregate resolve can repeat the last result on mapping failure.
// Use only the query pairs that Three actually wrote during a measured draw.
interface Pool {querySet:GPUQuerySet;currentQueryIndex:number;isDisposed:boolean}
interface TimestampBackend {trackTimestamp:boolean;timestampQueryPool:{render?:Pool}}
const clocks=new WeakMap<Viewport3D,()=>ReturnType<typeof series>>()

export function attachDeviceClock(view:Viewport3D,device:GPUDevice,backend:unknown){
  if(!device.features.has('timestamp-query')||!backend||typeof backend!=='object'||
    !('trackTimestamp' in backend)||!('timestampQueryPool' in backend))return
  const source=backend as TimestampBackend
  let lost=false
  device.lost.then(()=>{lost=true;clocks.delete(view)})
  clocks.set(view,()=>series(device,source,()=>lost||view.status!=='ready'))
}

export function deviceClock(view:Viewport3D){return clocks.get(view)?.()}

/** Raw timestamps are nanoseconds. Subtract as integers before narrowing. */
export function decodeDeviceTimes(values:BigUint64Array,ranges:readonly [number,number][]){
  const ms:number[]=[]
  for(const [from,to] of ranges){
    if(from<0||to<=from||to>values.length||from%2||to%2)continue
    let ns=0n
    for(let i=from;i<to;i+=2){
      const first=values[i],last=values[i+1]
      if(!first||last<first){ns=-1n;break}
      ns+=last-first
    }
    // A fully quantized zero cannot establish the cost of the pass group.
    if(ns>0n&&ns<=BigInt(Number.MAX_SAFE_INTEGER))ms.push(Number(ns)/1e6)
  }
  return ms.length>=30?ms:[]
}

function series(device:GPUDevice,backend:TimestampBackend,lost:()=>boolean){
  const ranges:[number,number][]=[]
  const index=()=>backend.timestampQueryPool.render?.currentQueryIndex??0
  const tracking=backend.trackTimestamp
  backend.trackTimestamp=true
  return {
    index,
    record(start:number){ranges.push([start,index()])},
    stop(){backend.trackTimestamp=tracking},
    async resolve(){
      const pool=backend.timestampQueryPool.render
      // The bounded graphics ladder uses at most 6 × 40 frames. Do not
      // expose this pool to game sessions or resolve the same frame twice.
      if(lost()||!pool||pool.isDisposed||!pool.querySet||ranges.length<30)return []
      const count=index(),size=count*8
      if(!count||count>=pool.querySet.count)return []
      let output:GPUBuffer|undefined,staging:GPUBuffer|undefined
      try{
        output=device.createBuffer({size,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC})
        staging=device.createBuffer({size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
        const encoder=device.createCommandEncoder()
        encoder.resolveQuerySet(pool.querySet,0,count,output,0)
        encoder.copyBufferToBuffer(output,0,staging,0,size)
        device.queue.submit([encoder.finish()])
        await staging.mapAsync(GPUMapMode.READ)
        if(lost()||pool.isDisposed)return []
        return decodeDeviceTimes(new BigUint64Array(staging.getMappedRange()),ranges)
      }catch{return []}
      finally{
        if(staging?.mapState==='mapped')staging.unmap()
        staging?.destroy()
        output?.destroy()
      }
    }
  }
}
