import type {CharacterController3D,CharacterState3D} from './character.js'
import type {NavigationAgent3D,NavigationPoint3D,NavigationStatus3D} from './navigation.js'
import type {Room3D,RoomActor3D} from './room.js'

interface Unit {
  actor:RoomActor3D
  body:CharacterController3D
  nav?:NavigationAgent3D
  index:number
  elapsed:number
  clip?:string
}

/** Fixed-step Room data only. Game rules, behavior callbacks and rendering stay with the host. */
export interface RoomSnapshot3D {
  format:'maverick.room.snapshot'
  version:1
  room:string
  tick:number
  actors:{
    id:string
    state:CharacterState3D
    jumpHeld:boolean
    index:number
    elapsed:number
    clip:string|null
    patrol:{
      status:NavigationStatus3D
      retry:number
      stuck:number
      path:NavigationPoint3D[]
      searchSteps:number
    }|null
  }[]
}

// Match the complete authored definition, including revisions to motion and asset hashes.
// Key order may change between editor export and loading the same JSON.
export function roomIdentity(room:Room3D){
  if(room.landscape?.length)throw RangeError('Room snapshot v1 does not support painted landscape navigation')
  return JSON.stringify(room,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
    Object.fromEntries(Object.keys(v).sort().map(key=>[key,v[key]])):v)
}

export function captureRoom(room:string,tick:number,units:Unit[]):RoomSnapshot3D {
  return {format:'maverick.room.snapshot',version:1,room,tick,
    actors:units.map(({actor,body,nav,index,elapsed,clip})=>({
      id:actor.id,state:{...body.state},jumpHeld:body.roomJumpHeld,index,elapsed,
      clip:clip??null,patrol:nav?.roomProgress()??null
    }))}
}

function fields(value:unknown,keys:string[]){
  if(!value||typeof value!=='object'||Object.keys(value).length!==keys.length||
    !keys.every(key=>Object.hasOwn(value,key)))throw RangeError('Invalid Room snapshot fields')
}

/** Rebuild on detached controllers so a failure on the last actor changes no live state. */
export function stageRoom<T extends Unit>(value:unknown,identity:string,create:()=>T[]){
  const data=structuredClone(value) as RoomSnapshot3D
  fields(data,['format','version','room','tick','actors'])
  const {tick,actors}=data
  if(data.format!=='maverick.room.snapshot'||data.version!==1||data.room!==identity||
    !Number.isSafeInteger(tick)||tick<0||!Array.isArray(actors))throw RangeError('Invalid Room snapshot')
  const units=create()
  if(actors.length!==units.length)throw RangeError('Invalid Room actors')
  for(const [i,unit] of units.entries()){
    const {actor,body,nav}=unit
    const item=actors[i]
    fields(item,['id','state','index','elapsed','clip','jumpHeld','patrol'])
    const {state,index,elapsed,clip,jumpHeld,patrol}=item
    fields(state,Object.keys(body.state))
    const [x0,y0,z0]=actor.position
    const seconds=actor.control==='static'?0:tick/60
    const maxSpeed=nav?body.walkSpeed:body.runSpeed
    if(item.id!==actor.id||!Number.isSafeInteger(index)||index<0||index>=(nav?actor.route!.length:1)||
      !Number.isFinite(elapsed)||elapsed<0||elapsed>tick/60*1.000001||
      typeof jumpHeld!=='boolean'||jumpHeld&&actor.control!=='player'||
      ![state.x,state.y,state.z,state.heading,state.velocityY,state.distance].every(Number.isFinite)||
      state.distance<0||state.distance>maxSpeed*seconds*1.000001||
      Math.hypot(state.x-x0,state.z-z0)>state.distance+1e-6||
      Math.abs(state.y-y0)>seconds*(body.jumpSpeed+body.gravity*seconds)+1e-6||
      Math.abs(state.heading)>Math.PI||state.grounded&&state.velocityY!==0||
      state.velocityY>body.jumpSpeed||state.velocityY< -body.gravity*seconds-1e-6||
      ![state.grounded,state.moving,state.running].every(v=>typeof v==='boolean')||state.running&&!state.moving)
      throw RangeError('Invalid Room actor state')
    Object.assign(body.state,state)
    if(nav){
      fields(patrol,['status','path','retry','stuck','searchSteps'])
      if(!patrol||(patrol.status==='idle')!==(tick===0)||patrol.searchSteps>tick)
        throw RangeError('Invalid Room patrol')
      for(const point of patrol.path)fields(point,['x','z'])
      const [x,,z]=actor.route![index]
      nav.resumeRoom(patrol,{x,z})
    }else if(patrol!==null)throw RangeError('Unexpected Room patrol')
    body.roomJumpHeld=jumpHeld
    unit.index=index
    unit.elapsed=elapsed
    unit.clip=tick?roomClip(unit):actor.idle
    if((unit.clip??null)!==clip)throw RangeError('Invalid Room clip')
  }
  return {units,tick}
}

export function roomClip({actor,body:{state:s}}:Unit){
  return actor.control!=='static'&&!s.grounded&&actor.jump?actor.jump:
    s.running&&actor.run?actor.run:s.moving&&actor.walk?actor.walk:actor.idle
}
