import type { Vec3 } from './scene.js'
import {add,sub,mul,dot,compose,inverse,rotate,clamp,zero,vector,length} from './rig-math.js'
import {PhysicsWorld3D,type PhysicsWorldOptions3D} from './physics-world.js'
import {Constraint,type Motion} from './rig-impulse.js'
import type {SurfaceHit} from './surface-sweep.js'
import type {SolidSurface3D} from './solid-surface.js'

export interface ForceZone3D {
  id:string; min:Vec3; max:Vec3; priority:number
  mode:'add'|'replace'
  gravity?:Vec3; damping?:number
}
export interface Fluid3D {
  density:number
  /** World surface elevation, flow velocity and linear drag coefficient. */
  level:number; velocity?:Vec3; drag:number
}
export type FloatShape3D = {kind:'sphere';radius:number} |
  {kind:'cylinder';radius:number;height:number} | {kind:'box';size:Vec3}

/** Vertical hydrostatic displacement. Spheres use the exact submerged cap. */
export function buoyancy3D(shape:FloatShape3D,center:Vec3,velocity:Vec3,water:Fluid3D,g=9.81){
  const h=shape.kind==='box'?shape.size[1]:shape.kind==='sphere'?2*shape.radius:shape.height
  const depth=clamp(water.level-center[1]+h/2,0,h)
  const volume=shape.kind==='sphere'?Math.PI*depth**2*(shape.radius-depth/3):
    depth*(shape.kind==='box'?shape.size[0]*shape.size[2]:Math.PI*shape.radius**2)
  if(!(h>0&&volume>=0&&water.density>0&&water.drag>=0))throw RangeError('Invalid fluid or volume')
  const force=volume?add([0,g*water.density*volume,0],mul(sub(water.velocity??zero,velocity),water.drag*volume)):zero
  return {force,depth,volume}
}

/** Apply zones from lowest priority upwards. Equal priorities use lexical ID order. */
export class ForceField3D {
  private readonly zones:ForceZone3D[]
  constructor(zones:readonly ForceZone3D[]){
    if(new Set(zones.map(z=>z.id)).size!==zones.length)throw RangeError('Duplicate zone')
    this.zones=zones.map(z=>{
      if(!z.id||!Number.isFinite(z.priority)||!((z.damping??0)>=0&&Number.isFinite(z.damping??0))||
        vector(z.min).some((low,i)=>low>vector(z.max)[i]))throw RangeError('Invalid zone')
      if(z.gravity)vector(z.gravity)
      return structuredClone(z)
    }).sort((a,b)=>a.priority-b.priority||(a.id<b.id?-1:1))
  }
  sample(position:Vec3,gravity:Vec3,damping=0){
    for(const z of this.zones){
      if(position.some((v,i)=>v<z.min[i]||v>z.max[i]))continue
      if(z.gravity)gravity=z.mode==='add'?add(gravity,z.gravity):z.gravity
      if(z.damping!==undefined)damping=(z.mode==='add'?damping:0)+z.damping
    }
    return {gravity,damping}
  }
}

