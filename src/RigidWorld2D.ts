import {castShape2D} from './ShapeCast2D';
import { colliderParts, cross, dot, nearestOnEdge, offset, shapeContact2D, sub, transform2D,
  type Collider2D, type Pose2D, type XY } from './ShapeContact2D';

export interface RigidOptions2D extends Pose2D {
  shape: Collider2D;
  /** Zero mass fixes the body. */
  mass?: number;
  inertia?: number;
  velocity?: XY;
  spin?: number;
  restitution?: number;
  friction?: number;
}
function inertiaAboutPivot(shape:Collider2D,mass:number){
  if(shape.kind==='circle')return mass*shape.radius**2/2;
  if(shape.kind==='segment')return mass*(dot(shape.a,shape.a)+dot(shape.a,shape.b)+dot(shape.b,shape.b))/3;
  let weight=0,moment=0;
  for(const part of colliderParts(shape))part.forEach((a,i)=>{
    const b=part[(i+1)%part.length],v=cross(a,b);
    weight+=v; moment+=v*(dot(a,a)+dot(a,b)+dot(b,b));
  });
  return mass*moment/(6*weight);
}
export class RigidBody2D implements Pose2D {
  x:number; y:number; angle:number; spin:number;
  velocity:XY;
  readonly inverseMass:number;
  readonly inverseInertia:number;
  readonly shape:Collider2D;
  readonly friction:number;
  readonly restitution:number;
  sleeping=false;
  private quiet=0;
  constructor(options:RigidOptions2D){
    const {mass=1,shape,x,y,angle=0,spin=0,velocity={x:0,y:0},restitution=0,friction=.4}=options;
    colliderParts(shape);
    const inertia=options.inertia??inertiaAboutPivot(shape,mass);
    if(![mass,inertia,x,y,angle,spin,velocity.x,velocity.y,restitution,friction].every(Number.isFinite)
      ||mass<0||mass>0&&inertia<=0||friction<0||restitution<0||restitution>1)throw RangeError('Invalid body');
    this.shape=shape; this.x=x; this.y=y; this.angle=angle; this.spin=spin;
    this.velocity={...velocity}; this.restitution=restitution; this.friction=friction;
    this.inverseMass=mass?1/mass:0; this.inverseInertia=mass?1/inertia:0;
  }
  velocityAt(p:XY){return offset(this.velocity,{x:this.y-p.y,y:p.x-this.x},this.spin);}
  impulse(j:XY,p:XY=this){
    if(!this.inverseMass||!j.x&&!j.y)return;
    if(this.sleeping)this.quiet=0;
    this.sleeping=false;
    this.velocity=offset(this.velocity,j,this.inverseMass);
    this.spin+=cross(sub(p,this),j)*this.inverseInertia;
  }
  wake(){
    this.quiet=0;
    this.sleeping=false;
  }
  /** @internal */
  settle(dt:number){
    if(Math.hypot(this.velocity.x,this.velocity.y,this.spin)>.001)this.quiet=0;
    else if((this.quiet+=dt)>=.5){
      this.velocity={x:0,y:0}; this.spin=0; this.sleeping=true;
    }
  }
}

export type Joint2D = {a:RigidBody2D;b:RigidBody2D} & (
  | {kind:'pin'; length:number}
  | {kind:'groove'; from:XY; to:XY}
  | {kind:'spring'; length:number; stiffness:number; damping:number});
function constrain(link:Joint2D,dt:number){
  const {a,b}=link,w=a.inverseMass+b.inverseMass;
  const target=link.kind==='groove'?nearestOnEdge(b,transform2D(link.from,a),transform2D(link.to,a)):a;
  const delta=sub(b,target),distance=Math.hypot(delta.x,delta.y);
  if(!distance||!w)return;
  const n={x:delta.x/distance,y:delta.y/distance};
  const error=distance-(link.kind==='groove'?0:link.length);
  const speed=dot(sub(b.velocity,a.velocity),n);
  const j=link.kind==='spring'?dt*(link.stiffness*error+link.damping*speed):speed/w;
  if(link.kind!=='spring'){
    a.x+=n.x*error*a.inverseMass/w; a.y+=n.y*error*a.inverseMass/w;
    b.x-=n.x*error*b.inverseMass/w; b.y-=n.y*error*b.inverseMass/w;
  }
  a.impulse({x:j*n.x,y:j*n.y}); b.impulse({x:-j*n.x,y:-j*n.y});
}
function resolve(a:RigidBody2D,b:RigidBody2D){
  const w=a.inverseMass+b.inverseMass;
  if(!w||(!a.inverseMass||a.sleeping)&&(!b.inverseMass||b.sleeping))return;
  const hit=shapeContact2D(a.shape,a,b.shape,b);
  if(!hit)return;
  const {normal:n,depth,point:p}=hit;
  a.x-=n.x*depth*a.inverseMass/w; a.y-=n.y*depth*a.inverseMass/w;
  b.x+=n.x*depth*b.inverseMass/w; b.y+=n.y*depth*b.inverseMass/w;
  const response=(axis:XY)=>-dot(sub(b.velocityAt(p),a.velocityAt(p)),axis)/
    (w+cross(sub(p,a),axis)**2*a.inverseInertia+cross(sub(p,b),axis)**2*b.inverseInertia);
  const apply=(axis:XY,j:number)=>{
    a.impulse({x:-j*axis.x,y:-j*axis.y},p);
    b.impulse({x:j*axis.x,y:j*axis.y},p);
  };
  const j=response(n)*(1+Math.max(a.restitution,b.restitution));
  if(j<=0)return;
  apply(n,j);
  const t={x:-n.y,y:n.x},limit=j*Math.sqrt(a.friction*b.friction);
  apply(t,Math.max(-limit,Math.min(limit,response(t))));
  // Rolling resistance at a compressive contact opposes relative spin.
  const torque=Math.max(-limit*.01,Math.min(limit*.01,(a.spin-b.spin)/(a.inverseInertia+b.inverseInertia)));
  a.spin-=torque*a.inverseInertia; b.spin+=torque*b.inverseInertia;
}

