import {type FixedInputFrame, SaveManager} from '@morvillestudios/maverick'
import {CharacterController3D, NavigationAgent3D, NavigationGrid3D,
  type CharacterObstacle3D, type Vec3} from '@morvillestudios/maverick/render3d'
import {PhysicsWorld3D,overlapShape3D,type Collider3D} from '@morvillestudios/maverick/runtime-physics'
import {type Area, base, type Pad} from './area.js'

export const dt=1/60
export type Stage='core'|'relay'|'detour'|'portal'|'cross'|'intro'|'west'|'east'|'summit'|'won'
type Checkpoint={version:1,events:string[]}
const floor: CharacterObstacle3D={min:[-6,-.5,-7],max:[6,0,7]}
const walls: CharacterObstacle3D[]=[floor,
  {min:[-7,-1,-7],max:[-5,4,7]}, {min:[5,-1,-7],max:[7,4,7]},
  {min:[-5,-1,-8],max:[5,4,-6]}, {min:[-5,-1,6],max:[5,4,8]}
]
const blocker:CharacterObstacle3D={min:[-.56,0,-.56],max:[.56,1.5,.56]}
const spawn=()=>new CharacterController3D({position:[0,0,5],radius:.32,height:1.55,walkSpeed:3.6,runSpeed:5.5})
const beacon=(z:number)=>new PhysicsWorld3D({floor:0,hz:60,bodies:[{
  id:'core',position:[0,1.8,z],geometry:{kind:'sphere',radius:.39},
  mass:1,continuous:true,surface:{restitution:.45,friction:.5}
}]})

export class Mission {
  stage: Stage='core'
  area=base
  hero=spawn()
  ball=beacon(3)
  readonly courier=new CharacterController3D({position:[-4,0,0],radius:.32,height:1.4,walkSpeed:2.9})
  readonly grid=new NavigationGrid3D({minX:-5,minZ:-6,maxX:5,maxZ:6,cellSize:.5,radius:.32,height:1.4,obstacles:[floor]})
  readonly npc=new NavigationAgent3D(this.grid,this.courier)
  events:string[]=[]
  detoured=false
  yaw=0
  elapsed=0
  pulse=true
  intro=0
  saved=false
  constructor(private saves:SaveManager){}
  get night(){return this.area.id==='observatory'}
  get target():Pad | undefined{return this.area.pads.find(p=>p.id===this.stage)}
  get core():Vec3{
    const {x,y,z}=this.hero.state
    return this.stage==='relay'?[x,y+1.95,z]:this.ball.state('core').position
  }
  get near(){
    const p=this.target
    if(!p)return false
    const {x,y,z}=this.hero.state
    const marker:Collider3D={id:p.id,position:[p.x,.6,p.z],rotation:[0,0,0,1],geometry:{kind:'sphere',radius:.7}}
    const objects=this.stage==='core'?this.ball.colliders():[marker]
    return overlapShape3D(objects,[x,y+.65,z],{kind:'sphere',radius:.91}).length>0
  }
  private advance(next:Stage){
    this.events.push(this.stage)
    this.stage=next
  }
  private arrive(area:Area,events:string[]){
    this.area=area
    this.events=[...events]
    this.hero=spawn()
    this.yaw=0
    this.stage='intro'
    this.intro=0
  }
  restore(area:Area){
    const saved=this.saves.load<Checkpoint>('arrival')?.data
    if(!saved || saved.version!==1 || saved.events.join('/')!=='core/relay/detour/portal/cross')return false
    this.arrive(area,saved.events)
    return true
  }
  tick(input:FixedInputFrame, destination?:Area) {
    const tap=(key:string)=>input.pressed.includes(key)
    if(tap('paint'))this.pulse=!this.pulse
    if(this.stage==='won')return
    if(this.stage==='cross'){
      if(tap('cancel')){this.stage='portal';this.events.pop();return}
      if(destination && tap('use')){
        this.advance('intro')
        this.arrive(destination,this.events)
        try{
          this.saves.save<Checkpoint>('arrival',{version:1,events:this.events})
          this.saved=true
        }catch{this.saved=false}
      }
      return
    }
    if(this.stage==='intro'){
      this.intro+=dt
      if(tap('use') || this.intro>=5)this.advance('west')
      return
    }
    this.elapsed+=dt
    const down=(key:string)=>Number(input.held.includes(key))
    this.yaw+=(down('rightCam')-down('leftCam')+(input.axes[2]||0))*dt*1.75
    const sx=down('right')-down('left')+(input.axes[0]||0)
    const sz=down('down')-down('up')+(input.axes[1]||0)
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw)
    this.hero.step(dt,{x:sx*c-sz*s,z:sx*s+sz*c,jump:tap('jump'),run:!!down('run')},
      walls)
    if(!this.night && this.stage!=='relay')this.ball.step()
    if(this.stage==='detour'){
      const status=this.npc.step(dt,[blocker])
      if(Math.abs(this.courier.state.z)>.8)this.detoured=true
      if(status==='arrived' && this.detoured)this.advance('portal')
    }
    if(!tap('use') || !this.near)return
    switch(this.stage){
      case 'core':this.advance('relay');break
      case 'relay':
        this.ball=beacon(0)
        this.npc.setGoal({x:4,z:0})
        this.npc.step(dt,[]) // Establish the direct route before the cargo lands.
        this.advance('detour');break
      case 'portal':this.advance('cross');break
      case 'west':this.advance('east');break
      case 'east':this.advance('summit');break
      case 'summit':this.advance('won')
    }
  }
}
