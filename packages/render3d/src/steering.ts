import type { CharacterObstacle3D } from './character.js'
import type { NavigationPoint3D } from './navigation.js'
import {clear,expand,type Position} from './navigation-search.js'

export interface SteeringAgent3D extends Position {
  id:string
  radius:number
  height:number
  /** Requested horizontal velocity in metres per second. */
  velocity:NavigationPoint3D
}
const headings=[0,Math.PI/6,-Math.PI/6,Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2]
  .map(a=>[Math.cos(a),Math.sin(a)])

function reservation(a:SteeringAgent3D,end:NavigationPoint3D):CharacterObstacle3D {
  return {
    min:[Math.min(a.x,end.x)-a.radius,a.y,Math.min(a.z,end.z)-a.radius],
    max:[Math.max(a.x,end.x)+a.radius,a.y+a.height,Math.max(a.z,end.z)+a.radius]
  }
}

/** Deterministic ground-plane steering for one simultaneous fixed step.
 * Process stable IDs and reserve the complete swept box before admitting
 * the next actor. Idle agents hold their ground. Never advances simulation.
 */
export function steerCrowd3D(agents:readonly SteeringAgent3D[],dt:number,
  obstacles:readonly CharacterObstacle3D[]=[],horizon=.45):Map<string,NavigationPoint3D>{
  if(!Number.isFinite(dt)||dt<=0||dt>.25||!Number.isFinite(horizon)||horizon<=0)
    throw new RangeError('Invalid steering timestep')
  const duration=Math.max(dt,horizon)
  const sorted=[...agents].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  const reserved=new Map<string,CharacterObstacle3D>()
  let span=1
  for(const a of sorted){
    if(!a.id||reserved.has(a.id)||![a.x,a.y,a.z,a.radius,a.height,a.velocity.x,a.velocity.z].every(Number.isFinite)||
      a.radius<=0||a.height<=0)throw new RangeError('Invalid steering agent')
    span=Math.max(span,a.radius+duration*Math.hypot(a.velocity.x,a.velocity.z))
    reserved.set(a.id,reservation(a,a))
  }
  const index=new Map<string,string[]>()
  const cell=(n:number)=>Math.floor(n/(2*span))
  for(const a of sorted){
    const key=cell(a.x)+','+cell(a.z)
    if(!index.has(key))index.set(key,[])
    index.get(key)!.push(a.id)
  }
  const output=new Map<string,NavigationPoint3D>()
  for(const a of sorted){
    const boxes=[...obstacles]
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const bucket=index.get((cell(a.x)+i)+','+(cell(a.z)+j))
      if(bucket)for(const id of bucket)if(id!==a.id)boxes.push(reserved.get(id)!)
    }
    const blockers=expand(boxes,a.radius,a.height)
    if(!clear(a,a,blockers))throw new RangeError('Overlapping steering agent '+a.id)
    const {x,z}=a.velocity
    let selected={x:0,z:0}
    const end=(v:NavigationPoint3D,time:number)=>({x:a.x+v.x*time,y:a.y,z:a.z+v.z*time})
    // Choose a clear forward sector first. If the horizon is fully blocked,
    // allow a shorter movement that still respects full-step reservations.
    outer:for(const time of [duration,dt])for(const [cos,sin] of headings){
      const v={x:x*cos+z*sin,z:z*cos-x*sin}
      if(!clear(a,end(v,time),blockers))continue
      // A diagonal centre line may miss a neighbour while the box that
      // would be reserved around this step would cover its starting point.
      const next=end(v,dt)
      const blocked=blockers.some(({low,high},i)=>i>=obstacles.length&&
        a.y>low[1]&&a.y<high[1]&&
        Math.max(a.x,next.x)>low[0]&&Math.min(a.x,next.x)<high[0]&&
        Math.max(a.z,next.z)>low[2]&&Math.min(a.z,next.z)<high[2])
      if(blocked)continue
      selected=v
      break outer
    }
    output.set(a.id,selected)
    reserved.set(a.id,reservation(a,end(selected,dt)))
  }
  return output
}
