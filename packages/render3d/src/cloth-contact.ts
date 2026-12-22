import type {Vec3} from './scene.js'
import type {SecondaryMeshOptions3D} from './secondary-mesh.js'
import {zero, add, sub, mul, length, dot, cross} from './rig-math.js'

type Face={index:number;ids:number[];order:number}
type PosedFace=Face & {origin:Vec3;normal:Vec3;edges:Vec3[];min:Vec3;max:Vec3}

function faceAt(face:Face,p:Vec3[]):PosedFace|undefined {
  const [a,b,c]=face.ids.map(i=>p[i])
  const edges=[sub(b,a),sub(c,b),sub(a,c)]
  const n=cross(edges[0],edges[1]),l=length(n)
  if(l<1e-12)return
  return {...face,origin:a,edges,normal:mul(n,1/l),
    min:[Math.min(a[0],b[0],c[0]),Math.min(a[1],b[1],c[1]),Math.min(a[2],b[2],c[2])],
    max:[Math.max(a[0],b[0],c[0]),Math.max(a[1],b[1],c[1]),Math.max(a[2],b[2],c[2])]}
}

// Find a minimum escape from a crossed plane. Prefer the side occupied
// before this integration step. Coplanar seam contact is not a crossing.
function escape(a:PosedFace,b:PosedFace,p:Vec3[],before:Vec3[]){
  let min=Infinity,max=-Infinity,side=0
  for(const i of b.ids){
    const d=dot(sub(p[i],a.origin),a.normal)
    side+=dot(sub(before[i],before[a.ids[0]]),a.normal)
    min=Math.min(min,d)
    max=Math.max(max,d)
  }
  if(min>=-1e-10||max<=1e-10)return
  return mul(a.normal,side>0||side===0&&-min<max?-min:max*-1)
}

function intersects(a:PosedFace,b:PosedFace,p:Vec3[]){
  for(const u of a.edges)for(const v of b.edges){
    const axis=cross(u,v)
    const [x,y,z]=a.ids.map(i=>dot(p[i],axis))
    const [i,j,k]=b.ids.map(i=>dot(p[i],axis))
    if(Math.max(x,y,z)<Math.min(i,j,k)||Math.max(i,j,k)<Math.min(x,y,z))return false
  }
  return true
}

export class ClothContacts {
  private readonly faces:Face[]=[]
  private readonly groups:number[][]=[]
  private readonly root:number[]
  private readonly points:SecondaryMeshOptions3D['points']
  readonly order:number[]

  constructor(options:SecondaryMeshOptions3D){
    const {points,indices=[],welds=[],layerOrder=[]}=options
    this.points=points
    this.order=points.map(p=>layerOrder.indexOf(p.layer))
    if(layerOrder.length&&(new Set(layerOrder).size!==layerOrder.length||this.order.includes(-1)))
      throw RangeError('Invalid inner-to-outer layer order')
    const root=this.root=points.map((_,i)=>i)
    for(const [a,b] of welds){
      if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||!points[a]||!points[b]||a===b||points[a].layer!==points[b].layer)
        throw RangeError('Invalid welded seam')
      const target=root[a],source=root[b]
      for(let i=0;i<root.length;i++)if(root[i]===source)root[i]=target
    }
    for(const id of new Set(root)){
      const ids=root.flatMap((n,i)=>n===id?[i]:[])
      if(ids.length>1)this.groups.push(ids)
    }
    if(indices.length%3||indices.length>6144)throw RangeError('Invalid secondary triangles')
    for(let i=0;i<indices.length;i+=3){
      const ids=[indices[i],indices[i+1],indices[i+2]]
      if(ids.some(id=>!Number.isInteger(id)||!points[id]||this.order[id]!==this.order[ids[0]])||
        new Set(ids.map(id=>root[id])).size!==3)throw RangeError('Invalid secondary triangle')
      this.faces.push({index:i/3,ids,order:this.order[ids[0]]})
    }
  }

  joined(i:number,j:number){return this.root[i]===this.root[j]}

  weld(p:Vec3[],weights:number[]){
    for(const ids of this.groups){
      let pin:Vec3|undefined, sum=zero,mass=0
      for(const i of ids){
        if(!weights[i]){
          if(pin&&length(sub(pin,p[i]))>1e-8)throw Error('Conflicting welded pins')
          pin=p[i]
        }else{
          sum=add(sum,mul(p[i],1/weights[i]))
          mass+=1/weights[i]
        }
      }
      const center=pin??mul(sum,1/mass)
      for(const i of ids)if(weights[i])p[i]=center
    }
  }

  project(p:Vec3[],before:Vec3[],weights:number[],crossings:Set<string>){
    if(this.faces.length<2)return
    const faces=this.faces.map(f=>faceAt(f,p)).filter((f):f is PosedFace=>!!f).sort((a,b)=>a.min[0]-b.min[0])
    for(let i=0;i<faces.length;i++){
      const a=faces[i]
      for(let j=i+1;j<faces.length;j++){
        const b=faces[j]
        if(b.min[0]>a.max[0])break
        if(a.max[1]<b.min[1]||a.min[1]>b.max[1]||a.max[2]<b.min[2]||a.min[2]>b.max[2])continue
        if(a.ids.some(u=>b.ids.some(v=>this.joined(u,v))))continue
        const pushB=escape(a,b,p,before)
        if(!pushB)continue
        const pushA=escape(b,a,p,before)
        if(!pushA||!intersects(a,b,p))continue
        crossings.add(Math.min(a.index,b.index)+':'+Math.max(a.index,b.index))
        const delta=length(pushB)<=length(pushA)?pushB:mul(pushA,-1)
        const clearance=Math.min(...a.ids.map(k=>this.points[k].radius))+Math.min(...b.ids.map(k=>this.points[k].radius))
        const correction=mul(delta,1+clearance/length(delta))
        // Inner layers retain priority. Resolve movable outer material first.
        const wa=a.order<b.order?0:Math.max(...a.ids.map(k=>weights[k]))
        const wb=b.order<a.order?0:Math.max(...b.ids.map(k=>weights[k]))
        if(wa+wb===0)continue
        if(wa)for(const k of a.ids)if(weights[k])p[k]=sub(p[k],mul(correction,wa/(wa+wb)))
        if(wb)for(const k of b.ids)if(weights[k])p[k]=add(p[k],mul(correction,wb/(wa+wb)))
      }
    }
  }
}
