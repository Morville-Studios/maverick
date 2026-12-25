import type { FrameDiagnostics, RuntimeDiagnostics } from './RuntimeDiagnostics';

type Sample = ReturnType<FrameDiagnostics['report']>['samples'][number] & {
  sequence?: number; revision: number;
};
type Meter = FrameDiagnostics & {latest(): Readonly<Sample> | undefined};
export interface TraceBudget {
  device: string;
  workload: string;
  minFrames: number;
  frameMs: number;
  submitMs?: number;
  gpuMs?: number;
  maxResidentBytes?: number;
  maxRetainedBytes?: number;
}
export interface TraceStreaming {
  bytes: number; resident: number; loading: number; queued: number;
}
export interface TraceSpan {
  id:string; parent?:string; tick:number; owner:string;
  lane:'worker'|'load'|'render'|'script';
  start:number; end:number; gpuMs?:number|null;
}
interface Entry {
  tick: number;
  intervalMs: number;
  allocatedBytes: number;
  releasedBytes: number;
  liveResources: number;
  streaming?: TraceStreaming;
  memory?: ReturnType<Meter['memory']>;
  render?: Readonly<Sample>;
}
function p95(values: number[]):number|null {
  return values.sort((a,b)=>a-b)[Math.ceil(values.length*.95)-1] ?? null;
}

/** One trace per viewport. Start after warmup. Call record once per presented frame. */
export class RuntimeTrace {
  private readonly baseline;
  private previous;
  private lastSequence?: number;
  private rows: Entry[] = [];
  private written = 0;
  private spans:TraceSpan[]=[];
  private recorded=0;
  /** Times are milliseconds in the caller's common time origin. */
  span(sample:TraceSpan,clockOffset=0){
    const {tick,start,end,id,owner,gpuMs}=sample;
    if(!id||!owner||!Number.isSafeInteger(tick)||tick<0||end<start||
      !Number.isFinite(start+clockOffset)||!Number.isFinite(end+clockOffset)||
      (gpuMs!=null&&(!Number.isFinite(gpuMs)||gpuMs<0)))throw Error('Invalid trace span');
    this.spans[this.recorded++%this.capacity]={...sample,start:start+clockOffset,end:end+clockOffset,gpuMs:gpuMs??null};
  }
  /** Subscribe only for the measured interval. Call the returned function at teardown. */
  observeStalls(minMs:number){
    if(!Number.isFinite(minMs)||minMs<=0)throw RangeError('Invalid threshold');
    return this.diagnostics.observeCosts((owner,start,end,tick)=>{
      if(end-start>=minMs)this.span({id:'cost-'+this.recorded,lane:'script',owner,start,end,tick});
    });
  }
  timeline(){
    const offset=this.recorded%this.capacity;
    const spans=this.recorded>this.capacity?this.spans.slice(offset).concat(this.spans.slice(0,offset)):this.spans;
    return {spans:spans.map(s=>({...s})),dropped:this.recorded-spans.length};
  }
  constructor(private readonly diagnostics: RuntimeDiagnostics, private readonly meter?: Meter,
      private readonly capacity = 3600, private readonly memoryEvery = 60) {
    if (![capacity,memoryEvery].every(n=>Number.isSafeInteger(n)&&n>0) || capacity>100000)
      throw new RangeError('Invalid trace limits');
    this.baseline=diagnostics.snapshot(meter);
    this.previous=diagnostics.allocations();
    this.lastSequence=meter?.latest()?.sequence;
  }

  record(tick:number, intervalMs:number, streaming?:TraceStreaming) {
    if (!Number.isSafeInteger(tick)||tick<0||!Number.isFinite(intervalMs)||intervalMs<0)
      throw new RangeError('Invalid frame time or tick');
    const render=this.meter?.latest();
    if (this.meter && (render?.sequence===undefined||render.sequence===this.lastSequence||render.revision!==tick))
      throw new Error('Expected a new measured frame at tick '+tick);
    const next=this.diagnostics.allocations();
    const row: Entry = {tick,intervalMs,render,liveResources:next.count,
      allocatedBytes:next.acquired-this.previous.acquired,releasedBytes:next.released-this.previous.released};
    if (streaming) {
      const {bytes,resident,loading,queued}=streaming;
      if (![bytes,resident,loading,queued].every(n=>Number.isSafeInteger(n)&&n>=0))
        throw new RangeError('Invalid streaming counters');
      row.streaming={bytes,resident,loading,queued};
    }
    if (this.meter && this.written%this.memoryEvery===0) row.memory=this.meter.memory();
    this.rows[this.written++%this.capacity]=row;
    this.lastSequence=render?.sequence;
    this.previous=next;
  }

  /** Run after the measured scene releases resources and before disposing the viewport. */
  report(profile:TraceBudget) {
    const {device,workload,minFrames,frameMs,submitMs,gpuMs,maxResidentBytes,maxRetainedBytes}=profile;
    if (!device||!workload||!Number.isSafeInteger(minFrames)||minFrames<1||!(frameMs>0)||
      ![frameMs,submitMs,gpuMs,maxResidentBytes,maxRetainedBytes].every(n=>n===undefined||Number.isFinite(n)&&n>=0))
      throw new RangeError('Invalid trace profile');
    this.meter?.latest();
    const start=this.written>this.capacity?this.written%this.capacity:0;
    const frames=structuredClone([...this.rows.slice(start),...this.rows.slice(0,start)]);
    const retained=this.diagnostics.retained(this.baseline,this.meter);
    const submitted=frames.flatMap(f=>f.render?[f.render.submitMs]:[]);
    const gpu=frames.flatMap(f=>f.render?.gpuMs==null?[]:[f.render.gpuMs]);
    const resident=frames.flatMap(f=>f.streaming?[f.streaming.bytes]:[]);
    const peak=resident.length?resident.reduce((a,b)=>Math.max(a,b),0):null;
    const timings={frame:p95(frames.map(f=>f.intervalMs)),submit:p95(submitted),gpu:p95(gpu)};
    const failures:string[]=[];
    if (frames.length<minFrames) failures.push('insufficient frames');
    function check(name:string,value:number|null,limit?:number) {
      if(limit!==undefined && (value===null || value>limit)) failures.push(name+(value===null?' unavailable':' exceeded'));
    }
    check('frame',timings.frame,frameMs);
    check('submit',timings.submit,submitMs);
    check('gpu',timings.gpu,gpuMs);
    check('stream',peak,maxResidentBytes);
    check('retained',retained.bytes,maxRetainedBytes);
    return {version:1,timeline:this.timeline(),coverage:{driverBytes:null,untrackedBytes:null,rendererMemory:'estimate'},profile:{...profile},frames,dropped:this.written-frames.length,
      p95Ms:timings,gpuSamples:gpu.length,peakResidentBytes:peak,retained,failures,
      stalls:frames.filter(f=>f.intervalMs>frameMs).map(f=>f.tick)};
  }
}
