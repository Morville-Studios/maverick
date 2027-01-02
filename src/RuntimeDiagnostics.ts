/** Diagnostic labels are independent of renderer ownership. CPU wall times can overlap. */
export type DiagnosticKind = 'update' | 'draw' | 'script' | 'texture' | 'pass';
export interface RuntimeCost {
  kind: DiagnosticKind;
  name: string;
  calls: number;
  failures: number;
  totalMs: number;
  peakMs: number;
}

interface Usage {
  geometryBytes: number;
  textureBytesRGBA8: number;
}

/** Structural subset of FrameProfiler3D. A game with no 3D scene need not import the renderer. */
export interface FrameDiagnostics {
  memory(): Usage;
  report(): { samples: readonly {
    submitMs: number; gpuMs: number | null; passes: number; draws: number;
    textures: number; geometries: number; triangles: number;
  }[] };
}

export interface RuntimeLease {
  tick?:number;
  estimated?:boolean;
  id: number;
  kind: string;
  name: string;
  bytes: number;
}

export interface DiagnosticSnapshot {
  readonly costs: readonly RuntimeCost[];
  readonly untrackedCalls: number;
  readonly live: readonly RuntimeLease[];
  readonly memory?: Usage;
  readonly frame?: ReturnType<FrameDiagnostics['report']>['samples'][number];
}

/**
 * Opt-in per-scene CPU cost table and resource ownership ledger. Entries contain
 * labels and estimates only. No retained callbacks, meshes or GPU objects.
 */
export class RuntimeDiagnostics {
  private readonly costs = new Map<string, RuntimeCost>();
  private readonly live = new Map<number, RuntimeLease>();
  private untrackedCalls = 0;
  private nextId = 0;
  private tick?:number;
  private details?: (owner:string,start:number,end:number,tick:number)=>void;
  /** Tag subsequent measurements and tickets with the current simulation tick. */
  beginTick(tick:number){
    if(!Number.isSafeInteger(tick)||tick<0)throw RangeError('Invalid tick');
    this.tick=tick;
  }
  observeCosts(report:(owner:string,start:number,end:number,tick:number)=>void){
    if(this.details)throw Error('Cost observer already attached');
    this.details=report;
    return ()=>{if(this.details===report)this.details=undefined;};
  }
  private acquired = 0;
  private released = 0;

  /** Cumulative tracked bytes, including resources released between samples. */
  allocations() {
    return { acquired: this.acquired, released: this.released, count: this.live.size };
  }
  constructor(private readonly capacity = 512, private readonly now = () => performance.now()) {
    if (!Number.isSafeInteger(capacity) || capacity < 1) throw new RangeError('Invalid diagnostics capacity');
  }

  private observe(kind: DiagnosticKind, name: string, start: number, failed: boolean,tick?:number) {
    const end=this.now();
    const duration = Math.max(0, end - start);
    if(tick!==undefined)this.details?.(name,start,end,tick);
    const key = kind + '/' + name;
    let row = this.costs.get(key);
    if (!row) {
      if (this.costs.size >= this.capacity) { this.untrackedCalls++; return; }
      row = {kind,name,calls:0,failures:0,totalMs:0,peakMs:0};
      this.costs.set(key,row);
    }
    row.calls++;
    if (failed) row.failures++;
    row.totalMs += duration;
    row.peakMs = Math.max(row.peakMs,duration);
  }

  /** Measure synchronous work. Use FrameProfiler3D for GPU duration. */
  time<T>(kind: DiagnosticKind, name: string, operation: () => T): T {
    const start = this.now(),tick=this.tick;
    let failed = true;
    try { const value = operation(); failed = false; return value; }
    finally { this.observe(kind,name,start,failed,tick); }
  }

  /** Measure wall time through async completion, including waits. */
  async timeAsync<T>(kind: DiagnosticKind, name: string, operation: () => Promise<T>): Promise<T> {
    const start = this.now(),tick=this.tick;
    let failed = true;
    try { const value = await operation(); failed = false; return value; }
    finally { this.observe(kind,name,start,failed,tick); }
  }

  /** Release the returned ticket after the corresponding actual disposal succeeds. */
  acquire(kind: string, name: string, bytes = 0,estimated=false): () => void {
    if (!name || !kind || !Number.isSafeInteger(bytes) || bytes < 0) throw new RangeError('Invalid resource ticket');
    const id = ++this.nextId;
    this.live.set(id,{id,kind,name,bytes,...(this.tick===undefined?{}:{tick:this.tick}),...(estimated?{estimated}: {})});
    this.acquired += bytes;
    return () => { if (this.live.delete(id)) this.released += bytes; };
  }

  snapshot(profiler?: FrameDiagnostics): DiagnosticSnapshot {
    const samples = profiler?.report().samples;
    const last = samples?.length ? samples[samples.length-1] : undefined;
    return {
      costs: Array.from(this.costs.values(), c=>({...c})).sort((a,b)=>b.totalMs-a.totalMs),
      untrackedCalls: this.untrackedCalls,
      live: Array.from(this.live.values(), v=>({...v})),
      memory: profiler ? {...profiler.memory()} : undefined,
      frame: last ? {...last} : undefined,
    };
  }

  /** Count only the mounted games supplied by the host. Never inspect unrelated pages or contexts. */
  static gameActivity(games: Iterable<{readonly IsLoopActive:boolean; readonly Viewport:{readonly Three:{readonly status:string}|null}}>) {
    const unique = new Set(games);
    const views = new Set(Array.from(unique, game=>game.Viewport.Three).filter(view=>view && view.status!=='disposed'));
    return {
      games:unique.size, activeLoops:Array.from(unique).filter(game=>game.IsLoopActive).length,
      mountedContexts:views.size, readyContexts:Array.from(views).filter(view=>view?.status==='ready').length,
    };
  }

  /** Compare the same profiler and scope before acquisition and after teardown. */
  retained(before: DiagnosticSnapshot, profiler?: FrameDiagnostics) {
    const baseline = new Set(before.live.map(item=>item.id));
    const live = Array.from(this.live.values()).filter(item=>!baseline.has(item.id)).map(item=>({...item}));
    const current = profiler?.memory();
    const delta = current && before.memory ? {
      geometryBytes: current.geometryBytes - before.memory.geometryBytes,
      textureBytesRGBA8: current.textureBytesRGBA8 - before.memory.textureBytesRGBA8,
    } : undefined;
    return { live, delta, bytes: live.reduce((n,item)=>n+item.bytes,0) };
  }

  /** Clear timings without hiding live allocations. */
  resetCosts() { this.costs.clear(); this.untrackedCalls = 0; }
}
