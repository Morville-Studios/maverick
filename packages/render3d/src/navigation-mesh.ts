import type { CharacterObstacle3D } from './character.js'
import type { Vec3 } from './scene.js'
import { budget, clear, expand, route, type Position } from './navigation-search.js'

export interface NavigationMeshData3D {
  /** Walkable centre space. Inset exposed boundaries by the actor radius before import. */
  vertices: readonly Vec3[]
  triangles: readonly (readonly [number, number, number])[]
}
export interface NavigationMeshOptions3D extends NavigationMeshData3D {
  radius: number
  height: number
  maxSlopeRadians: number
  obstacles?: readonly CharacterObstacle3D[]
}
export interface GroundSample3D extends Position {
  /** Index in the source triangle array, including non-walkable faces. */
  face: number
  normal: Vec3
  walkable: boolean
}
interface Face {
  a: Vec3
  b: Vec3
  c: Vec3
  normal: Vec3
  determinant: number
  walkable: boolean
  portals: string[]
}
type Edge = { face: number; paired: boolean }
const eps = 1e-8

/** Indexed triangle surface, +Y up. Shared vertex indices establish connectivity.
 * Routes cross the midpoints of traversable edges. Obstacles use upright clearance.
 */
export class NavigationMesh3D {
  private readonly faces: Face[] = []
  private readonly points = new Map<string, Position>()
  private readonly edges = new Map<string, string[]>()
  private readonly buckets = new Map<string,number[]>()
  private readonly broad: number[] = []
  private readonly span: number
  private readonly boxes: ReturnType<typeof expand>
  readonly radius: number
  readonly height: number
  readonly maxSlopeRadians: number

  constructor(data:NavigationMeshOptions3D) {
    const {vertices,triangles,radius,height,maxSlopeRadians}=data
    if (![radius,height,maxSlopeRadians].every(Number.isFinite) || radius<=0 || height<=0 ||
        maxSlopeRadians<0 || maxSlopeRadians>=Math.PI/2 || !triangles.length || triangles.length>250000 ||
        vertices.length>750000) throw new RangeError('Invalid navigation mesh')
    this.radius=radius
    this.height=height
    this.maxSlopeRadians=maxSlopeRadians
    this.boxes=expand(data.obstacles??[],radius,height)
    this.span=Math.max(2, radius*8)
    const copy=vertices.map((v):Vec3=>{
      if(v.length!==3 || !v.every(Number.isFinite))throw new RangeError('Invalid mesh vertex')
      return [v[0],v[1],v[2]]
    })
    const edges=new Map<string,Edge>()
    for(const triangle of triangles){
      if(triangle.length!==3 || !triangle.every(i=>Number.isSafeInteger(i)&&i>=0&&i<copy.length))
        throw new RangeError('Invalid mesh triangle index')
      const [a,b,c]=triangle.map(i=>copy[i])
      const dx=b[0]-a[0], dz=b[2]-a[2], ex=c[0]-a[0], ez=c[2]-a[2]
      const determinant=dx*ez-dz*ex
      if(!Number.isFinite(determinant)||Math.abs(determinant)<eps)throw new RangeError('Degenerate horizontal projection')
      const nx=((c[1]-a[1])*dz-(b[1]-a[1])*ez)/determinant
      const nz=((b[1]-a[1])*ex-(c[1]-a[1])*dx)/determinant
      const length=Math.hypot(nx,1,nz)
      if(!Number.isFinite(length))throw new RangeError('Invalid mesh normal')
      const normal:Vec3=Object.freeze([nx/length,1/length,nz/length])
      const walkable=normal[1]+eps>=Math.cos(maxSlopeRadians)
      const face=this.faces.length
      this.faces.push({a,b,c,normal,walkable,determinant,portals:[]})
      this.index(face,a,b,c)
      for(let i=0;i<3;i++){
        const u=triangle[i],v=triangle[(i+1)%3],key=Math.min(u,v)+':'+Math.max(u,v)
        const edge=edges.get(key)
        if(!edge){ edges.set(key,{face,paired:false});continue }
        if(edge.paired) throw new RangeError('Non-manifold navigation edge')
        edge.paired=true
        const p=copy[u],q=copy[v]
        if(!walkable || !this.faces[edge.face].walkable || Math.hypot(p[0]-q[0],p[2]-q[2])+eps<2*radius)continue
        this.points.set(key,{x:(p[0]+q[0])/2,y:(p[1]+q[1])/2,z:(p[2]+q[2])/2})
        this.faces[face].portals.push(key)
        this.faces[edge.face].portals.push(key)
        this.edges.set(key,[])
      }
    }
    for(const {portals} of this.faces)for(const a of portals)for(const b of portals){
      if(a!==b)this.edges.get(a)!.push(b)
    }
  }

