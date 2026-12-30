import type {ContactMesh3D} from './animated-contact.js'
import type {Vec3} from './scene.js'
import {cross,dot,length,sub} from './rig-math.js'
import {snapshot,surfaceSelection,type Snapshot,type SurfacePairOptions3D} from './surface-regions.js'

export interface MovingSurface3D {
  /** Evaluated, fixed-topology triangle surface in world metres at absolute seconds. */
  sample:(seconds:number)=>ContactMesh3D
  /** Guaranteed maximum world vertex speed in m/s, including deformation and rotation. */
  maxSpeed:number
  /** Omission keeps the original caller guarantee. Estimated bounds cannot certify separation. */
  speedSource?:'guaranteed'|'estimated'|'unknown'
}
export interface SurfaceSweepOptions3D extends SurfacePairOptions3D {
  /** The query refuses any cut in (earlier,later]. Split shots before querying. */
  cuts?:readonly number[]
  /** Smallest interval in seconds, default 1e-5. Unresolved intervals remain possible. */
  resolution?:number
  /** Maximum evaluated pose pairs, default 257. */
  maxSamples?:number
  signal?:AbortSignal
}

type Pair=[Snapshot,Snapshot]
const epsilon=1e-8
function checkMotion(a:Snapshot,b:Snapshot,limit:number){
  for(let i=0;i<a.xyz.length;i+=3)
    if(Math.hypot(a.xyz[i]-b.xyz[i],a.xyz[i+1]-b.xyz[i+1],a.xyz[i+2]-b.xyz[i+2])>limit+epsilon)
      throw RangeError('Observed vertex motion exceeds speed bound')
}

function face(s:Snapshot,i:number){
  const point=(j:number):Vec3=>{
    const k=s.indices[i+j]*3
    return [s.xyz[k],s.xyz[k+1],s.xyz[k+2]]
  }
  const points=[point(0),point(1),point(2)]
  const edges=points.map((p,k)=>sub(points[(k+1)%3],p))
  return {points,edges,normal:cross(edges[0],edges[1])}
}
type Face=ReturnType<typeof face>
/** A projection gap is a lower bound on Euclidean separation. Include in-plane
 * edge normals for coplanar triangles. Degeneracies can only give possible contact. */
function apart(a:Face,b:Face,margin:number){
  function separates(axis:Vec3){
    const size=length(axis)
    if(size<1e-15)return false
    const x=a.points.map(p=>dot(p,axis)),y=b.points.map(p=>dot(p,axis))
    return Math.max(Math.min(...x)-Math.max(...y),Math.min(...y)-Math.max(...x))>size*margin
  }
  if(separates(a.normal)||separates(b.normal))return true
  for(const e of a.edges){
    if(separates(cross(e,a.normal)))return true
    for(const f of b.edges)if(separates(cross(e,f)))return true
  }
  return b.edges.some(e=>separates(cross(e,b.normal)))
}

/** Conservative continuous surface-pair test for small contact patches.
 * Normalizes reverse seeks. A possible contact never implies penetration.
 * Do not estimate maxSpeed from the two endpoint poses. */
export function sweepAnimatedSurfaces3D(a:MovingSurface3D,b:MovingSurface3D,from:number,to:number,
  options:SurfaceSweepOptions3D={}){
  const {cuts=[],resolution=1e-5,maxSamples=257,signal}=options
  const start=Math.min(from,to),end=Math.max(from,to)
  const {maxSpeed:speedA,speedSource:sourceA='guaranteed'}=a
  const {maxSpeed:speedB,speedSource:sourceB='guaranteed'}=b
  const speed=speedA+speedB
  if(sourceA!=='guaranteed'||sourceB!=='guaranteed'||
    ![start,end,end-start,speedA,speedB,speed,speed*(end-start),resolution,...cuts].every(Number.isFinite)||
    speedA<0||speedB<0||resolution<=0||!Number.isSafeInteger(maxSamples)||maxSamples<3)
    throw RangeError('Invalid interval, sweep limit or surface speed bound')
  signal?.throwIfAborted()
  const intervals:{start:number;end:number;reason:'resolution'|'budget'}[]=[]
  if(cuts.some(c=>start<c&&c<=end))return {status:'cut' as const,samples:0,intervals}
  let samples=0
  function sample(t:number,prior?:Pair):Pair{
    signal?.throwIfAborted()
    samples++
    // Copy immediately. The two callbacks may reuse one evaluator's buffers.
    return [snapshot(a.sample(t),prior?.[0]),snapshot(b.sample(t),prior?.[1])]
  }
  function validate(x:Pair,y:Pair,dt:number){
    checkMotion(x[0],y[0],speedA*dt)
    checkMotion(x[1],y[1],speedB*dt)
  }
  const first=sample(start),last=sample(end,first)
  const selection=surfaceSelection(first[0],first[1],options)
  validate(first,last,end-start)
  function flag(start:number,end:number,reason:'resolution'|'budget'){
    const last=intervals.at(-1)
    if(last?.reason===reason&&last.end===start)last.end=end
    else intervals.push({start,end,reason})
  }
  function visit(lo:number,hi:number,x:Pair,y:Pair):void{
    const mid=lo+(hi-lo)/2
    if(samples>=maxSamples)return flag(lo,hi,'budget')
    const m=sample(mid,first)
    validate(x,m,mid-lo)
    validate(m,y,hi-mid)
    // Every point of every triangle is a convex combination of its vertices.
    // Each side can move by at most its speed times the longer half-interval.
    const margin=speed*Math.max(mid-lo,hi-mid)+epsilon+selection.clearance
    for(const i of selection.left){
      const left=face(m[0],3*i)
      for(const j of selection.right){
        if(selection.adjacent(i,j)||apart(left,face(m[1],3*j),margin))continue
        if(hi-lo<=resolution||mid===lo||mid===hi||!speed)
          return flag(lo,hi,'resolution')
        visit(lo,mid,x,m)
        visit(mid,hi,m,y)
        return
      }
    }
  }
  visit(start,end,first,last)
  // A periodic motion can repeat at both ends and the midpoint. An off-grid
  // observation can contradict a stationary guarantee, never establish one.
  if(!intervals.length&&end>start&&(speedA===0||speedB===0)){
    const t=start+(end-start)/3
    if(samples>=maxSamples)flag(start,end,'budget')
    else if(t===start||t===end)flag(start,end,'resolution')
    else{
      const probe=sample(t,first)
      validate(first,probe,t-start)
      validate(probe,last,end-t)
    }
  }
  return {status:intervals.length?'possible' as const:'separated' as const,samples,intervals}
}
