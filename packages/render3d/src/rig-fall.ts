import type {SolidPart} from './solid-types.js'
import type {Vec3} from './scene.js'
import type {BoundShape3D} from './physics.js'
import {type Body, bottom, movePair, separation, features, projectedGap} from './rig-contact.js'
import {type Joint, type RigLimit3D, Articulation, Motion, Constraint} from './rig-impulse.js'
import {type Q, zero, add, sub, mul, dot, cross, length, clamp, vector, compose, inverse, rotate, spun} from './rig-math.js'

const axes:Vec3[]=[[1,0,0],[0,1,0],[0,0,1]]
const up=axes[1]
const normalize=(v:Vec3)=>mul(v,1/length(v))
const tangent=(v:Vec3)=>normalize(cross(v,Math.abs(v[0])<.9?axes[0]:axes[1]))
const bias=(error:number,h:number)=>clamp(.32*error/h,-6,6)

function align(from:Vec3,to:Vec3):Q {
  const cosine=dot(from,to)
  if(cosine<-.999999)return [...tangent(to),0]
  const q=cross(from,to), w=1+cosine, size=Math.hypot(...q,w)
  return [...mul(q,1/size),w/size]
}

function swingLimit(rows:Constraint[],a:Motion,b:Motion,u:Vec3,v:Vec3,limit:number,h:number){
  const error=cross(u,v)
  const size=length(error), angle=Math.atan2(size,dot(u,v))
  if(angle<limit-.1)return
  const axis=size>1e-9?mul(error,1/size):tangent(u)
  rows.push(new Constraint(a,b,zero,axis,axis,angle<limit?(angle-limit)/h:bias(angle-limit,h),0))
}

function jointRows(rows:Constraint[],a:Motion,b:Motion,j:Joint,override:RigLimit3D|undefined,h:number){
  const qa=a.body.rotation, qb=b.body.rotation
  const ra=rotate(qa,vector(j.pivotA)), rb=rotate(qb,vector(j.pivotB))
  const error=sub(add(b.body.position,rb),add(a.body.position,ra))
  for(const axis of axes)
    rows.push(new Constraint(a,b,axis,cross(ra,axis),cross(rb,axis),bias(dot(axis,error),h)))

  const ua=override?.axisA??vector(j.axisA!), ub=override?.axisB??vector(j.axisB!)
  const u=rotate(qa,ua), v=rotate(qb,ub)
  if(override?.swing)swingLimit(rows,a,b,u,v,override.swing,h)
  else {
    const swing=cross(u,v), size=length(swing), cos=dot(u,v)
    const offset=size>1e-9?mul(swing,Math.atan2(size,cos)/size):cos<0?mul(tangent(u),Math.PI):zero
    const first=tangent(u)
    for(const axis of [first,cross(u,first)])
      rows.push(new Constraint(a,b,zero,axis,axis,bias(dot(axis,offset),h)))
  }
  for(const stop of override?.stops??[])
    swingLimit(rows,a,b,rotate(qa,stop.axisA),rotate(qb,stop.axisB),stop.angle,h)

  const rel=compose(compose(inverse(qa),qb),inverse(align(ub,ua)))
  const raw=2*Math.atan2(dot(ua,[rel[0],rel[1],rel[2]]),rel[3])
  const twist=Math.atan2(Math.sin(raw),Math.cos(raw))
  const [lo,hi]=override?.limitsRad??j.limitsRad
  if(twist>=hi-.1)rows.push(new Constraint(a,b,zero,u,u,twist<hi?(twist-hi)/h:bias(twist-hi,h),0))
  if(twist<=lo+.1){
    const reverse=mul(u,-1)
    rows.push(new Constraint(a,b,zero,reverse,reverse,twist>lo?(lo-twist)/h:bias(lo-twist,h),0))
  }
  if(j.stiffness||j.damping){
    const relative=dot(sub(b.w,a.w),u)
    const target=relative*Math.exp(-j.damping*h)-twist*j.stiffness*h
    if(twist+h*target<hi&&twist+h*target>lo)rows.push(new Constraint(a,b,zero,u,u,-target))
  }
}


type FinishImpact = () => Constraint | undefined

