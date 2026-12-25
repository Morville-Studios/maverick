import {
  CharacterController3D, type CharacterControllerOptions3D, type CharacterInput3D,
  type CharacterObstacle3D, type CharacterState3D
} from './character.js'
import type { NavigationMesh3D } from './navigation-mesh.js'
import { clear, expand } from './navigation-search.js'
import type { Vec3 } from './scene.js'

export interface GroundOptions3D extends CharacterControllerOptions3D {
  surface?: NavigationMesh3D
  maxStep?: number
  crouchHeight?: number
  crouchSpeed?: number
  slideSpeed?: number
}
export interface GroundInput3D extends CharacterInput3D { crouch?: boolean }
export interface GroundObstacle3D extends CharacterObstacle3D {
  /** Stable unique ID. Supply current world bounds. */
  platform?: string
  /** Absolute rotation in radians about the top centre (+Y). Enables release momentum. */
  platformYaw?: number
}

const tolerance=1e-6
const up:Vec3=Object.freeze([0,1,0])

/** Reuses CharacterController3D's swept wall response, gravity, jump and speed limits.
 * The optional mesh supplies ground heights. Solid walls and ceilings remain boxes.
 */
export class GroundController3D extends CharacterController3D {
  readonly maxStep: number
  readonly crouchHeight: number
  readonly crouchSpeed: number
  readonly slideSpeed: number
  readonly surface?: NavigationMesh3D
  private support?: {id:string;origin:Vec3;yaw:number;velocity:Vec3}
  private momentum:Vec3=[0,0,0]
  /** Platform contribution to takeoff velocity in metres per second. */
  get platformVelocity():Vec3{return this.support?.velocity??this.momentum}
  private low=false
  private slipping=false
  private trapped=false
  private normal:Vec3=up

  constructor(options:GroundOptions3D={}){
    super(options)
    this.maxStep=options.maxStep??.25
    this.crouchHeight=options.crouchHeight??this.height*.6
    this.crouchSpeed=options.crouchSpeed??this.walkSpeed*.5
    this.slideSpeed=options.slideSpeed??this.walkSpeed
    this.surface=options.surface
    if(![this.maxStep,this.crouchHeight,this.crouchSpeed,this.slideSpeed].every(Number.isFinite)||
      this.maxStep<0||this.crouchHeight<=this.maxStep||this.crouchHeight>=this.height||
      this.crouchSpeed<=0||this.crouchSpeed>this.walkSpeed||this.slideSpeed<=0)
      throw new RangeError('Invalid ground settings')
  }
  get crouching(){return this.low}
  get activeHeight(){return this.low?this.crouchHeight:this.height}
  get groundNormal(){return this.normal}
  get sliding(){return this.slipping}
  get platform(){return this.support?.id}
  /** If a platform pushes into a ceiling the game decides recovery or damage. */
  get crushed(){return this.trapped}

  override step(dt:number,input:GroundInput3D,obstacles:readonly GroundObstacle3D[]):CharacterState3D {
    if(!Number.isFinite(dt)||dt<0||dt>.25||![input.x??0,input.z??0].every(Number.isFinite))
      throw new RangeError('Invalid ground step')
    const state=this.state
    const standing=expand(obstacles,this.radius,this.height)
    const platforms=new Map<string,GroundObstacle3D>()
    for(const obstacle of obstacles)if(obstacle.platform!==undefined){
      if(typeof obstacle.platform!=='string'||!obstacle.platform||platforms.has(obstacle.platform)||!Number.isFinite(obstacle.platformYaw??0))
        throw new RangeError('Invalid platform ID')
      platforms.set(obstacle.platform,obstacle)
    }
    if(dt===0)return state
    this.trapped=false
    let carry:Vec3=[0,0,0]
    const centre=(b:GroundObstacle3D):Vec3=>b.platformYaw===undefined?b.min:
      [(b.min[0]+b.max[0])/2,b.max[1],(b.min[2]+b.max[2])/2]
    if(this.support&&state.grounded){
      carry=this.support.velocity
      const platform=platforms.get(this.support.id)
      if(platform){
        const old=this.support.origin
        const next=centre(platform),delta=next.map((v,i)=>v-old[i])
        if(platform.platformYaw!==undefined){
          const turn=platform.platformYaw-this.support.yaw
          const yaw=Math.atan2(Math.sin(turn),Math.cos(turn)),omega=yaw/dt
          const x=state.x-old[0],z=state.z-old[2],s=Math.sin(yaw),c=Math.cos(yaw)
          const rx=x*c+z*s,rz=z*c-x*s
          carry=[delta[0]/dt+omega*rz,delta[1]/dt,delta[2]/dt-omega*rx]
          delta[0]+=rx-x;delta[2]+=rz-z
          state.heading+=yaw
        }
        this.sweep(delta,obstacles.filter(box=>box!==platform),this.activeHeight)
        this.trapped=!clear(state,state,expand(obstacles,this.radius,this.activeHeight))
      }
    }
    const previous=this.support?.id
    this.support=undefined
    this.low=!!input.crouch || this.low&&!clear(state,state,standing)
    const scale=this.crouchSpeed/this.walkSpeed/Math.max(1,Math.hypot(input.x??0,input.z??0))
    const intent=this.low?{x:(input.x??0)*scale,z:(input.z??0)*scale,run:false,jump:false}:input
    super.step(dt,intent,obstacles)
    if(state.grounded)for(const [id,box] of platforms){
      if(Math.abs(state.y-box.max[1])<=tolerance&&this.over(box,state.x,state.z)){
        this.support={id,origin:[...centre(box)],yaw:box.platformYaw??0,velocity:id===previous?carry:[0,0,0]}
        break
      }
    }
    if(state.grounded)this.momentum=[0,0,0]
    else if(previous){
      this.momentum=carry
      state.velocityY+=carry[1]
    }
    return state
  }