  private index(face:number,a:Vec3,b:Vec3,c:Vec3){
    const floor=(v:number)=>Math.floor(v/this.span)
    const x0=floor(Math.min(a[0],b[0],c[0])),x1=floor(Math.max(a[0],b[0],c[0]))
    const z0=floor(Math.min(a[2],b[2],c[2])),z1=floor(Math.max(a[2],b[2],c[2]))
    if(![x0,x1,z0,z1].every(Number.isSafeInteger))throw new RangeError('Mesh coordinates out of range')
    if((x1-x0+1)*(z1-z0+1)>32){this.broad.push(face);return}
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
      const key=x+','+z
      if(!this.buckets.has(key))this.buckets.set(key,[])
      this.buckets.get(key)!.push(face)
    }
  }

  /** Highest surface at or below maxY, including slopes that require sliding. */
  surfaceAt(x:number,z:number,maxY=Infinity):GroundSample3D|undefined {
    if(!Number.isFinite(x)||!Number.isFinite(z)||!(maxY===Infinity||Number.isFinite(maxY))) throw new RangeError('Invalid surface query')
    const key=Math.floor(x/this.span)+','+Math.floor(z/this.span)
    let best:GroundSample3D|undefined
    for(const ids of [this.buckets.get(key)??[],this.broad])for(const face of ids){
      const {a,b,c,determinant,normal,walkable}=this.faces[face]
      const u=((x-a[0])*(c[2]-a[2])-(z-a[2])*(c[0]-a[0]))/determinant
      const v=((z-a[2])*(b[0]-a[0])-(x-a[0])*(b[2]-a[2]))/determinant
      if(u< -eps || v< -eps || u+v>1+eps)continue
      const y=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])
      if(y<=maxY+eps && (!best || y>best.y+eps || Math.abs(y-best.y)<=eps&&face<best.face))
        best={x,y,z,normal,face,walkable}
    }
    return best
  }

  findPath(start:Position,goal:Position,dynamic:readonly CharacterObstacle3D[]=[]):Position[]{
    const search=this.findPathIncremental(start,goal,dynamic)
    let step=search.next()
    while(!step.done)step=search.next()
    return step.value
  }

  /** Minimum portal count. Inputs must be on the surface within 0.1 mm. */
  *findPathIncremental(start:Position,goal:Position,dynamic:readonly CharacterObstacle3D[]=[],nodesPerStep=128):
    Generator<void,Position[],void>{
    budget(nodesPerStep)
    const onMesh=(p:Position)=>{
      if(!Number.isFinite(p.y))throw new RangeError('Invalid mesh position')
      const hit=this.surfaceAt(p.x,p.z,p.y+1e-4)
      return hit?.walkable&&Math.abs(hit.y-p.y)<=1e-4?hit:undefined
    }
    const a=onMesh(start),b=onMesh(goal)
    if(!a||!b)return []
    const obstacles=expand(dynamic,this.radius,this.height)
    const from={x:a.x,y:a.y,z:a.z},to={x:b.x,y:b.y,z:b.z}
    const point=(id:string)=>id==='start'?from:id==='goal'?to:this.points.get(id)!
    const exits=this.faces[b.face].portals
    const neighbours=(id:string)=>{
      if(id==='start')return a.face===b.face?['goal',...this.faces[a.face].portals]:this.faces[a.face].portals
      const links=this.edges.get(id)!
      return exits.includes(id)?['goal',...links]:links
    }
    return yield* route('start','goal',nodesPerStep,id=>({...point(id)}),neighbours,
      (u,v)=>clear(point(u),point(v),this.boxes)&&clear(point(u),point(v),obstacles))
  }
}
