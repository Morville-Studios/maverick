import {finitePositions} from './garment-bounds.js'
import {Vector3} from 'three'
import type {Vec3} from './scene.js'
import type {ContactSurface3D,PointBuffer3D,TriangleIndices3D} from './contact-surface.js'
import {SecondaryMesh3D, type SecondaryMeshOptions3D} from './secondary-mesh.js'
import {add,sub,mul,cross,length} from './rig-math.js'

export interface GarmentCageOptions3D {
  /** World space XYZ triples in the fitting pose, in metres. */
  positions:PointBuffer3D
  indices:TriangleIndices3D
  /** Dense vertex indices. Pins remain exact at every level. */
  pins?:readonly number[]
  maxPoints?:number
}

export interface GarmentAttachment3D {
  /** Triangle number in the dense index buffer and barycentric coordinates. */
  triangle:number
  weights:Vec3
  offset?:number
}

const at=(p:PointBuffer3D,i:number):Vec3=>[p[3*i],p[3*i+1],p[3*i+2]]
const valid=(i:number,n:number)=>Number.isSafeInteger(i)&&i>=0&&i<n

/** Deterministic farthest-point controls. Each dense point retains its four
 * nearest controls. Coincident UV seams therefore receive identical motion. */
function bind(points:PointBuffer3D,pins:Set<number>,limit:number){
  const n=points.length/3, control:number[]=[]
  const nearest=new Uint16Array(n*4),weights=new Float64Array(n*4).fill(Infinity)
  const pending=[...pins]
  let next=0
  while(control.length<limit){
    if(pending.length)next=pending.shift()!
    else if(weights[4*next]<1e-16)break
    const p=at(points,next),id=control.length
    control.push(next)
    next=0
    for(let i=0;i<n;i++){
      const dx=p[0]-points[3*i],dy=p[1]-points[3*i+1],dz=p[2]-points[3*i+2]
      const d=dx*dx+dy*dy+dz*dz
      const base=i*4
      if(d<weights[base+3]){
        let j=base+3
        while(j>base&&d<weights[j-1]){
          weights[j]=weights[j-1]
          nearest[j]=nearest[j-1]
          j--
        }
        weights[j]=d
        nearest[j]=id
      }
      if(weights[base]>weights[next*4])next=i
    }
  }
  for(let i=0;i<n*4;i+=4){
    let total=0
    for(let j=i;j<i+4;j++){
      weights[j]=weights[j]<1e-16?1e32:1/weights[j]
      total+=weights[j]
    }
    for(let j=i;j<i+4;j++)weights[j]/=total
  }
  return {control,nearest,weights}
}

export type GarmentSimulationOptions3D=Omit<SecondaryMeshOptions3D,'points'|'edges'|'indices'|'welds'|'joins'|'layerOrder'>&{
  radius:number
  layer:string
  /** Particle contacts are always active. Only enable face tests if
   * reduction preserves openings and disconnected panels. */
  triangleContacts?:boolean
}

/** Fit once. Simulate the small cage and sample displacements on a full skinned mesh. */
export class GarmentCage3D {
  private indices:Uint32Array
  private readonly pins:Set<number>
  private readonly mapping:ReturnType<typeof bind>
  private readonly count:number
  private readonly rest:Vec3[]
  private readonly faces:number[]=[]
  private readonly edges:{a:number;b:number}[]=[]
  private readonly first=new Vector3()
  private readonly second=new Vector3()
  private disposed=false

  constructor({positions,indices,pins=[],maxPoints=160}:GarmentCageOptions3D){
    this.count=positions.length/3
    if(!Number.isSafeInteger(maxPoints)||maxPoints<3||maxPoints>256||
      !Number.isInteger(this.count)||this.count<3||!finitePositions(positions)||
      !indices.length||indices.length%3||!indices.every(i=>valid(i,this.count))||
      pins.some(i=>!valid(i,this.count)))throw RangeError('Invalid dense cage input')
    this.indices=Uint32Array.from(indices)
    this.pins=new Set(pins)
    if(this.pins.size>maxPoints)throw RangeError('More pinned controls than cage budget')
    this.mapping=bind(positions,this.pins,maxPoints)
    const {control,nearest}=this.mapping
    this.rest=control.map(id=>at(positions,id))
    const edges=new Set<number>(),faces=new Set<string>()
    for(let i=0;i<indices.length;i+=3){
      const ids=[nearest[4*indices[i]],nearest[4*indices[i+1]],nearest[4*indices[i+2]]]
      for(let k=0;k<3;k++){
        const a=ids[k],b=ids[(k+1)%3]
        const key=256*Math.min(a,b)+Math.max(a,b)
        if(a!==b&&!edges.has(key)){
          edges.add(key)
          this.edges.push({a,b})
        }
      }
      if(new Set(ids).size<3)continue
      const key=ids.slice().sort((a,b)=>a-b).join(':')
      if(!faces.has(key)){
        faces.add(key)
        this.faces.push(...ids)
      }
    }
    if(!this.edges.length)throw RangeError('No surviving cage edges')
  }