/** Fixed steps in seconds. Centres and velocities use logical pixels. */
export class RigidWorld2D {
  private bodies:RigidBody2D[]=[];
  // A fixed support can move through its public pose, even without an impulse.
  private supports=new Map<RigidBody2D,Pose2D>();
  private links=new Set<Joint2D>();
  private lastGravity:XY;
  constructor(public gravity:XY={x:0,y:980}){this.lastGravity={...gravity};}
  // A removed support can hold an entire stack through indirect contacts.
  private wakeSleeping(){
    for(const b of this.bodies)if(b.sleeping)b.wake();
  }
  add(options:RigidOptions2D){
    const body=new RigidBody2D(options);
    this.bodies.push(body);
    if(!body.inverseMass)this.supports.set(body,{x:body.x,y:body.y,angle:body.angle});
    return body;
  }
  cast(shape:Collider2D,from:Pose2D,to:XY,include?:(body:RigidBody2D)=>boolean){
    return castShape2D(this.bodies,shape,from,to,include);
  }
  remove(body:RigidBody2D){
    if(!this.bodies.includes(body))return;
    this.wakeSleeping();
    this.supports.delete(body);
    this.bodies=this.bodies.filter(b=>b!==body);
    this.links.forEach(link=>{if(link.a===body||link.b===body)this.links.delete(link);});
  }
  connect(link:Joint2D){
    if(link.a===link.b||!this.bodies.includes(link.a)||!this.bodies.includes(link.b)||
      link.kind!=='groove'&&!(link.length>=0&&Number.isFinite(link.length))||
      link.kind==='spring'&&!(link.stiffness>0&&link.damping>=0&&Number.isFinite(link.stiffness+link.damping)))
      throw RangeError('Invalid joint');
    this.links.add(link);
    return ()=>{
      const removed=this.links.delete(link);
      if(removed)this.wakeSleeping();
      return removed;
    };
  }
  step(dt:number){
    if(!(dt>0&&dt<=.25))throw RangeError('Invalid fixed step');
    const {x,y}=this.gravity;
    if(!Number.isFinite(x)||!Number.isFinite(y))throw RangeError('Invalid gravity');
    let moved=false;
    this.supports.forEach((pose,body)=>{
      if(body.x===pose.x&&body.y===pose.y&&body.angle===pose.angle)return;
      moved=true;
      pose.x=body.x;pose.y=body.y;pose.angle=body.angle;
    });
    if(moved||x!==this.lastGravity.x||y!==this.lastGravity.y){
      this.wakeSleeping();
      this.lastGravity={x,y};
    }
    this.links.forEach(link=>{if(link.kind==='spring')constrain(link,dt);});
    const bounds=this.bodies.map(body=>{
      if(body.inverseMass&&!body.sleeping){
        body.x+=(body.velocity.x+this.gravity.x*dt/2)*dt;
        body.y+=(body.velocity.y+this.gravity.y*dt/2)*dt;
        body.angle+=body.spin*dt;
        body.velocity=offset(body.velocity,this.gravity,dt);
      }
      const radius=body.shape.kind==='circle'?body.shape.radius:
        Math.max(...colliderParts(body.shape).map(part=>Math.max(...part.map(p=>Math.hypot(p.x,p.y)))));
      return {body,min:body.x-radius,max:body.x+radius,radius};
    }).sort((a,b)=>a.min-b.min);
    bounds.forEach((a,i)=>{
      for(let j=i+1;j<bounds.length&&bounds[j].min<=a.max;j++){
        const b=bounds[j];
        if(Math.abs(a.body.y-b.body.y)<=a.radius+b.radius)resolve(a.body,b.body);
      }
    });
    this.links.forEach(link=>{if(link.kind!=='spring')constrain(link,dt);});
    for(const b of this.bodies)if(b.inverseMass&&!b.sleeping)b.settle(dt);
  }
}
