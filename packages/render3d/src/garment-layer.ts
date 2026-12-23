import {FoldPatch} from './garment-fold.js'
import {GarmentBounds,type Face,finitePositions} from './garment-bounds.js'
import type {PointBuffer3D,TriangleIndices3D} from './contact-surface.js'
import {Vector3,Ray,Triangle} from 'three'

export interface GarmentLayerOptions3D {
  /** Fitted world positions. Triangle winding must point outside the obstacle. */
  positions:PointBuffer3D
  indices:TriangleIndices3D
  welds?:readonly (readonly [number,number])[]
  pins?:readonly number[]
  /** Intentional self overlaps, as zero-based pairs in the original triangle order. */
  excludeSelfPairs?:readonly (readonly [number,number])[]
}

export interface GarmentCorrection3D {
  /** Desired outward gap in metres at crossed triangles. */
  clearance?:number
  /** Bound the per-contact normal push in metres. */
  maxStep?:number
  passes?:number
  /** Include nonadjacent self contacts in the correction and residual count. */
  selfContact?:boolean
  /** With selfContact, focus more smoothing on the immediate fold. Defaults to progressive. */
  foldRelaxation?:'progressive'|'local'
}

// Edge against face in both directions, ignoring grazing contacts and
// shared boundaries. Scratch objects are local to one layer.
class Crossing {
  private readonly normal=new Vector3()
  private outside(f:Face,p:Vector3[],other:Face,q:Vector3[]){
    const a=p[f.a],b=p[f.b],c=p[f.c]
    const nx=(b.y-a.y)*(c.z-a.z)-(b.z-a.z)*(c.y-a.y)
    const ny=(b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z)
    const nz=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
    const n=this.normal.set(nx,ny,nz),origin=n.dot(a)
    const u=n.dot(q[other.a])-origin,v=n.dot(q[other.b])-origin,w=n.dot(q[other.c])-origin
    return Math.min(u,v,w)>0||Math.max(u,v,w)<0
  }
  private readonly ray=new Ray()
  private readonly point=new Vector3()
  private readonly bary=new Vector3()
  private edge(a:Vector3,b:Vector3,f:Face,q:Vector3[]){
    const {ray,point,bary}=this
    const u=q[f.a],v=q[f.b],w=q[f.c]
    ray.origin.copy(a)
    ray.direction.subVectors(b,a)
    if(!ray.intersectTriangle(u,v,w,false,point))return false
    const t=point.distanceToSquared(a)/ray.direction.lengthSq()
    if(t<1e-12||t>.999998||!Triangle.getBarycoord(point,u,v,w,bary))return false
    return Math.min(bary.x,bary.y,bary.z)>1e-6
  }
  private through(f:Face,p:Vector3[],other:Face,q:Vector3[]){
    return this.edge(p[f.a],p[f.b],other,q)||this.edge(p[f.b],p[f.c],other,q)||this.edge(p[f.c],p[f.a],other,q)
  }
  test(f:Face,p:Vector3[],other:Face,q:Vector3[]){
    if(this.outside(f,p,other,q)||this.outside(other,q,f,p))return false
    return this.through(f,p,other,q)||this.through(other,q,f,p)
  }
}

/** Full-resolution correction for a posed shell after cage deformation.
 * Bind once per mesh. Update skin first, then correct garments in inner-to-outer order. */
export class GarmentLayer3D {
  private readonly points:Vector3[]
  private readonly tree:GarmentBounds
  private readonly groups:number[][]
  private readonly pins:Set<number>
  private readonly crossing=new Crossing()
  private disposed=false
  private folds?:FoldPatch
  private indices:Uint32Array
  private readonly excluded=new Map<number,Set<number>>()

  constructor({positions,indices,welds=[],pins=[],excludeSelfPairs=[]}:GarmentLayerOptions3D){
    const n=positions.length/3
    const vertex=(i:number)=>Number.isSafeInteger(i)&&i>=0&&i<n
    if(!Number.isInteger(n)||!finitePositions(positions)||!indices.length||indices.length%3||
      !indices.every(vertex)||!pins.every(vertex))throw RangeError('Invalid garment layer')
    for(const [a,b] of excludeSelfPairs){
      if(!Number.isInteger(a)||!Number.isInteger(b)||a===b||Math.min(a,b)<0||Math.max(a,b)>=indices.length/3)
        throw RangeError('Invalid garment face exclusion')
      for(const [i,j] of [[a,b],[b,a]]){
        if(!this.excluded.has(i))this.excluded.set(i,new Set())
        this.excluded.get(i)!.add(j)
      }
    }
    this.points=Array.from({length:n},(_,i)=>new Vector3().fromArray(positions,3*i))
    this.groups=this.points.map((_,i)=>[i])
    for(const [a,b] of welds){
      if(!vertex(a)||!vertex(b)||a===b)throw RangeError('Invalid garment seam')
      if(this.groups[a]===this.groups[b])continue
      const group=this.groups[a]
      for(const i of this.groups[b]){
        group.push(i)
        this.groups[i]=group
      }
    }
    this.pins=new Set(pins.flatMap(i=>this.groups[i]))
    this.indices=Uint32Array.from(indices)
    this.tree=new GarmentBounds(positions,indices)
  }