  get controlCount(){return this.rest.length}
  get edgeCount(){return this.edges.length}

  private check(positions:PointBuffer3D){
    if(this.disposed)throw Error('Garment cage disposed')
    if(positions.length!==3*this.count||!finitePositions(positions))throw RangeError('Invalid dense positions')
  }

  /** Create one independent, checkpointable solver for this actor. */
  createSimulation({radius,layer,triangleContacts=false,...settings}:GarmentSimulationOptions3D){
    if(this.disposed)throw Error('Garment cage disposed')
    return new SecondaryMesh3D({...settings,edges:this.edges,indices:triangleContacts?this.faces:undefined,
      points:this.rest.map((position,i)=>({position,layer,radius,inverseMass:this.pins.has(this.mapping.control[i])?0:1}))})
  }

  guide(positions:PointBuffer3D,rate:number,travel?:number){
    this.check(positions)
    return {positions:this.mapping.control.map(id=>at(positions,id)),rate,travel}
  }

  targets(positions:PointBuffer3D){
    this.check(positions)
    const targets=new Map<number,Vec3>()
    this.mapping.control.forEach((id,i)=>{if(this.pins.has(id))targets.set(i,at(positions,id))})
    return targets
  }

  /** Interpolate cage corrections relative to the current posed mesh.
   * Preserve exact pins. Optional full-resolution contact uses the same posed surfaces. */
  deform(positions:PointBuffer3D,controls:readonly Vec3[],out:Float32Array,options:{
    normals?:Float32Array; surfaces?:readonly ContactSurface3D[]; clearance?:number
  }={}){
    this.check(positions)
    const {control,nearest,weights}=this.mapping
    if(controls.length!==control.length||controls.some(p=>p.length!==3||!p.every(Number.isFinite))||
      out.length!==positions.length||options.normals&&(options.normals.length!==out.length||out===options.normals))
      throw RangeError('Invalid cage output')
    const offsets=control.map((id,i)=>sub(controls[i],at(positions,id)))
    for(let i=0;i<this.count;i++){
      const j=3*i
      let x=positions[j],y=positions[j+1],z=positions[j+2]
      if(!this.pins.has(i)){
        for(let k=4*i;k<4*i+4;k++){
          const delta=offsets[nearest[k]],weight=weights[k]
          x+=delta[0]*weight
          y+=delta[1]*weight
          z+=delta[2]*weight
        }
        if(options.surfaces?.length){
          let point:Vec3=[x,y,z]
          for(const surface of options.surfaces)point=surface.project(point,options.clearance)
          x=point[0]
          y=point[1]
          z=point[2]
        }
      }
      out[j]=x
      out[j+1]=y
      out[j+2]=z
    }
    if(options.normals)this.normals(out,options.normals)
    return out
  }

  /** Rebuild normals after any full-resolution corrections. */
  normals(positions:Float32Array,out:Float32Array){
    this.check(positions)
    if(out.length!==positions.length||out===positions)throw RangeError('Invalid output normals')
    // Keep Three's area weighting and Float32 accumulation order while
    // writing directly into the host buffer on every corrected frame.
    const ix=this.indices,n=this.first,e=this.second
    out.fill(0)
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3
      e.set(positions[a]-positions[b],positions[a+1]-positions[b+1],positions[a+2]-positions[b+2])
      n.set(positions[c]-positions[b],positions[c+1]-positions[b+1],positions[c+2]-positions[b+2]).cross(e)
      for(let j=i;j<i+3;j++){
        const k=3*ix[j]
        out[k]+=n.x
        out[k+1]+=n.y
        out[k+2]+=n.z
      }
    }
    for(let i=0;i<out.length;i+=3)n.fromArray(out,i).normalize().toArray(out,i)
    return out
  }

  /** Evaluate attached hardware only after correcting the host surface. */
  attachments(positions:PointBuffer3D,items:readonly GarmentAttachment3D[],out:Float32Array){
    this.check(positions)
    if(out.length!==items.length*3)throw RangeError('Invalid attachment buffer')
    items.forEach(({triangle,weights,offset=0},i)=>{
      if(!valid(triangle,this.indices.length/3)||weights.length!==3||!Number.isFinite(offset)||
        !weights.every(w=>Number.isFinite(w)&&w>=0)||Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-5)
        throw RangeError('Invalid surface attachment')
      const [a,b,c]=[0,1,2].map(k=>at(positions,this.indices[3*triangle+k]))
      let p=add(add(mul(a,weights[0]),mul(b,weights[1])),mul(c,weights[2]))
      if(offset){
        const n=cross(sub(b,a),sub(c,a))
        if(length(n)<1e-12)throw Error('Degenerate attachment triangle')
        p=add(p,mul(n,offset/length(n)))
      }
      out.set(p,3*i)
    })
    return out
  }

  dispose(){
    if(this.disposed)return
    this.indices=new Uint32Array()
    this.mapping.control.length=0
    this.mapping.nearest=new Uint16Array()
    this.mapping.weights=new Float64Array()
    this.pins.clear()
    this.rest.length=this.edges.length=this.faces.length=0
    this.disposed=true
  }
}