// A swept impact partway through the tick has two different velocities.
// Integrate with average travel, then restore the outgoing normal speed.
// Ignore later speculative hits that an earlier collision prevented.
function sweptRow(finish:FinishImpact[],a:Motion,b:Motion|undefined,n:Vec3,
  ta:Vec3,tb:Vec3,speed:number,fraction:number,outgoing:number){
  const target=speed*fraction+outgoing*(1-fraction)
  if(fraction>0)finish.push(()=>{
    const solved=dot(a.v,n)+dot(a.w,ta)-(b?dot(b.v,n)+dot(b.w,tb):0)
    if(Math.abs(solved-target)<=1e-7*Math.max(1,Math.abs(target)))
      return new Constraint(a,b,n,ta,tb,outgoing,0)
  })
  return new Constraint(a,b,n,ta,tb,target,0)
}

export function contact(rows:Constraint[],a:Motion,b:Motion|undefined,point:Vec3,n:Vec3,depth:number,h:number,finish?:FinishImpact[]){
  const ra=sub(point,a.body.position), rb=b?sub(point,b.body.position):zero
  const ta=cross(ra,n), tb=cross(rb,n)
  const speed=dot(a.v,n)+dot(a.w,ta)-(b?dot(b.v,n)+dot(b.w,tb):0)
  const restitution=b?Math.min(a.body.restitution,b.body.restitution):a.body.restitution
  const bounce=speed<-.5?-speed*restitution:0
  const target=depth<0?depth/h:Math.max(bounce,bias(Math.max(0,depth-.0001),h))
  const normal=finish&&depth<0&&speed<0&&speed*h<=depth
    ? sweptRow(finish,a,b,n,ta,tb,speed,depth/(speed*h),bounce)
    : new Constraint(a,b,n,ta,tb,target,0)
  rows.push(normal)
  if(depth<-.0001)return
  const friction=b?Math.sqrt(a.body.friction*b.body.friction):a.body.friction
  const first=tangent(n)
  for(const axis of [first,cross(n,first)])
    rows.push(new Constraint(a,b,axis,cross(ra,axis),cross(rb,axis),0,0,normal,friction))
}

export function support(shape:SolidPart,n:Vec3,other:Vec3):Vec3 {
  if(shape.hull)return shape.hull.support(n,other)
  const g=shape.geometry, p=shape.position
  if(g.kind==='sphere')return add(p,mul(n,g.radius))
  const local=rotate(inverse(shape.rotation),n), delta=rotate(inverse(shape.rotation),sub(other,p))
  const extent=(axis:Vec3,h:number)=>Math.abs(dot(local,axis))<1e-7?
    clamp(dot(delta,axis),-h,h):Math.sign(dot(local,axis))*h
  if(g.kind==='capsule')return add(add(p,mul(n,g.radius)),rotate(shape.rotation,mul(g.axis,extent(g.axis,g.height/2-g.radius))))
  const [x,y,z]=g.halfExtents
  return add(p,rotate(shape.rotation,[extent(axes[0],x),extent(axes[1],y),extent(axes[2],z)]))
}

function ground(rows:Constraint[],a:Motion,shape:SolidPart,floor:number,h:number,finish?:FinishImpact[],sweep=false){
  const g=shape.geometry, p=shape.position
  function at(center:Vec3,r=0){
    const depth=floor-center[1]+r
    const normalSpeed=a.v[1]+dot(a.w,cross(sub(center,a.body.position),up))
    if(sweep&&depth<0&&(depth<-.0001||normalSpeed*h<-.0001))return
    if(depth>=Math.min(-.002,normalSpeed*h-.0001))contact(rows,a,undefined,[center[0],center[1]-r,center[2]],up,depth,h,finish)
  }
  if(shape.hull)for(const vertex of shape.hull.vertices)at(vertex)
  else if(g.kind==='sphere')at(p,g.radius)
  else if(g.kind==='capsule'){
    const offset=mul(rotate(shape.rotation,g.axis),g.height/2-g.radius)
    at(add(p,offset),g.radius)
    at(sub(p,offset),g.radius)
  }else{
    const [x,y,z]=g.halfExtents
    for(const dx of [-x,x])for(const dy of [-y,y])for(const dz of [-z,z])
      at(add(p,rotate(shape.rotation,[dx,dy,dz])))
  }
}

