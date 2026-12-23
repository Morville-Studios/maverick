import type {CharacterObstacle3D as Bounds} from './character.js'
import type {Camera} from './scene.js'
import {sub,length,mul} from './rig-math.js'

function valid(b:Bounds){
  return b.min.length===3&&b.max.length===3&&b.min.every((v,k)=>
    Number.isFinite(v)&&Number.isFinite(b.max[k])&&v<=b.max[k])
}

export interface StaticOccluder3D extends Bounds {
  /** True only for a completely filled opaque box. A mesh's outer bounds do not qualify. */
  solidOpaque:boolean
  /** Moving or uncertain blockers cannot reject a draw. */
  moving?:boolean
}

/** Conservative, perspective main-view test, in world metres. Never apply its
 * result to gameplay, shadow maps, reflections, secondary eyes or later frames. */
export function occludedBounds3D(camera:Camera,target:Bounds,blockers:readonly StaticOccluder3D[],
  pass:'main'|'shadow'|'reflection'|'xr'='main'){
  if(!blockers.length||pass!=='main'||camera.kind!=='perspective'||!valid(target))return false
  const eye=camera.position,delta=sub(camera.target,eye),distance=length(delta),near=camera.near??.05
  if(!Number.isFinite(distance)||!distance||!Number.isFinite(near)||near<=0)return false
  const forward=mul(delta,1/distance)
  for(const box of blockers){
    if(box.solidOpaque!==true||box.moving||!valid(box)||box.min.some((v,i)=>box.max[i]-v<.05))continue
    // A blocker crossing the near plane might be clipped.
    let depth=0
    for(let i=0;i<3;i++)depth+=forward[i]*((forward[i]>0?box.min:box.max)[i]-eye[i])
    if(depth<=near+1e-5)continue
    for(let axis=0;axis<3;axis++){
      if(!((eye[axis]<box.min[axis]&&box.max[axis]<target.min[axis])||
        (eye[axis]>box.max[axis]&&box.min[axis]>target.max[axis])))continue
      // Project the entire target through a single interior cross-section.
      // Since both endpoint depths are beyond this plane, the extrema occur
      // at corners. Never combine partial coverage from separate blockers.
      const dz=(box.min[axis]+box.max[axis])*.5-eye[axis]
      let covered=true
      for(const z of [target.min[axis],target.max[axis]]){
        const t=dz/(z-eye[axis])
        if(!(t>0&&t<1))covered=false
        for(let k=0;k<3;k++)if(k!==axis){
          const lo=eye[k]+(target.min[k]-eye[k])*t,hi=eye[k]+(target.max[k]-eye[k])*t
          if(!(lo>box.min[k]+1e-5&&hi<box.max[k]-1e-5))covered=false
        }
      }
      if(covered)return true
    }
  }
  return false
}

function overlaps(a:Bounds,b:Bounds){
  for(let k=0;k<3;k++)if(a.min[k]>b.max[k]||a.max[k]<b.min[k])return false
  return true
}

/** Traverse bounded cells. Large or numerically unsafe ranges use a linear scan. */
function visit(bounds:Bounds,size:number,fn:(key:string)=>void){
  if(!valid(bounds))throw RangeError('Invalid static bounds')
  const cell=(v:number)=>Math.floor(v/size)
  const a=bounds.min.map(cell),b=bounds.max.map(cell)
  if(!a.every(Number.isSafeInteger)||!b.every(Number.isSafeInteger)||
     (b[0]-a[0]+1)*(b[1]-a[1]+1)*(b[2]-a[2]+1)>4096)return false
  for(let x=a[0];x<=b[0];x++)for(let y=a[1];y<=b[1];y++)for(let z=a[2];z<=b[2];z++)fn(x+','+y+','+z)
  return true
}

/** Optional index of immutable world bounds in metres. Rebuild after edits.
 * Query the union of relevant view bounds, or schedule each pass independently.
 * Retain resident assets until replacements are ready. This index owns no GPU resources. */
export class StaticChunks3D<T extends Bounds> {
  private readonly cells=new Map<string,T[]>()
  private readonly large:T[]=[]
  private readonly order=new Map<T,number>()
  private refs=0
  constructor(items:readonly T[],private readonly size=16){
    if(!Number.isFinite(size)||size<=0)throw RangeError('Invalid static cell size')
    for(const item of items){
      if(this.order.has(item))continue
      this.order.set(item,this.order.size)
      if(!visit(item,size,key=>{
        let list=this.cells.get(key)
        if(!list)this.cells.set(key,list=[])
        list.push(item)
        this.refs++
      }))this.large.push(item)
    }
  }

  get stats(){return {cells:this.cells.size,references:this.refs,oversized:this.large.length}}

  /** Preserve submission order even when crossing cell boundaries. */
  query(bounds:Bounds){
    const found=new Set<T>()
    if(!visit(bounds,this.size,key=>{
      const list=this.cells.get(key)
      if(list)for(const item of list)if(overlaps(bounds,item))found.add(item)
    }))return [...this.order.keys()].filter(item=>overlaps(bounds,item))
    for(const item of this.large)if(overlaps(bounds,item))found.add(item)
    return [...found].sort((a,b)=>this.order.get(a)!-this.order.get(b)!)
  }

  /** Host supplies predicted or expanded bounds well before a boundary or camera cut. */
  schedule(current:Bounds,ahead:Bounds){
    const visible=this.query(current),active=new Set(visible)
    return {visible,prefetch:this.query(ahead).filter(item=>!active.has(item))}
  }
}
