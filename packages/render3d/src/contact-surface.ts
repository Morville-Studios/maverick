import {Matrix4,Vector3} from 'three'
import type {Vec3} from './scene.js'

export type TriangleIndices3D=readonly number[]|Uint16Array|Uint32Array
export type PointBuffer3D=readonly number[]|Float32Array|Float64Array

export interface ContactGrid3D {
  /** Top-left XY in local metres, with +Y up. Exterior points towards local −Z. */
  left:number; top:number; pitch:number; columns:number; rows:number
  /** Ignore points on the far side of a thin surface if supplied, in metres. */
  maxDepth?:number
}

/** A conservative one-sided layer. Supply posed, indexed body triangles in
 * local metres once per tick. Reuse the field for multiple strands or panels. */
export class ContactSurface3D {
  private depth:Float32Array
  private readonly grid:ContactGrid3D
  private readonly toWorld=new Matrix4()
  private readonly toLocal=new Matrix4()
  private readonly vertex=new Vector3()
  private disposed=false

  constructor(grid:ContactGrid3D){
    const {left,top,pitch,columns,rows,maxDepth}=grid
    if(![left,top,pitch].every(Number.isFinite)||pitch<=0||
      !Number.isSafeInteger(columns)||!Number.isSafeInteger(rows)||columns<1||rows<1||columns*rows>1048576||
      maxDepth!==undefined&&(!Number.isFinite(maxDepth)||maxDepth<=0))
      throw RangeError('Invalid contact grid')
    this.grid={...grid}
    this.depth=new Float32Array(columns*rows).fill(Infinity)
  }

  /** Use a rigid column-major local-to-world transform. Empty space remains unbounded. */
  update(points:PointBuffer3D,indices:TriangleIndices3D,world?:PointBuffer3D){
    this.check()
    if(points.length%3||indices.length%3||!points.every(Number.isFinite)||
      !indices.every(i=>Number.isSafeInteger(i)&&i>=0&&i*3<points.length))
      throw RangeError('Invalid contact triangles')
    const transform=new Matrix4()
    if(world){
      if(world.length!==16||!world.every(Number.isFinite))throw RangeError('Invalid surface frame')
      transform.fromArray(world)
      const {elements:m}=transform
      const isUnit=(i:number)=>Math.abs(Math.hypot(m[i],m[i+1],m[i+2])-1)<1e-4
      if(!isUnit(0)||!isUnit(4)||!isUnit(8)||Math.abs(transform.determinant()-1)>1e-4||
        m[3]!==0||m[7]!==0||m[11]!==0||m[15]!==1)throw RangeError('Expected a rigid surface frame')
    }
    this.toWorld.copy(transform)
    this.toLocal.copy(transform).invert()
    const {columns,rows,pitch,left,top}=this.grid
    const depth=this.depth
    depth.fill(Infinity)
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
      const x0=Math.max(0,Math.floor((Math.min(points[a],points[b],points[c])-left)/pitch))
      const x1=Math.min(columns-1,Math.floor((Math.max(points[a],points[b],points[c])-left)/pitch))
      const y0=Math.max(0,Math.floor((top-Math.max(points[a+1],points[b+1],points[c+1]))/pitch))
      const y1=Math.min(rows-1,Math.floor((top-Math.min(points[a+1],points[b+1],points[c+1]))/pitch))
      const z=Math.min(points[a+2],points[b+2],points[c+2])
      for(let y=y0;y<=y1;y++)for(let j=y*columns+x0,end=y*columns+x1;j<=end;j++)
        if(z<depth[j])depth[j]=z
    }
    return this
  }

  /** Returns the original position by reference when there was no contact. */
  project(point:Vec3,clearance=0):Vec3{
    this.check()
    if(point.length!==3||!point.every(Number.isFinite))throw RangeError('Invalid surface point')
    if(!Number.isFinite(clearance)||clearance<0)throw RangeError('Invalid surface clearance')
    const p=this.vertex.fromArray(point).applyMatrix4(this.toLocal)
    const {left,top,pitch,columns,rows,maxDepth}=this.grid
    const x=Math.floor((p.x-left)/pitch),y=Math.floor((top-p.y)/pitch)
    if(x<0||x>=columns||y<0||y>=rows)return point
    const z=this.depth[y*columns+x]
    if(p.z<=z-clearance||maxDepth!==undefined&&p.z-z>maxDepth)return point
    p.z=z-clearance
    p.applyMatrix4(this.toWorld)
    return [p.x,p.y,p.z]
  }

  private check(){
    if(this.disposed)throw Error('Contact surface disposed')
  }
  dispose(){
    this.depth=new Float32Array()
    this.disposed=true
  }
}
