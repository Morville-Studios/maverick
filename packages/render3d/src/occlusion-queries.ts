import {BoxGeometry,DoubleSide,Mesh,MeshBasicMaterial,Scene,type Camera as Lens} from 'three'
import {afterWorld,surfaces,worlds} from './passes.js'
import {validateVisibilityBounds,type VisibilityBound3D} from './occlusion.js'
import type {Viewport3D} from './index.js'
import type {Frame3D,Camera} from './scene.js'
import {dot,sub,uprightBasis} from './rig-math.js'

type Probe={query:WebGLQuery,key:string}

/** Nonblocking visibility for a single WebGL2 world view. Render opaque
 * occluders every frame. Bump revision on any depth change unrelated to the
 * camera or tested bound. Unknown or outdated results always draw. */
export class OcclusionQueries3D {
  private readonly renderer
  private readonly gl:WebGL2RenderingContext
  private readonly scene=new Scene()
  private readonly proxy=new Mesh(new BoxGeometry(),new MeshBasicMaterial({
    side:DoubleSide,colorWrite:false,depthWrite:false,toneMapped:false
  }))
  private readonly pending=new Map<string,Probe>()
  private readonly hidden=new Map<string,string>()
  private disposed=false
  constructor(private readonly view:Viewport3D,private readonly capacity=256){
    const renderer=surfaces.get(view)
    if(!renderer||view.status==='disposed')throw Error('Expected a live WebGL2 viewport')
    if(!Number.isSafeInteger(capacity)||capacity<1||capacity>4096)throw RangeError('Invalid query capacity')
    this.renderer=renderer
    this.gl=renderer.getContext() as WebGL2RenderingContext
    this.proxy.frustumCulled=false
    this.scene.add(this.proxy)
    renderer.domElement.addEventListener('webglcontextlost',this.reset)
    worlds.get(view)!.leases.add(this)
  }
  private reset=()=>{
    for(const {query} of this.pending.values())this.gl.deleteQuery(query)
    this.pending.clear()
    this.hidden.clear()
  }
  private key(camera:Camera,b:VisibilityBound3D,revision:number){
    const gl=this.gl
    return JSON.stringify([revision,gl.drawingBufferWidth,gl.drawingBufferHeight,
      camera.kind,camera.position,camera.target,camera.near,camera.far,
      camera.kind==='perspective'?camera.fov:camera.height,b.center,b.radius])
  }
  private check(bounds:readonly VisibilityBound3D[],revision:number){
    if(this.disposed)throw Error('Occlusion queries disposed')
    if(!Number.isSafeInteger(revision)||bounds.length>this.capacity)throw RangeError('Invalid visibility request')
    validateVisibilityBounds(bounds)
  }
  /** A null result is still pending. Poll in the next browser frame. */
  result(camera:Camera,bound:VisibilityBound3D,revision:number):boolean|null{
    this.check([bound],revision)
    if(this.view.status!=='ready')return null
    const key=this.key(camera,bound,revision)
    if(this.hidden.get(bound.id)===key)return false
    const probe=this.pending.get(bound.id),gl=this.gl
    if(!probe||probe.key!==key||!gl.getQueryParameter(probe.query,gl.QUERY_RESULT_AVAILABLE))return null
    const visible=gl.getQueryParameter(probe.query,gl.QUERY_RESULT)
    if(visible==null||gl.isContextLost())return null
    if(!visible)this.hidden.set(bound.id,key)
    return !!visible
  }
  visible<T extends VisibilityBound3D>(camera:Camera,bounds:readonly T[],revision:number):T[]{
    this.check(bounds,revision)
    return bounds.filter(b=>this.result(camera,b,revision)!==false)
  }
  /** Replaces view.render for this frame. Supply every candidate bound,
   * including hidden objects omitted from the frame's draw list. */
  render(frame:Frame3D,bounds:readonly VisibilityBound3D[],revision:number){
    this.check(bounds,revision)
    const renderer=this.renderer,gl=this.gl
    if(renderer.present||afterWorld.has(renderer))throw Error('Expected a single world pass')
    const ids=new Set(bounds.map(b=>b.id))
    for(const [id,{query}] of this.pending)if(!ids.has(id)){
      gl.deleteQuery(query)
      this.pending.delete(id)
      this.hidden.delete(id)
    }
    afterWorld.set(renderer,camera=>this.probe(camera,frame.camera,bounds,revision))
    try{return this.view.render(frame)}
    finally{afterWorld.delete(renderer)}
  }
  private probe(lens:Lens,camera:Camera,bounds:readonly VisibilityBound3D[],revision:number){
    const gl=this.gl,renderer=this.renderer,target=gl.ANY_SAMPLES_PASSED_CONSERVATIVE
    const clear=renderer.autoClear,reset=renderer.info.autoReset
    const {forward}=uprightBasis(sub(camera.target,camera.position))
    renderer.autoClear=false
    renderer.info.autoReset=false
    try{
      for(const b of bounds){
        const key=this.key(camera,b,revision),old=this.pending.get(b.id)
        if(old?.key===key)continue
        if(old)gl.deleteQuery(old.query)
        this.pending.delete(b.id)
        this.hidden.delete(b.id)
        // Clipping the front of a box can incorrectly hide its contents.
        if(!b.radius||dot(sub(b.center,camera.position),forward)<=
          (camera.near??.05)+Math.sqrt(3)*b.radius)continue
        const query=gl.createQuery()
        if(!query)continue
        this.proxy.position.set(...b.center)
        this.proxy.scale.setScalar(2*b.radius)
        try{
          gl.beginQuery(target,query)
          try{renderer.render(this.scene,lens)}
          finally{gl.endQuery(target)}
          this.pending.set(b.id,{key,query})
        }catch(error){gl.deleteQuery(query);throw error}
      }
    }finally{
      renderer.autoClear=clear
      renderer.info.autoReset=reset
    }
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    this.reset()
    this.renderer.domElement.removeEventListener('webglcontextlost',this.reset)
    this.proxy.geometry.dispose()
    this.proxy.material.dispose()
    worlds.get(this.view)?.leases.delete(this)
  }
}
