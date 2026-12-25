export interface DrawIssue {
  kind:'context-lost'|'draw-failed';
  recovery:string;
  cause?:unknown;
  failures:number;
}
interface Retry {
  draw:()=>void;
  done:()=>void;
  cancel:()=>void;
}

/** @internal One mounted view, driven exclusively by its existing Game loop. */
export class DrawRecovery {
  private lost=false;
  private pending?:Retry;
  private failures=0;
  private issue?:DrawIssue;
  private disposed=false;
  constructor(private readonly canvas:HTMLCanvasElement,private readonly discard:()=>void,
    private readonly notify?:(issue:DrawIssue)=>void){
    canvas.addEventListener('webglcontextlost',this.loss);
    canvas.addEventListener('webglcontextrestored',this.restored);
  }
  get diagnostic(){return this.issue;}
  private report(issue:DrawIssue){
    const changed=this.issue?.kind!==issue.kind;
    this.issue=issue;
    if(changed||issue.failures===120){
      if(this.notify){
        try{this.notify(issue);}catch(error){console.error('Maverick draw diagnostic callback failed',error);}
      }
      else console.warn('Maverick',issue.kind,issue.recovery,issue.cause);
    }
  }
  private loss=(event:Event)=>{
    event.preventDefault();
    this.lost=true;
    this.discard();
    this.report({kind:'context-lost',failures:this.failures,
      recovery:'Waiting for WebGL restoration. If the device stays unavailable, check hardware acceleration and remount the view.'});
  };
  private restored=()=>{this.lost=false;this.failures=0;};
  private attempt(draw:()=>void){
    if(this.lost||this.disposed||this.failures>=120)return false;
    try{
      draw();
      if(this.lost)return false;
      this.issue=undefined;this.failures=0;
      return true;
    }catch(cause){
      this.discard();
      this.report({kind:'draw-failed',cause,failures:++this.failures,
        recovery:this.failures<120?'Retrying drawing on the next frame without updating simulation.':
          'Correct the draw error and call game.retryDraw() to resume.'});
      return false;
    }
  }
  draw(draw:()=>void){if(!this.pending)this.attempt(draw);}
  /** Hold managed scene activation and capture until a frame really rendered. */
  submit(draw:()=>void,signal?:AbortSignal){
    if(this.pending||this.disposed||signal?.aborted)return Promise.reject(Error('View unavailable or busy'));
    if(this.attempt(draw))return Promise.resolve();
    return new Promise<void>((resolve,reject)=>{
      const clear=()=>{signal?.removeEventListener('abort',cancel);this.pending=undefined;};
      const cancel=()=>{clear();reject(new DOMException('Draw cancelled','AbortError'));};
      this.pending={draw,cancel,done:()=>{clear();resolve();}};
      signal?.addEventListener('abort',cancel,{once:true});
      if(this.disposed||signal?.aborted)cancel();
    });
  }
  /** Return true when this tick belongs to recovery. */
  resume(redraw:()=>void){
    if(!this.issue&&!this.pending)return false;
    const queued=this.pending;
    if(this.attempt(queued?.draw??redraw))queued?.done();
    return true;
  }
  retry(){this.failures=0;}
  cancel(){this.pending?.cancel();}
  dispose(){
    this.disposed=true;this.cancel();
    this.canvas.removeEventListener('webglcontextlost',this.loss);
    this.canvas.removeEventListener('webglcontextrestored',this.restored);
  }
}
