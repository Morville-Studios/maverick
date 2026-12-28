export type FrameStage='simulation'|'animation'|'ai'|'submission'|'background'
export interface FrameObservation {
  hz:number
  intervalMs:number
  /** Exclusive wall-clock attribution. More specific spans mask their parents. */
  spans?:readonly {stage:FrameStage,start:number,end:number}[]
  gpuMs?:number|null
  residentBytes?:number
  budgetBytes?:number
  assetWaitMs?:number
  synchronizationMs?:number
}

const stages:FrameStage[]=['simulation','animation','ai','submission','background']
/** Inspect one fixed interval after capture. CPU and GPU execute concurrently. */
export function inspectFrame(frame:FrameObservation){
  const {hz,intervalMs,spans=[],gpuMs=null,residentBytes,budgetBytes,assetWaitMs,synchronizationMs}=frame
  if(!(hz>0&&Number.isFinite(hz)&&Number.isFinite(1000/hz)&&intervalMs>0&&Number.isFinite(intervalMs))||
    [gpuMs,residentBytes,budgetBytes,assetWaitMs,synchronizationMs].some(n=>n!=null&&(!Number.isFinite(n)||n<0)))
    throw RangeError('Invalid frame observation')
  const events:{time:number,index:number,begin:boolean}[]=[]
  spans.forEach(({stage,start,end},index)=>{
    if(!stages.includes(stage)||!Number.isFinite(start)||!Number.isFinite(end)||start>end)
      throw RangeError('Invalid CPU span')
    if(start<end)events.push({time:start,index,begin:true},{time:end,index,begin:false})
  })
  events.sort((a,b)=>a.time-b.time||Number(a.begin)-Number(b.begin)||
    spans[b.index].end-spans[a.index].end||a.index-b.index)
  const active=new Set<number>()
  const cpu={simulation:0,animation:0,ai:0,submission:0,background:0}
  let previous=0,total=0
  for(const {time,index,begin} of events){
    if(active.size){
      const owner=[...active].at(-1)!
      cpu[spans[owner].stage]+=time-previous
      total+=time-previous
    }
    if(begin)active.add(index)
    else active.delete(index)
    previous=time
  }
  const budgetMs=Math.round(100000/hz)/100
  const evidence:{cause:'cpu'|'gpu'|'memory'|'asset'|'synchronization',measured:number,limit:number,unit:'ms'|'bytes'}[]=[]
  function check(cause:typeof evidence[number]['cause'],measured:number|null|undefined,limit=budgetMs){
    if(measured!=null&&measured>limit)evidence.push({cause,measured,limit,unit:cause==='memory'?'bytes':'ms'})
  }
  check('cpu',total)
  check('gpu',gpuMs)
  if(budgetBytes!==undefined)check('memory',residentBytes,budgetBytes)
  check('asset',assetWaitMs)
  check('synchronization',synchronizationMs)
  return {cpu:events.length?cpu:null,cpuMs:events.length?total:null,gpuMs,budgetMs,
    overrun:intervalMs>budgetMs,evidence,cause:evidence.length>1?'mixed':evidence[0]?.cause??'unknown'}
}