export const reach=(b:BoundShape3D)=>b.geometry.kind==='sphere'?b.geometry.radius:
  b.geometry.kind==='capsule'?b.geometry.height/2:length(b.geometry.halfExtents)
const solid=(b:BoundShape3D)=>!['trigger','hitbox','hurtbox'].includes(b.role)

export function proxies(body:Body,config:Articulation):BoundShape3D[]{
  if(body.solid)return Array.from({length:body.solid.count},(_,i)=>body.solid!.part(body,i))
  const extras=config.probes.get(body.id)
  return extras?[body,...extras.map(({offset,radius})=>({...body,
    position:add(body.position,rotate(body.rotation,offset)), geometry:{kind:'sphere' as const,radius}}))]:[body]
}

// A resting pair can touch exactly after projection. Keep a small contact
// margin against fixed geometry so gravity does not accumulate free-fall speed.
export function marginShape(shape:BoundShape3D,epsilon:number):BoundShape3D {
  const g=shape.geometry
  return {...shape,geometry:g.kind==='box'?{...g,halfExtents:add(g.halfExtents,[epsilon,epsilon,epsilon])}:
    g.kind==='capsule'?{...g,height:g.height+2*epsilon,radius:g.radius+epsilon}:{...g,radius:g.radius+epsilon}}
}

// For parallel box faces the resultant normal force may act anywhere on the
// shared rectangle. Apply it at the centre and bound the two tipping moments
// by the corresponding half spans. This avoids injecting spin from corner order.
function faceContacts(rows:Constraint[],a:Motion,b:Motion,x:BoundShape3D,y:BoundShape3D,n:Vec3,h:number,depth:number){
  if(x.geometry.kind!=='box'||y.geometry.kind!=='box')return false
  const dx=rotate(inverse(x.rotation),n),dy=rotate(inverse(y.rotation),n)
  const i=dx.findIndex(c=>Math.abs(c)>.99999),j=dy.findIndex(c=>Math.abs(c)>.99999)
  if(i<0||j<0)return false
  const nx=mul(rotate(x.rotation,axes[i]),Math.sign(dx[i]))
  const ny=mul(rotate(y.rotation,axes[j]),Math.sign(dy[j]))
  const faceA=sub(x.position,mul(nx,x.geometry.halfExtents[i]))
  const faceB=add(y.position,mul(ny,y.geometry.halfExtents[j]))
  const offset=sub(faceB,faceA)
  let point=add(faceA,mul(n,dot(offset,n)*.5))
  const spans:{axis:Vec3;half:number}[]=[]
  for(let k=0;k<3;k++)if(k!==i){
    const along=rotate(x.rotation,axes[k])
    const m=rotate(inverse(y.rotation),along).findIndex(c=>Math.abs(c)>.99999)
    if(m<0)return false
    const s=dot(offset,along),u=x.geometry.halfExtents[k],v=y.geometry.halfExtents[m]
    const lo=Math.max(-u,s-v),hi=Math.min(u,s+v)
    if(hi<=lo)return false
    point=add(point,mul(along,(hi+lo)*.5))
    spans.push({axis:cross(along,n),half:(hi-lo)*.5})
  }
  const index=rows.length
  contact(rows,a,b,point,n,Math.max(0,depth),h)
  // Relax angular error gradually to avoid exciting tall stacks.
  const tilt=cross(nx,ny)
  for(const {axis,half} of spans)
    rows.push(new Constraint(a,b,zero,axis,axis,bias(dot(tilt,axis),h)*.1,0,rows[index],half))
  return true
}

