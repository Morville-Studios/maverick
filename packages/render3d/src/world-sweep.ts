import type {Vec3} from './scene.js'
import type {BoundShape3D} from './physics.js'
import {add,sub,mul,dot,cross,length,spun} from './rig-math.js'
import {features,projectedGap} from './rig-contact.js'
import {Motion,Constraint} from './rig-impulse.js'
import {contact,reach,support} from './rig-fall.js'

export interface WorldImpact3D {
  /** Seconds from the queried pose. No gravity or impulses are applied by a query. */
  seconds:number
  /** Normal from the obstacle toward the swept body. */
  normal:Vec3
  point:Vec3
  /** Omitted for the world's infinite floor. */
  obstacle?:string
}
type Impact=WorldImpact3D & {a:Motion;b?:Motion;unresolved?:boolean}
const up:Vec3=[0,1,0]
const skin=1e-9
// The shared positional solver accepts this residual. At a persistent contact,
// bound the whole remaining path before ignoring a sub-slop closing motion.
const slop=.0001

function pose(m:Motion,time:number):BoundShape3D{
  return time===0?m.body:{...m.body,position:add(m.body.position,mul(m.v,time)),
    rotation:spun(m.body.rotation,m.w,time)}
}

// For a fixed plane n, projection changes at n·(v + w×r). The second derivative
// of any vertex projection is bounded by |w×n| |w×r|. Round radii are invariant.
// Use the earliest positive zero of the resulting lower bound, even when a
// separating vertex can turn around before the end of the tick.
function advanceBound(gap:number,closing:number,accel:number){
  if(!accel)return closing>0?gap/closing:Infinity
  const root=Math.sqrt(closing*closing+2*accel*gap)
  return closing>=0?2*gap/(root+closing):(root-closing)/accel
}

function vertices(f:ReturnType<typeof features>,shape:BoundShape3D,w:Vec3,n:Vec3){
  const spinRate=length(cross(w,n))
  return f.vertices.map(point=>{
    const r=sub(point,shape.position)
    return {point,spin:dot(w,cross(r,n)),accel:spinRate*length(cross(w,r))}
  })
}

function trace(a:Motion,b:Motion|undefined,floor:number,h:number,includeTouch:boolean):Impact|undefined{
  const dv=b?sub(a.v,b.v):a.v
  if(b){
    const radius=reach(a.body)+reach(b.body)+length(dv)*h+skin
    const d=sub(a.body.position,b.body.position)
    if(dot(d,d)>radius*radius)return
  }else if(!Number.isFinite(floor)||a.body.position[1]-reach(a.body)-Math.abs(a.v[1])*h>floor+skin)return
  const na=a.body.solid?.count??1,nb=b?.body.solid?.count??1
  let best:Impact|undefined
  for(let i=0;i<na;i++)for(let j=0;j<nb;j++){
    const hit=tracePart(a,b,floor,best?.seconds??h,includeTouch,i,j)
    if(hit&&(!best||hit.seconds<best.seconds))best=hit
  }
  return best
}

function tracePart(a:Motion,b:Motion|undefined,floor:number,h:number,includeTouch:boolean,ia:number,ib:number):Impact|undefined{
  const dv=b?sub(a.v,b.v):a.v
  let time=0
  for(let i=0;i<96;i++){
    const root=pose(a,time),other=b&&pose(b,time)
    const x=a.body.solid?.part(root,ia)??root
    const y=other&&(b?.body.solid?.part(other,ib)??other)
    const left=features(x)
    const right=y?features(y):{radius:0,axes:[],vertices:[[0,floor,0] as Vec3],edges:[]}
    const normal=y?projectedGap(left,right,sub(x.position,y.position))!.normal:up
    const va=vertices(left,root,a.w,normal)
    const vb=other&&b?vertices(right,other,b.w,normal):[{point:right.vertices[0],spin:0,accel:0}]
    const linear=dot(normal,dv)
    let harmless=!includeTouch&&i===0,step=Infinity,hit=false,fastest=1e-7,edge:Vec3|undefined
    for(const p of va)for(const q of vb){
      const gap=dot(sub(p.point,q.point),normal)-left.radius-right.radius
      const closing=-(linear+p.spin-q.spin)
      const approach=closing*h+.5*(p.accel+q.accel)*h*h
      if(gap<slop?approach>slop:approach>=gap-skin)harmless=false
      if(gap<=skin){
        if(includeTouch)hit=true
        if(closing>fastest){
          hit=true
          fastest=closing
          edge=!b||p.spin<= -q.spin?sub(p.point,mul(normal,left.radius)):add(q.point,mul(normal,right.radius))
        }
      }
      const t=advanceBound(Math.max(skin,gap),closing,p.accel+q.accel)
      step=Math.min(step,t)
    }
    if(harmless)return
    if(hit){
      // A face hit uses the nearer centre projected onto the contact patch.
      // On a spinning edge choose the incident support that is closing fastest.
      const toward=mul(normal,-1)
      const p=support(x,toward,x.position)
      const q=y?support(y,normal,p):p
      let point=mul(add(support(x,toward,q),q),.5)
      const spinA=dot(a.w,cross(sub(point,root.position),normal))
      const spinB=b&&other?dot(b.w,cross(sub(point,other.position),normal)):0
      if(edge&&linear+spinA-spinB>=-1e-7)point=edge
      return {a,b,seconds:time,normal,point,obstacle:b?.body.id}
    }
    if(time+step>h+1e-12||time>=h)return
    time=Math.min(time+step,h)
  }
  if(includeTouch)throw RangeError('Continuous sweep iteration limit. Query a shorter interval.')
  // Do not integrate an unresolved interval. Report it like a budget stop.
  return {a,b,seconds:time,point:a.body.position,normal:up,unresolved:true}
}

