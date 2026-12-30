type Timer = {TIME_ELAPSED_EXT:number; GPU_DISJOINT_EXT:number}
type Result = {gpuMs:number|null}
type Ticket = {handle:WebGLQuery;timer:Timer}

// Share the query queue per context. Reading GPU_DISJOINT_EXT clears that flag,
// so all outstanding profiler and camera measurements must be invalidated together.
const pending=new WeakMap<WebGL2RenderingContext,Map<WebGLQuery,{owner:GpuTiming;sample:Result}>>()

export class GpuTiming {
  private timer:Timer|null=null
  private readonly queue
  constructor(private gl:WebGL2RenderingContext) {
    this.queue=pending.get(gl)??new Map<WebGLQuery,{owner:GpuTiming;sample:Result}>()
    pending.set(gl,this.queue)
    this.restore()
  }
  get supported(){return !!this.timer}
  restore(){this.timer=this.gl.getExtension('EXT_disjoint_timer_query_webgl2')}
  lost(){this.timer=null;this.queue.clear()}
  dispose(){
    for(const [handle,{owner}] of this.queue){
      if(owner!==this)continue
      this.gl.deleteQuery(handle)
      this.queue.delete(handle)
    }
  }
  poll(){
    const {gl,timer}=this
    if(!timer||!this.queue.size)return
    const invalid=gl.getParameter(timer.GPU_DISJOINT_EXT)
    for(const [handle,{sample}] of this.queue){
      if(!invalid&&!gl.getQueryParameter(handle,gl.QUERY_RESULT_AVAILABLE))continue
      if(!invalid)sample.gpuMs=gl.getQueryParameter(handle,gl.QUERY_RESULT)/1e6
      this.queue.delete(handle)
      gl.deleteQuery(handle)
    }
  }
  begin():Ticket|null {
    const {gl,timer}=this
    this.poll()
    if(!timer||this.queue.size>=4||gl.getQuery(timer.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return null
    const handle=gl.createQuery()
    if(!handle)return null
    gl.beginQuery(timer.TIME_ELAPSED_EXT,handle)
    return {timer,handle}
  }
  end(query:Ticket|null,sample?:Result){
    if(!query||query.timer!==this.timer)return
    this.gl.endQuery(query.timer.TIME_ELAPSED_EXT)
    if(sample)this.queue.set(query.handle,{owner:this,sample})
    else this.gl.deleteQuery(query.handle)
  }
}