function collide(rows:Constraint[],a:Motion,b:Motion|undefined,x:SolidPart,y:SolidPart,h:number,world=false){
  const d=sub(x.position,y.position), max=reach(x)+reach(y)
  const margin=b&&!world?0:.00005
  if(dot(d,d)>=(max+margin)*(max+margin))return 0
  const plane=x.hull||y.hull?projectedGap(features(x),features(y),d):undefined
  const push=plane?(plane.gap<margin?mul(plane.normal,margin-plane.gap):undefined):separation(x,margin?marginShape(y,margin):y)
  if(!push)return 0
  const depth=length(push), n=mul(push,1/depth)
  if(world&&b&&faceContacts(rows,a,b,x,y,n,h,depth-margin))return depth>margin?1:0
  const px=support(x,mul(n,-1),y.position), py=support(y,n,px)
  const point=mul(add(support(x,mul(n,-1),py),py),.5)
  // Subtracting the speculative margin can make exact contact slightly negative.
  // A speculative constraint would then erase the normal rebound velocity.
  const gap = depth-margin
  contact(rows,a,b,point,n,Math.abs(gap)<=Number.EPSILON*Math.max(1,max)*8?0:gap,h)
  return depth>margin?1:0
}

// Sort only large worlds. Restore insertion order before generating constraint
// rows so the iterative solver and worker replays agree with the small-world path.
function broadPhase(shapes:BoundShape3D[][]){
  const pairs=shapes.map(()=>[] as number[])
  const bounds=shapes.map((parts,index)=>{
    const [x,y,z]=parts[0].position
    let radius=reach(parts[0])+.00005
    for(let i=1;i<parts.length;i++)radius=Math.max(radius,
      length(sub(parts[i].position,parts[0].position))+reach(parts[i])+.00005)
    return {index,lo:x-radius,hi:x+radius,radius,y,z}
  }).sort((a,b)=>a.lo-b.lo)
  for(let i=0;i<bounds.length;i++){
    const a=bounds[i]
    for(let j=i+1;j<bounds.length&&bounds[j].lo<=a.hi;j++){
      const b=bounds[j],r=a.radius+b.radius
      if(Math.abs(a.y-b.y)>r||Math.abs(a.z-b.z)>r)continue
      pairs[a.index].push(b.index)
      pairs[b.index].push(a.index)
    }
  }
  for(const list of pairs)if(list.length>1)list.sort((a,b)=>a-b)
  return pairs
}

function contacts(rows:Constraint[],all:Motion[],config:Articulation,obstacles:readonly BoundShape3D[],floor:number,h:number,finish?:FinishImpact[],continuous?:ReadonlySet<string>){
  let count=0
  const shapes=all.map(a=>proxies(a.body,config))
  const pairs=all.length>32?broadPhase(shapes):undefined
  const linked=new Set<Motion>()
  if(pairs&&finish)for(const row of rows){
    linked.add(row.a)
    if(row.b)linked.add(row.b)
  }
  for(let i=0;i<all.length;i++){
    const a=all[i], x=a.body
    if(!a.im||!solid(x))continue
    // A motionless isolated sphere resting exactly on the plane needs
    // only its vertical impulse. Keep all linked or sliding bodies on the
    // normal solver path. Sweeps still see and can wake this body.
    if(finish&&pairs&&!pairs[i].length&&!linked.has(a)&&!obstacles.length&&
      !x.solid&&shapes[i].length===1&&x.geometry.kind==='sphere'&&x.position[1]===floor+x.geometry.radius&&
      !a.v[0]&&!a.v[2]&&a.v[1]<=0&&(a.v[1]>=-.5||!x.restitution)&&
      !a.w[0]&&!a.w[1]&&!a.w[2]){
      a.v[1]=0
      continue
    }
    for(const p of shapes[i]){
      ground(rows,a,p,floor,h,finish,continuous?.has(x.id))
      for(const obstacle of obstacles)if((x.group&obstacle.accepts)&&(obstacle.group&x.accepts))
        count+=collide(rows,a,undefined,p,obstacle,h)
      const list=pairs?.[i]
      for(let k=0;k<(list?.length??all.length);k++){
        const j=list?list[k]:k
        const b=all[j],y=b.body
        if(i===j||(b.im&&j<i)||!(x.group&y.accepts)||!(y.group&x.accepts)||
          x.excludes.includes(y.id)||y.excludes.includes(x.id)||!solid(y))continue
        for(const q of shapes[j])count+=collide(rows,a,b,p,q,h,!!finish)
      }
    }
  }
  return count
}

