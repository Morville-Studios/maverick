import {penetration} from './rig-contact.js'
import {add,sub,mul,dot,length,zero,vector} from './rig-math.js'
import type {Vec3} from './scene.js'
import type {BoundShape3D} from './physics.js'

export interface ThrowableOptions3D {
  radius:number
  gravity?:number
  restitution?:number
  friction?:number
  /** Fixed world-space oriented shapes. */
  obstacles?:readonly Pick<BoundShape3D,'position'|'rotation'|'geometry'>[]
}

const step=1/120
function limited(v:Vec3,max:number){
  const speed=length(v)
  return speed>max?mul(v,max/speed):v
}

/** A sphere in metres, with +Y up. Supply hand targets in world space.
 * A held sphere moves to the target and still collides with the environment. */
export class ThrowableSphere3D {
  private point:Vec3
  private speed:Vec3=zero
  private remainder=0
  private hand?:Vec3
  private motion:Vec3=zero
  private readonly gravity:number
  private readonly bounce:number
  private readonly friction:number
  private readonly obstacles:NonNullable<ThrowableOptions3D['obstacles']>
  readonly radius:number
  constructor(position:Vec3,{radius,gravity=9.81,restitution=.72,friction=.42,obstacles=[]}:ThrowableOptions3D){
    if(![radius,gravity,restitution,friction].every(Number.isFinite)||radius<.01||gravity<0||
      restitution<0||restitution>1||friction<0||friction>1)throw RangeError('Invalid throwable settings')
    this.point=vector(position)
    this.radius=radius
    this.gravity=gravity
    this.bounce=restitution
    this.friction=friction
    this.obstacles=obstacles
  }
  get position(){return this.point}
  get velocity(){return this.speed}
  get held(){return !!this.hand}
  reset(position:Vec3){
    this.point=vector(position)
    this.release(zero)
    this.remainder=0
  }
  grab(target:Vec3){
    this.hand=vector(target)
    this.motion=this.speed=zero
  }
  /** Use estimated hand velocity, an explicit m/s vector, or [0,0,0] for cancellation. */
  release(velocity:Vec3=this.motion){
    this.speed=limited(vector(velocity),32)
    this.hand=undefined
    this.motion=zero
  }
  advance(seconds:number,target?:Vec3){
    if(!Number.isFinite(seconds)||seconds<0||seconds>1)throw RangeError('Expected elapsed seconds in [0,1]')
    const last=this.hand
    if(last&&seconds){
      // An omitted target keeps the hand still. Decay the previous swing.
      this.hand=target?vector(target):last
      const v=limited(mul(sub(this.hand,last),1/seconds),20)
      this.motion=add(this.motion,mul(sub(v,this.motion),1-Math.exp(-seconds*32)))
    }
    this.remainder+=seconds
    while(this.remainder+1e-10>=step){
      this.remainder-=step
      if(this.hand){
        const goal=last&&seconds?add(this.hand,mul(sub(last,this.hand),Math.max(0,this.remainder)/seconds)):this.hand
        this.speed=limited(mul(sub(goal,this.point),24),12)
      }else this.speed=limited(add(this.speed,[0,-this.gravity*step,0]),32)
      const slices=Math.max(1,Math.ceil(length(this.speed)*step/this.radius))
      for(let i=0;i<slices;i++){
        this.point=add(this.point,mul(this.speed,step/slices))
        for(const obstacle of this.obstacles){
          const offset=penetration(this.point,this.radius,obstacle)
          if(!offset)continue
          this.point=add(this.point,offset)
          const n=mul(offset,1/length(offset))
          const normal=dot(this.speed,n)
          if(normal>=0)continue
          const tangential=sub(this.speed,mul(n,normal))
          const drag=Math.min(1,this.friction*(-normal)/Math.max(1e-8,length(tangential)))
          const rebound=this.held||normal>-.45?0:-normal*this.bounce
          this.speed=add(mul(tangential,1-drag),mul(n,rebound))
        }
      }
    }
    return this.point
  }
}