export interface DriveAxis3D {
  /** Equal ends lock an axis. Omit speed for free movement within the limits. */
  limits?:readonly [number,number]
  speed?:number
}
type Axes=readonly [DriveAxis3D,DriveAxis3D,DriveAxis3D]
export interface AxisJoint3D {
  id:string; a:string;b:string; linear:Axes;angular:Axes
  breakImpulse?:number
}
export function sliderJoint3D(id:string,a:string,b:string,axis:0|1|2,drive:DriveAxis3D):AxisJoint3D {
  const lock:DriveAxis3D={limits:[0,0]}
  const linear:[DriveAxis3D,DriveAxis3D,DriveAxis3D]=[lock,lock,lock]
  linear[axis]=drive
  return {id,a,b,linear,angular:[lock,lock,lock]}
}
export interface PhysicsEffectsOptions3D extends PhysicsWorldOptions3D {
  field?:ForceField3D
  damping?:number
  drives?:readonly AxisJoint3D[]
  /** Linear sweeps against static triangles using each body's end-of-tick orientation. */
  surfaces?:readonly SolidSurface3D[]
  floats?:readonly {id:string;shape:FloatShape3D;water:(position:Vec3,seconds:number)=>Fluid3D|undefined}[]
}
const axes:Vec3[]=[[1,0,0],[0,1,0],[0,0,1]]
/** Additional constraint rows share the main world's fixed clock and sequential impulse solver. */
export class PhysicsEffects3D extends PhysicsWorld3D {
  private readonly drives=new Map<string,AxisJoint3D>()
  private readonly pending=new Map<string,Constraint[]>()
  private broken:string[]=[]
  private readonly field:ForceField3D
  constructor(private readonly options:PhysicsEffectsOptions3D){
    super(options)
    if(options.surfaces?.length&&Array.from(this.bodies.values()).some(body=>body.dynamic&&body.solid))
      throw RangeError('Static triangle sweeps require a sphere, box or capsule mover. Use fixed world bodies for solids.')
    this.field=options.field??new ForceField3D([])
    for(const joint of options.drives??[]){
      if(this.drives.has(joint.id)||joint.a===joint.b||!this.bodies.has(joint.a)||!this.bodies.has(joint.b)
        ||(joint.breakImpulse??1)<=0)throw RangeError('Invalid joint')
      for(const {limits,speed} of [...joint.angular,...joint.linear]){
        if(limits&&(!limits.every(Number.isFinite)||limits[0]>limits[1])||!Number.isFinite(speed??0))
          throw RangeError('Invalid drive axis')
      }
      this.drives.set(joint.id,structuredClone(joint))
    }
  }
  takeBreaks(){return this.broken.splice(0)}
  /** @internal */
  protected override constrain(motions:ReadonlyMap<string,Motion>,rows:Constraint[],dt:number){
    for(const j of this.drives.values()){
      const a=motions.get(j.a)!,b=motions.get(j.b)!,qa=a.body.rotation
      const q=compose(inverse(qa),b.body.rotation)
      const angle=2*Math.atan2(Math.hypot(q[0],q[1],q[2]),Math.abs(q[3]))*(q[3]<0?-1:1)
      const d=sub(b.body.position,a.body.position),dv=sub(b.v,a.v),dw=sub(b.w,a.w)
      const group:Constraint[]=[]
      for(const angular of [false,true])for(let i=0;i<3;i++){
        const {limits,speed}=(angular?j.angular:j.linear)[i]
        const axis=rotate(qa,axes[i])
        const pos=angular?q[i]*angle/(Math.hypot(q[0],q[1],q[2])||1):dot(axis,d)
        const v=dot(axis,angular?dw:dv)
        let target=speed??v
        if(limits)target=clamp(target,(limits[0]-pos)/dt,(limits[1]-pos)/dt)
        if(speed===undefined&&(!limits||target===v&&limits[0]!==limits[1]))continue
        group.push(angular?new Constraint(b,a,zero,axis,axis,target):new Constraint(b,a,axis,zero,zero,target))
      }
      rows.push(...group)
      if(j.breakImpulse!==undefined)this.pending.set(j.id,group)
    }
  }
  override step(){
    const dt=this.secondsPerTick
    const starts=new Map<string,Vec3>()
    for(const body of this.bodies.values())if(body.dynamic){
      const {gravity,damping}=this.field.sample(body.position,this.gravity,this.options.damping)
      body.velocity=add(mul(body.velocity,Math.exp(-dt*damping)),mul(sub(gravity,this.gravity),dt))
      if(this.options.surfaces?.length)starts.set(body.id,body.position)
    }
    for(const {id,shape,water} of this.options.floats??[]){
      const s=this.state(id),fluid=water(s.position,this.tick*dt)
      if(fluid)this.impulse(id,mul(buoyancy3D(shape,s.position,s.velocity,fluid,length(this.gravity)).force,dt))
    }
    let count=super.step()
    for(const [id,rows] of this.pending){
      if(Math.hypot(...rows.map(r=>r.applied))>=this.drives.get(id)!.breakImpulse!){
        this.drives.delete(id);this.broken.push(id)
      }
    }
    this.pending.clear()
    for(const [id,p] of starts){
      const b=this.bodies.get(id)!
      let start=p,delta=sub(b.position,p)
      // Resolve the earliest impact before sliding along the remainder.
      // Withhold residual motion if a tight corner exhausts the contact limit.
      for(let pass=0;pass<8;pass++){
        let best:SurfaceHit|undefined,id=''
        for(const surface of this.options.surfaces??[]){
          const hit=surface.approaching(b,start,delta)
          if(hit&&(!best||hit.fraction<best.fraction||hit.fraction===best.fraction&&surface.id<id)){
            best=hit
            id=surface.id
          }
        }
        if(!best){b.position=add(start,delta);break}
        const {normal,center,fraction}=best
        const speed=dot(b.velocity,normal)
        if(speed<0)b.velocity=sub(b.velocity,mul(normal,speed*(1+b.restitution)))
        b.position=start=center
        delta=mul(sub(delta,mul(normal,dot(delta,normal))),1-fraction)
        count++
        if(length(delta)<1e-10)break
      }
    }
    return count
  }
}