  private over(box:GroundObstacle3D,x:number,z:number){
    return x>box.min[0]-this.radius+tolerance&&x<box.max[0]+this.radius-tolerance&&
      z>box.min[2]-this.radius+tolerance&&z<box.max[2]+this.radius-tolerance
  }

  protected override integrate(dt:number,dx:number,dz:number,boxes:readonly GroundObstacle3D[]){
    const s=this.state,h=this.activeHeight
    dx+=this.momentum[0]*dt
    dz+=this.momentum[2]*dt
    const below=this.surface?.surfaceAt(s.x,s.z,s.y+tolerance)
    const onMesh=below&&Math.abs(s.y-below.y)<=tolerance
    const supported=s.velocityY<=0&&(onMesh||boxes.some(b=>this.over(b,s.x,s.z)&&Math.abs(b.max[1]-s.y)<=tolerance))
    this.slipping=false
    this.normal=up
    if(supported&&onMesh&&!below.walkable){
      const [nx,,nz]=below.normal,length=Math.hypot(nx,nz)
      const downhill=(dx*nx+dz*nz)/length
      const push=(Math.max(0,-downhill)+this.slideSpeed*dt)/length
      dx+=nx*push
      dz+=nz*push
    }
    // A higher disconnected floor can lie directly above the current one.
    // Follow only reachable inclines, even when running with a long stride.
    const travel=Math.hypot(dx,dz)
    const rise=onMesh?travel*Math.tan(this.surface!.maxSlopeRadians):0
    const stepLimit=Math.max(this.maxStep,rise)
    if(supported&&(dx||dz)){
      const x=s.x+dx,z=s.z+dz
      const ground=this.surface?.surfaceAt(x,z,s.y+stepLimit+tolerance)
        ?? (onMesh?this.surface?.surfaceAt(x,z,s.y+h):undefined)
      let target=s.y
      if(ground&&ground.y>s.y){
        if(!ground.walkable || ground.y>s.y+stepLimit+tolerance){
          dx=0;dz=0
        }else target=ground.y
      }
      for(const box of boxes){
        if(this.over(box,x,z)&&box.max[1]>target&&box.max[1]<=s.y+this.maxStep+tolerance)
          target=box.max[1]
      }
      if(target>s.y){
        const raised={x:s.x,y:target,z:s.z}
        const solids=expand(boxes,this.radius,h)
        if(clear(s,raised,solids)&&clear(raised,{x,y:target,z},solids))s.y=target
        else if(ground&&ground.y>s.y){dx=0;dz=0}
      }
    }
    const oldY=s.y
    if(supported){
      this.sweep([dx,0,dz],boxes,h)
      this.sweep([0,s.velocityY*dt,0],boxes,h)
    }else this.sweep([dx,s.velocityY*dt,dz],boxes,h)
    const hit=this.surface?.surfaceAt(s.x,s.z,Math.max(oldY,s.y)+tolerance)
    if(hit&&s.velocityY<=0&&(hit.y>=s.y-tolerance||
      supported&&onMesh&&!s.grounded&&s.y-hit.y<=Math.max(stepLimit,travel*Math.hypot(below.normal[0],below.normal[2])/below.normal[1])+tolerance)){
      s.y=hit.y
      s.velocityY=0
      this.normal=hit.normal
      this.slipping=!hit.walkable
      s.grounded=hit.walkable
    }
  }
}
