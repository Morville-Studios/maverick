import {BehaviorTree3D} from './npc-behavior.js'
import {steerCrowd3D,type SteeringAgent3D} from './steering.js'
import type {NavigationTiles3D,NavigationStep3D} from './navigation-tiles.js'
import type {CharacterObstacle3D} from './character.js'

export interface RouteAgent3D extends Omit<SteeringAgent3D,'velocity'> {
  current:number;goal:number;speed:number
}
type Intent={agent:RouteAgent3D;path:NavigationStep3D[];velocity:{x:number;z:number}}

/** Replan on tile changes before simultaneous steering. The host moves the
 * controller and drives nonwalking links after obtaining a reservation. */
export class CrowdPaths3D {
  private cache=new Map<string,{key:string;path:NavigationStep3D[];tree:BehaviorTree3D<Intent>}>()
  constructor(private readonly map:NavigationTiles3D){}
  private tree(){
    return new BehaviorTree3D<Intent>({kind:'sequence',children:[
      {kind:'condition',test:i=>i.path.length>0},
      {kind:'action',run:({agent,path,velocity},dt)=>{
        const next=path[1]
        if(!next)return 'success'
        if(!next.link){
          const x=next.tile.x-agent.x,z=next.tile.z-agent.z
          const scale=Math.min(1/dt,agent.speed/(Math.hypot(x,z)||1))
          velocity.x=x*scale
          velocity.z=z*scale
        }
        return 'running'
      }}
    ]})
  }
  step(agents:readonly RouteAgent3D[],dt:number,obstacles:readonly CharacterObstacle3D[]=[]){
    const live=new Set(agents.map(a=>a.id))
    for(const id of this.cache.keys())if(!live.has(id)){
      this.map.reservations.release(id)
      this.cache.delete(id)
    }
    const intents=agents.map(agent=>{
      const {id,current,goal,speed}=agent
      if(!Number.isFinite(speed)||speed<0)throw Error('Invalid agent speed')
      const key=[this.map.version,current,goal].join('/')
      let plan=this.cache.get(id)
      if(!plan||plan.key!==key){
        plan={key,path:this.map.path(current,goal,false),tree:plan?.tree??this.tree()}
        this.cache.set(id,plan)
      }
      const intent={agent,path:plan.path,velocity:{x:0,z:0}}
      const status=plan.tree.tick(intent,dt)
      return {...agent,velocity:intent.velocity,status,next:plan.path[1]}
    })
    const safe=steerCrowd3D(intents,dt,obstacles)
    return new Map(intents.map(i=>[i.id,{velocity:safe.get(i.id)!,status:i.status,next:i.next}]))
  }
}
