import type {Material,Texture,WebGLRenderer} from 'three'
import type {CastBatch} from './actor-cast-batch.js'
import {createShapePass} from './actor-shape-pass.js'

const active=new WeakMap<Material,{texture:Texture;start?:number}>()
export function cachedShapes(material:Material){return active.get(material)}

// Key by placement identity. A pose-table slot number can be reassigned
// while a different camera or crowd still refers to an older sample.
export class ShapeWindow {
  private readonly rows=new Map<object,number>()
  private readonly free:number[]=[]
  constructor(capacity:number){
    for(let i=capacity-1;i>=0;i--)this.free.push(i)
  }
  retain(now:Set<object>,previous?:Set<object>){
    for(const [pose,index] of this.rows)if(!now.has(pose)&&!previous?.has(pose)){
      this.rows.delete(pose)
      this.free.push(index)
    }
  }
  slot(pose:object,fill:(index:number)=>void){
    const known=this.rows.get(pose)
    if(known!==undefined)return known
    const next=this.free.pop()
    if(next===undefined)throw Error('Shape capacity exceeded')
    fill(next)
    this.rows.set(pose,next)
    return next
  }
}

export class ActorShapeCache {
  private previous=new Set<object>()
  private older=new Set<object>()
  private pass?:ReturnType<typeof createShapePass>
  private window?:ShapeWindow
  private paired=false
  private disabled=false
  private misses=0
  private owner?:WebGLRenderer
  private lost=()=>this.dispose()

  update(batch:CastBatch,renderer?:WebGLRenderer){
    if(this.disabled)return
    if(!renderer||!batch.ordered||renderer.xr.isPresenting){
      if(this.pass)this.dispose()
      return
    }
    const stride=batch.instances.data.length/batch.count
    const current=new Set<object>()
    let last=0,prior=0
    for(let i=0;i<batch.count;i++){
      const pose=batch.placements[batch.instances.data[i*stride+16]]
      if(this.previous.has(pose))last++
      else if(this.older.has(pose))prior++
      current.add(pose)
    }
    const useful=batch.count*.75
    try{
      // A seek can replace both cohorts. Refill in place until there
      // has been a full reuse window with no useful matches.
      this.misses=last+prior<useful?this.misses+1:0
      if(this.misses){
        if(!this.pass)return
        if(this.misses>2){this.dispose();return}
      }
      if(!this.pass){
        if(renderer.capabilities.maxVertexTextures<4||renderer.capabilities.maxAttributes<16||
          !renderer.extensions.has('EXT_color_buffer_float')){
          this.disabled=true
          return
        }
        this.paired=last<useful
        const capacity=batch.count*(this.paired?2:1)
        this.pass=createShapePass(renderer,batch,capacity)
        if(!this.pass){this.disabled=true;return}
        this.owner=renderer
        renderer.domElement.addEventListener('webglcontextlost',this.lost)
        this.window=new ShapeWindow(capacity)
        for(const [mesh,index] of this.pass.indices){
          if(typeof index!=='number')mesh.geometry.setAttribute('shapeIndex',index)
          active.set(mesh.material,{texture:this.pass.texture,start:typeof index==='number'?index:undefined})
          mesh.material.needsUpdate=true
        }
      }
      const pass=this.pass,window=this.window!
      window.retain(current,this.paired?this.previous:undefined)
      let jobs=0
      for(let i=0;i<batch.count;i++){
        const row=batch.instances.data[i*stride+16]
        const slot=window.slot(batch.placements[row],index=>pass.jobs.setXY(jobs++,row,index))
        batch.transforms.shape(i,slot)
      }
      pass.draw(jobs)
    }catch(error){
      this.dispose()
      this.disabled=true
      console.warn('Maverick shape cache unavailable, using ordinary morphs',error)
    }finally{
      this.older=this.previous
      this.previous=current
    }
  }

  dispose(){
    this.owner?.domElement.removeEventListener('webglcontextlost',this.lost)
    this.owner=undefined
    this.misses=0
    if(this.pass){
      for(const mesh of this.pass.indices.keys()){
        active.delete(mesh.material)
        // A cached Three program retains its old sampler on re-entry.
        mesh.material.dispose()
        mesh.material.needsUpdate=true
        if(mesh.geometry.hasAttribute('shapeIndex')){
          mesh.geometry.deleteAttribute('shapeIndex')
        }
      }
      this.pass.dispose()
    }
    this.window=this.pass=undefined
    this.previous=new Set()
    this.older=new Set()
  }
}
