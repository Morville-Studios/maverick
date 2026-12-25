import type {Vec3} from './scene.js'
import {cameraSpace,type DetailView3D,projection} from './detail.js'
import {add,cross,dot,length,mul,sub,vector} from './rig-math.js'

export interface OpaquePanel3D {
  /** Ordered corners of a planar convex opaque panel. Split around windows and open doors. */
  vertices:readonly Vec3[]
  enabled?:boolean
}

function plane(p:Vec3,n:Vec3,inside:Vec3){
  const norm=length(n)
  if(norm<1e-10)return
  const axis=mul(n,(dot(n,inside)<0?-1:1)/norm)
  return (center:Vec3)=>dot(axis,sub(center,p))
}

function volume(view:DetailView3D,{vertices,enabled}:OpaquePanel3D){
  if(enabled===false)return
  const {camera}=view,{position:eye}=camera
  const count=vertices.length
  if(count<3)throw RangeError('Expected a convex panel')
  const center=mul(vertices.reduce((a,p)=>add(a,vector(p)),[0,0,0] as Vec3),1/count)
  const forward=sub(camera.target,eye)
  const perspective=camera.kind==='perspective'
  const [a,b,c]=vertices
  if(vertices.some(v=>dot(sub(v,eye),forward)<=(camera.near??.05)*length(forward)))return
  const face=plane(a,cross(sub(b,a),sub(c,a)),perspective?sub(center,eye):forward)
  if(!face||vertices.some(v=>Math.abs(face(v))>1e-6))return
  const sides=[face]
  for(let i=0;i<count;i++){
    const u=vertices[i],v=vertices[(i+1)%count]
    const side=plane(u,cross(sub(v,u),perspective?sub(u,eye):forward),sub(center,u))
    if(!side||vertices.some(p=>side(p)<-1e-6))return
    sides.push(side)
  }
  return (p:Vec3,r:number)=>sides.every(f=>f(p)>r+1e-6)
}

/** Conservative CPU culling before submission. A panel must cover the complete bound.
 * Caller owns accurate, opaque panel geometry and bounds including animated motion. */
export function visibleObjects3D<T extends {center:Vec3,radius:number}>(view:DetailView3D,
    objects:readonly T[],panels:readonly OpaquePanel3D[]){
  const project=projection(view),volumes=panels.map(p=>volume(view,p))
  return objects.filter(({center,radius})=>{
    if(!Number.isFinite(radius)||radius<0)throw RangeError('Invalid occlusion sphere')
    return !!project(vector(center),radius)&&!volumes.some(test=>test?.(center,radius))
  })
}

export interface VisibilityBound3D {
  id:string
  center:Vec3
  radius:number
}
export interface VisibilityCell3D {min:Vec3;max:Vec3}

export function validateVisibilityBounds(items:readonly VisibilityBound3D[]){
  const ids=new Set<string>()
  for(const {id,center,radius} of items){
    vector(center)
    if(!id||ids.has(id)||!Number.isFinite(radius)||radius<0)throw RangeError('Invalid visibility bound')
    ids.add(id)
  }
}

/** Bake on load. Change revision when a blocker moves, opens or becomes translucent.
 * Unlisted and moved objects always remain candidates for the live frustum test. */
export class VisibilityCells3D {
  private readonly cells
  constructor(cells:readonly VisibilityCell3D[],objects:readonly VisibilityBound3D[],
      panels:readonly OpaquePanel3D[],private readonly revision:number){
    if(!Number.isSafeInteger(revision))throw RangeError('Invalid visibility revision')
    validateVisibilityBounds(objects)
    const blockers=panels.filter(p=>p.enabled!==false&&p.vertices.length>=3)
      .map(p=>({vertices:p.vertices.map(v=>[...vector(v)] as Vec3)}))
    this.cells=cells.map(cell=>{
      const min:Vec3=[...vector(cell.min)],max:Vec3=[...vector(cell.max)]
      if(min.some((x,i)=>x>max[i]))throw RangeError('Invalid visibility cell')
      const eyes=Array.from({length:8},(_,i):Vec3=>[i&1?max[0]:min[0],i&2?max[1]:min[1],i&4?max[2]:min[2]])
      const hidden=new Map<string,{center:Vec3,radius:number,vertices:Vec3[]}>()
      for(const panel of blockers){
        const vertices=panel.vertices
        const target=mul(vertices.reduce((a,b)=>add(a,b),[0,0,0] as Vec3),1/vertices.length)
        // For any fixed target point the shadow behind one convex panel is
        // convex. If it contains all eight eyes it contains the whole cell.
        const tests=eyes.map(position=>volume({camera:{kind:'perspective',position,target,fov:1,near:0},
          width:1,height:1},panel))
        if(tests.some(t=>!t))continue
        for(const {id,center,radius} of objects){
          if(!hidden.has(id)&&tests.every(test=>test!(center,radius)))
            hidden.set(id,{center:[...center],radius,vertices})
        }
      }
      return {min,max,hidden}
    })
  }
  visible<T extends VisibilityBound3D>(view:DetailView3D,objects:readonly T[],revision:number):T[]{
    validateVisibilityBounds(objects)
    const {p,forward,near,perspective}=cameraSpace(view),project=projection(view)
    const cell=perspective&&revision===this.revision
      ?this.cells.find(c=>p.every((x,i)=>x>=c.min[i]&&x<=c.max[i])):undefined
    return objects.filter(({id,center,radius})=>{
      if(!project(center,radius))return false
      const bound=cell?.hidden.get(id)
      if(!bound||radius>bound.radius||center.some((x,i)=>x!==bound.center[i]))return true
      return bound.vertices.some(v=>dot(sub(v,p),forward)<=near)
    })
  }
}