function project(b:Body,config:Articulation,obstacles:readonly BoundShape3D[],floor:number){
  if(!solid(b))return
  // A new collision may first occur during integration. Project each support,
  // using its position after the preceding support was moved.
  if(obstacles.length){
    const start=b.position
    for(const p of proxies(b,config)){
      const offset=sub(p.position,start)
      for(const obstacle of obstacles)if((b.group&obstacle.accepts)&&(obstacle.group&b.accepts)){
        const push=separation(p===b?p:{...p,position:add(b.position,offset)},obstacle)
        if(push)b.position=add(b.position,push)
      }
    }
  }
  const depth=Math.max(...proxies(b,config).map(p=>floor-bottom(p)))
  if(depth>0)b.position=add(b.position,[0,depth,0])
}

function advance(a:Motion,config:Articulation,obstacles:readonly BoundShape3D[],floor:number,h:number,moved:boolean){
  const b=a.body
  b.velocity=a.v
  b.angular=mul(a.w,Math.exp(-h))
  if(!moved){
    b.position=add(b.position,mul(a.v,h))
    b.rotation=spun(b.rotation,b.angular,h)
  }
  project(b,config,obstacles,floor)
}

// Integration introduces a residual pivot gap, especially on a hard landing.
// Project only the position residual without adding kinetic energy.
function stabilize(bodies:Map<string,Body>,joints:readonly Joint[],config:Articulation,obstacles:readonly BoundShape3D[],floor:number,passes:number){
  const offsets=joints.map(j=>{
    const a=bodies.get(j.a)!, b=bodies.get(j.b)!
    return {a,b,d:sub(rotate(b.rotation,vector(j.pivotB)),rotate(a.rotation,vector(j.pivotA)))}
  })
  for(let i=0;i<passes;i++){
    let moved=false
    for(const {a,b,d} of offsets){
      const delta=add(sub(b.position,a.position),d)
      if(dot(delta,delta)<1e-8)continue
      moved=true
      movePair(a,b,delta,a.dynamic?a.inverseMass:0,b.dynamic?b.inverseMass:0)
    }
    if(!moved)return
    for(const b of bodies.values())if(b.dynamic)project(b,config,obstacles,floor)
  }
}

/** Velocity impulses transfer linear and angular momentum through linked pivots. */
export function stepFall(bodies:Map<string,Body>,joints:readonly Joint[],config:Articulation,
  obstacles:readonly BoundShape3D[],floor:number,h:number,iterations:number,
  extraRows?:(motions:ReadonlyMap<string,Motion>,rows:Constraint[],finish:FinishImpact[])=>void,
  sweep?:{ids:ReadonlySet<string>;advance:(motions:Motion[])=>number}){
  const motions=new Map<string,Motion>()
  for(const [id,body] of bodies)motions.set(id,new Motion(body))
  const all=[...motions.values()], rows:Constraint[]=[]
  for(const j of joints){
    const a=motions.get(j.a)!,b=motions.get(j.b)!
    if(a.im||b.im)jointRows(rows,a,b,j,config.limits.get(j.id),h)
  }
  // Legacy rig falls keep their original contact and settling policy.
  const finish:FinishImpact[]|undefined=extraRows?[]:undefined
  if(extraRows&&finish)extraRows(motions,rows,finish)
  let count=contacts(rows,all,config,obstacles,floor,h,finish,sweep?.ids)
  for(let iteration=0;iteration<iterations;iteration++)
    for(const row of rows)row.solve()
  if(sweep)count+=sweep.advance(all)
  for(const a of all)if(a.im)advance(a,config,obstacles,floor,h,!!sweep)
  if(finish?.length){
    const outgoing=finish.map(complete=>complete()).filter((row):row is Constraint=>row!==undefined)
    for(let i=0;i<iterations;i++)for(const row of outgoing)row.solve()
    // advance shares a.v with the body. Angular damping creates a separate vector.
    for(const a of all)if(a.im)a.body.angular=mul(a.w,Math.exp(-h))
  }
  stabilize(bodies,joints,config,obstacles,floor,Math.min(4,iterations))
  return count
}