  private check(){
    if(this.disposed)throw Error('Garment layer disposed')
  }

  /** Copy the latest posed vertices and refit the spatial index. */
  update(positions:PointBuffer3D){
    this.check()
    if(positions.length!==3*this.points.length||!finitePositions(positions))throw RangeError('Invalid layer pose')
    for(let i=0;i<this.points.length;i++)this.points[i].fromArray(positions,3*i)
    this.tree.refit(positions)
    return this
  }

  private visit(inner:GarmentLayer3D,hit?: (a:Face,b:Face)=>void,partial=false){
    this.check()
    inner.check()
    let count=0
    this.tree.visit(inner.tree,(f,g)=>{
      if(inner===this){
        const groups=this.groups,a=groups[f.a],b=groups[f.b],c=groups[f.c]
        const x=groups[g.a],y=groups[g.b],z=groups[g.c]
        if(a===x||a===y||a===z||b===x||b===y||b===z||c===x||c===y||c===z)return
        if(this.excluded.size&&this.excluded.get(f.index)?.has(g.index))return
      }
      if(this.crossing.test(f,this.points,g,inner.points)){
        count++
        hit?.(f,g)
      }
    },partial)
    return count
  }

  /** Raw intersections against a second layer or nonadjacent self faces. */
  crossings(inner:GarmentLayer3D=this){return this.visit(inner)}

  /** In-place, one-way correction. Pinned controls and obstacles never move.
   * Returns the actual number of unresolved pairs, including pinned conflicts. */
  correct(out:Float32Array,obstacles:readonly GarmentLayer3D[],options:GarmentCorrection3D={}){
    const {clearance=.001,maxStep=.006,passes=12,foldRelaxation='progressive'}=options
    if(foldRelaxation!=='progressive'&&foldRelaxation!=='local')throw RangeError('Unknown fold relaxation')
    if(!Number.isFinite(clearance)||clearance<0||!Number.isFinite(maxStep)||maxStep<=0||
      !Number.isSafeInteger(passes)||passes<1||passes>128||obstacles.includes(this))throw RangeError('Invalid layer correction')
    this.update(out)
    const folds=options.selfContact?(this.folds??=new FoldPatch(this.indices,this.groups,this.pins)):undefined
    const normal=new Vector3(),delta=new Vector3()
    // Pinned or opposed faces can remain unchanged even when other
    // patches move. Include their leaves again until the solve finishes.
    const track=folds?.moved
    for(let i=0;i<passes;i++){
      let changed=false,count=0
      const partial=!!folds&&i>0
      if(folds){
        folds.moved.fill(0)
        count=this.visit(this,(a,b)=>{
          folds.mark(a,b)
          folds.moved[a.a]=folds.moved[b.a]=1
        },partial)
        if(count){
          changed=folds.relax(this.points,out,i,maxStep,clearance,foldRelaxation==='local')
          if(changed){
            this.tree.refitChanged(out,folds.moved,partial)
          }
        }
      }
      for(const obstacle of obstacles){
        const q=obstacle.points
        count+=this.visit(obstacle,(f,g)=>{
          if(track)track[f.a]=1
          Triangle.getNormal(q[g.a],q[g.b],q[g.c],normal)
          for(const k of [f.a,f.b,f.c]){
            if(this.pins.has(k))continue
            const distance=delta.subVectors(this.points[k],q[g.a]).dot(normal)
            if(distance>=clearance)continue
            const push=Math.min(maxStep,clearance-distance)
            for(const id of this.groups[k]){
              if(folds)folds.moved[id]=1
              const p=this.points[id].addScaledVector(normal,push)
              p.toArray(out,3*id)
              p.fromArray(out,3*id)
            }
            changed=true
          }
        },partial)
      }
      if(!changed)return count
      if(folds)this.tree.refitChanged(out,folds.moved)
      else this.tree.refit(out)
    }
    return obstacles.reduce((n,o)=>n+this.crossings(o),folds?this.crossings():0)
  }

  dispose(){
    this.tree.dispose()
    this.indices=new Uint32Array()
    this.folds=undefined
    this.points.length=0
    this.groups.length=0
    this.pins.clear()
    this.excluded.clear()
    this.disposed=true
  }
}
