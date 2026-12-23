import {surfaceFrame,surfacePoint} from './surface-frame.js'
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
  private frame=surfaceFrame()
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
    this.frame=surfaceFrame(world)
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
    const [px,py,pz]=surfacePoint(this.frame.local,point)
    const {left,top,pitch,columns,rows,maxDepth}=this.grid
    const x=Math.floor((px-left)/pitch),y=Math.floor((top-py)/pitch)
    if(x<0||x>=columns||y<0||y>=rows)return point
    const z=this.depth[y*columns+x]
    if(pz<=z-clearance||maxDepth!==undefined&&pz-z>maxDepth)return point
    return surfacePoint(this.frame.world,[px,py,z-clearance])
  }

  private check(){
    if(this.disposed)throw Error('Contact surface disposed')
  }
  dispose(){
    this.depth=new Float32Array()
    this.disposed=true
  }
}