/** Return the first hit in insertion order for ties. */
export function firstImpact(a:Motion,all:readonly Motion[],floor:number,h:number,includeTouch=true,radii?:Float64Array){
  let best=!includeTouch&&!a.im?undefined:trace(a,undefined,floor,h,includeTouch)
  const r=reach(a.body)+skin
  const pa=a.body.position
  for(let index=0;index<all.length;index++){
    const b=all[index]
    if(a===b||!includeTouch&&!a.im&&!b.im||!(a.body.group&b.body.accepts)||!(a.body.accepts&b.body.group))continue
    // A rotating shape stays inside its circumsphere. Reject separated
    // intervals without allocating feature or velocity vectors.
    const pb=b.body.position,extent=r+(radii?.[index]??reach(b.body))
    if(Math.abs(pa[0]-pb[0])>extent+Math.abs(a.v[0]-b.v[0])*h||
      Math.abs(pa[2]-pb[2])>extent+Math.abs(a.v[2]-b.v[2])*h||
      Math.abs(pa[1]-pb[1])>extent+Math.abs(a.v[1]-b.v[1])*h)continue
    const hit=trace(a,b,floor,best?.seconds??h,includeTouch)
    if(hit&&(!best||hit.seconds<best.seconds))best=hit
  }
  return best
}

function travel(all:readonly Motion[],seconds:number){
  if(!seconds)return
  for(const {body,v,w,im} of all)if(im||body.kinematic){
    body.position=add(body.position,mul(v,seconds))
    body.rotation=spun(body.rotation,w,seconds)
  }
}

export function advanceContinuous(all:readonly Motion[],ids:ReadonlySet<string>,floor:number,h:number,
  iterations:number,limit:number){
  const movers=all.filter(a=>ids.has(a.body.id)&&(a.im||a.body.kinematic))
  const radii=movers.length>1?Float64Array.from(all,m=>reach(m.body)):undefined
  let remaining=h,impacts=0
  while(remaining>0){
    let best:Impact|undefined
    for(const a of movers){
      const hit=firstImpact(a,all,floor,best?.seconds??remaining,false,radii)
      if(hit&&(!best||hit.seconds<best.seconds))best=hit
    }
    if(!best){travel(all,remaining);remaining=0;break}
    if(impacts===limit||best.unresolved)break
    const {a,b,seconds,point,normal}=best
    travel(all,seconds)
    remaining-=seconds
    const rows:Constraint[]=[]
    // Spread a moving or tilting face across the actual supporting corners.
    // Keep exact centred axial hits symmetric.
    if(a.body.geometry.kind==='box'&&(!b||b.body.geometry.kind==='box')&&
       (length(a.w)>0||length(cross(a.v,normal))>0)){
      for(const p of features(a.body).vertices){
        const q=b?support(b.body,normal,p):[p[0],floor,p[2]] as Vec3
        const delta=sub(q,p)
        if(length(delta)<=slop)contact(rows,a,b,p,normal,Math.max(0,dot(delta,normal)),h)
      }
    }
    if(!rows.length)contact(rows,a,b,point,normal,0,h)
    for(let i=0;i<iterations;i++)for(const row of rows)row.solve()
    impacts++
  }
  return {impacts,remaining}
}
