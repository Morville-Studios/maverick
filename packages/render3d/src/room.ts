import {ParticleEmitter3D,particleSettings3D,type ParticleOptions3D} from './particles.js'
import {nodeBounds3D} from './node-bounds.js'
import {validateFrame,type Actor3D,type AssetInfo,type Frame3D,type Node3D,type Vec3} from './scene.js'
import {CharacterController3D,type CharacterInput3D,type CharacterObstacle3D} from './character.js'
import {NavigationGrid3D,NavigationAgent3D} from './navigation.js'
import {createCameraBank,validateViews, type Settings} from './cinematic/index.js'
import {buildLandscape, landscapeNodes, type LandscapeTile3D} from './room-landscape.js'
export {landscapeNodes,type LandscapeTile3D} from './room-landscape.js'
import {assetHash} from './cast-library.js'
import type {Viewport3D} from './index.js'
import {captureRoom,roomClip,roomIdentity,stageRoom,type RoomSnapshot3D} from './room-snapshot.js'
export type {RoomSnapshot3D} from './room-snapshot.js'
import {validateRoomCharacters,type RoomCharacter3D,type RoomTiers3D} from './room-character-data.js'
export type {RoomCharacter3D,RoomTiers3D} from './room-character-data.js'
export {createRoomCharacters3D} from './room-characters.js'

export interface RoomActor3D {
  character?:RoomCharacter3D
  id:string
  asset:string
  position:Vec3
  control:'player'|'patrol'|'static'
  route?:readonly Vec3[]
  idle?:string
  walk?:string
  run?:string
  jump?:string
}
export interface Room3D {
  format:'maverick.room'
  version:1
  particles?:ParticleOptions3D[]
  shading?: Pick<Settings,'look'|'bands'|'brush'|'ink'|'inkWidth'|'inkColor'|'shadowTint'|'rim'|'rimColor'|'shadowStrength'>
  world:Pick<Frame3D,'camera'|'background'|'ambient'|'sun'>
  landscape?:LandscapeTile3D[]
  nodes:(Node3D & {solid?:boolean;spin?:number;travel?:{offset:Vec3;seconds:number}})[]
  assets:{id:string;sha256:string;bytes:number;tiers?:RoomTiers3D}[]
  actors:RoomActor3D[]
  bounds:readonly [number,number,number,number]
}
export function starterRoom():Room3D {
  return {
    format:'maverick.room',version:1,bounds:[-6,-5,6,5],
    world:{camera:{kind:'perspective',position:[7,7,10],target:[0,1,0],fov:.85},
      sun:{position:[4,8,3],intensity:3,shadows:true},ambient:1.5,background:0x101d2d},
    nodes:[
      {id:'floor',shape:'box',position:[0,-.1,0],scale:[12,.2,10],color:0x668395,solid:true,receiveShadow:true},
      {id:'wall',shape:'box',position:[0,1.5,-4.9],scale:[12,3,.2],color:0x355068,solid:true},
      {id:'plinth',shape:'box',position:[0,.5,0],scale:[2,1,2],color:0x174952,castShadow:true,solid:true},
      {id:'beacon',shape:'box',position:[0,1.8,0],rotation:[.5,0,.5],scale:[.8,.8,.8],color:0xffb44f,spin:1,castShadow:true}
    ],assets:[],actors:[]
  }
}

function validateRoomParticles(particles:readonly ParticleOptions3D[]|undefined){
  if(particles!==undefined){
    if(!Array.isArray(particles)||particles.length>16||
      particles.reduce((sum,p)=>sum+particleSettings3D(p).count,0)>32768)
      throw RangeError('Room particle budget exceeded')
  }
}

export function validateRoom(room:Room3D){
  if(room.format!=='maverick.room'||room.version!==1||!Array.isArray(room.nodes)||!Array.isArray(room.actors)||
    !Array.isArray(room.assets)||room.bounds.length!==4||!room.bounds.every(Number.isFinite)||
    room.bounds[2]<=room.bounds[0]||room.bounds[3]<=room.bounds[1])throw Error('Invalid room or navigation bounds')
  validateFrame({...room.world,nodes:[...room.nodes,...landscapeNodes(room)]})
  validateRoomParticles(room.particles)
  if(room.shading){
    const camera=room.world.camera
    if(camera.kind!=='perspective')throw Error('Room shading needs a perspective camera')
    validateViews([{...camera,id:'room',rect:[0,0,1,1],settings:room.shading}])
  }
  const [minX,minZ,maxX,maxZ]=room.bounds
  new NavigationGrid3D({minX,minZ,maxX,maxZ,cellSize:.4,radius:.25,height:1.8,obstacles:[]})
  const assets=new Set<string>(),ids=new Set<string>()
  const add=(id:string,set:Set<string>)=>{
    if(typeof id!=='string'||!id.trim()||set.has(id))throw Error('Invalid or duplicate ID '+id)
    set.add(id)
  }
  for(const a of room.assets){
    add(a.id,assets)
    if(!/^[a-f0-9]{64}$/.test(a.sha256)||!Number.isSafeInteger(a.bytes)||a.bytes<1)throw Error('Invalid asset '+a.id)
  }
  const byId=new Map(room.nodes.map(n=>[n.id,n]))
  for(const n of room.nodes){
    add(n.id,ids)
    if(!Number.isFinite(n.spin??0)||n.solid&&n.shape==='group')throw Error('Invalid node '+n.id)
    if(n.travel&&(!Array.isArray(n.travel.offset)||n.travel.offset.length!==3||!n.travel.offset.every(Number.isFinite)||
      !Number.isFinite(n.travel.seconds)||n.travel.seconds<1/60))throw Error('Invalid animation '+n.id)
    if(n.solid)for(let p:typeof n|undefined=n;p;p=p.parent?byId.get(p.parent):undefined)
      if(p.spin||p.travel)throw Error('A static collider cannot rotate during play or follow an animation')
  }
  let players=0
  for(const a of room.actors){
    add(a.id,ids)
    if(!assets.has(a.asset)||!['player','patrol','static'].includes(a.control))throw Error('Invalid actor '+a.id)
    if(a.control==='player'&&++players>1)throw Error('Only one player controller is allowed')
    if(a.control==='patrol'&&!a.route?.length)throw Error('Missing patrol route '+a.id)
    const radius=a.character?.bounds?.radius??.25
    for(const p of [a.position,...a.route??[]])if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||
      p[0]<minX+radius||p[2]<minZ+radius||p[0]>maxX-radius||p[2]>maxZ-radius)
      throw Error('Invalid waypoint '+a.id)
  }
  validateRoomCharacters(room)
}

/** World-axis bounds of authored geometry, including inherited transforms. */
export function roomColliders(room:Room3D):CharacterObstacle3D[]{
  validateRoom(room)
  const byId=new Map(room.nodes.map(n=>[n.id,n]))
  const boxes:CharacterObstacle3D[]=[]
  for(const n of room.nodes){
    if(!n.solid)continue
    const box=nodeBounds3D(n,byId)
    boxes.push({min:box.min.toArray(),max:box.max.toArray()})
  }
  return boxes
}

/** Clone an authored subtree, remapping only its internal parent references. */
export function duplicateRoomObject(room:Room3D,id:string,copyId:string,offset:Vec3=[1,0,0]){
  validateRoom(room)
  const root=room.nodes.find(n=>n.id===id)
  if(!root)throw Error('Unknown room object '+id)
  const ids=new Map([[root.id,copyId]])
  for(const [parent] of ids)for(const child of room.nodes)if(child.parent===parent)
    ids.set(child.id,copyId+'/'+child.id)
  const nodes=structuredClone(room.nodes.filter(n=>ids.has(n.id)))
  for(const n of nodes){
    if(n.id===id){
      const [x,y,z]=n.position??[0,0,0]
      n.position=[x+offset[0],y+offset[1],z+offset[2]]
    }else n.parent=ids.get(n.parent!)
    n.id=ids.get(n.id)!
  }
  const next={...room,nodes:[...room.nodes,...nodes]}
  validateRoom(next)
  return next
}

export type RoomBehavior3D=(actor:Readonly<RoomActor3D>,tick:number,input:CharacterInput3D)=>CharacterInput3D

/** Fixed 60 Hz gameplay. Drawing, editor inspection and captures never advance the simulation. */
export function createRoomSimulation(source:Room3D,behavior?:RoomBehavior3D, options:{actorCollisions?:boolean}={}) {
  const room=structuredClone(source)
  const boxes=roomColliders(room)
  const [minX,minZ,maxX,maxZ]=room.bounds
  boxes.push(
    {min:[minX-1,-1000,minZ-1],max:[minX,1000,maxZ+1]},
    {min:[maxX,-1000,minZ-1],max:[maxX+1,1000,maxZ+1]},
    {min:[minX-1,-1000,minZ-1],max:[maxX+1,1000,minZ]},
    {min:[minX-1,-1000,maxZ],max:[maxX+1,1000,maxZ+1]})
  const grid=room.landscape?.length?undefined:new NavigationGrid3D({minX,minZ,maxX,maxZ,cellSize:.4,radius:.25,height:1.8,obstacles:boxes})
  function freeze(value:object){
    Object.freeze(value)
    for(const v of Object.values(value))if(v&&typeof v==='object'&&!Object.isFrozen(v))freeze(v)
  }
  freeze(room)
  if(options.actorCollisions&&grid)throw Error('Actor collisions require a painted landscape')
  const landscapeCollisions=room.landscape?.length ? !!options.actorCollisions : undefined
  const tiles=landscapeNodes(room)
  const createAgents=(restoring=false)=>{
    // Staging a checkpoint must never register actors in the live traffic table.
    const terrain=landscapeCollisions===undefined?undefined:buildLandscape(room,boxes,landscapeCollisions,restoring)
    return room.actors.map(actor=>{
      const bounds=actor.character?.bounds
      const body=new CharacterController3D({position:actor.position,radius:bounds?.radius,height:bounds?.height})
      const nav=grid&&actor.control==='patrol'?new NavigationAgent3D(
        bounds?new NavigationGrid3D({...grid.options,radius:body.radius,height:body.height}):grid,body):undefined
      return {actor,body,nav,move:terrain?.(actor,body),index:0,elapsed:0,clip:actor.idle}
    })
  }
  let agents=createAgents(),tick=0,stepping=false
  let identity:string|undefined
  function key(){
    if(stepping)throw Error('Room snapshots require a tick boundary')
    return identity??=roomIdentity(room)
  }
  const stage=(value:unknown)=>stageRoom(value,key(),createAgents,landscapeCollisions)
  return {
    get tick(){return tick},
    /** Fixed-tick JSON checkpoint, including painted terrain and optional actor traffic. */
    snapshot():RoomSnapshot3D{return captureRoom(key(),tick,agents,landscapeCollisions)},
    /** Use directly as a SaveSlots validator for this room. */
    validateSnapshot(value:unknown):value is RoomSnapshot3D {
      try{stage(value);return true}catch{return false}
    },
    restore(value:unknown){
      const next=stage(value)
      agents=next.units
      tick=next.tick
    },
    step(input:CharacterInput3D={}){
      if(stepping)throw Error('Cannot reenter Room step')
      stepping=true
      try{advance(input)}finally{stepping=false}
    },
    frame
  }
  function advance(input:CharacterInput3D){
      for(const unit of agents){
        const {actor,body,nav}=unit
        const controls=actor.control==='player'?(behavior?.(actor,tick,input)??input):{}
        if(unit.move)unit.move.step(controls)
        else if(actor.control==='player')body.step(1/60,controls,boxes)
        else if(nav){
          const route=actor.route!
          if(nav.status==='arrived')unit.index=(unit.index+1)%route.length
          if(!nav.goal||nav.status==='arrived'){
            const [x,,z]=route[unit.index]
            nav.setGoal({x,z})
          }
          nav.step(1/60)
        }
        const clip=roomClip(unit)
        unit.elapsed=clip===unit.clip?unit.elapsed+1/60:0
        unit.clip=clip
      }
      tick++
  }
  function frame():Frame3D {
      const actors=agents.map(({actor,body,elapsed,clip}):Actor3D=>{
        const {x,y,z,heading}=body.state
        return {id:actor.id,asset:actor.asset,position:[x,y,z],rotation:[0,heading,0],
          motion:clip?{clip,seconds:elapsed,loop:clip!==actor.jump}:undefined}
      })
      return {...room.world,actors,nodes:room.nodes.map(n=>{
        if(n.travel){
          const [x,y,z]=n.position??[0,0,0], [dx,dy,dz]=n.travel.offset
          const t=.5-.5*Math.cos(2*Math.PI*tick/(60*n.travel.seconds))
          n={...n,position:[x+t*dx,y+t*dy,z+t*dz]}
        }
        if(!n.spin)return n
        const [x,y,z]=n.rotation??[0,0,0]
        return {...n,rotation:[x,y+tick*n.spin/60,z] as Vec3}
      }).concat(tiles)}
  }
}

export async function prepareRoom(view:Viewport3D,room:Room3D,read:(hash:string)=>Promise<ArrayBuffer>,signal?:AbortSignal){
  validateRoom(room)
  const loaded=new Map<string,AssetInfo>()
  const release=()=>{
    if(view.status!=='disposed')for(const id of loaded.keys())view.unloadGLB(id)
    loaded.clear()
  }
  try{
    for(const asset of room.assets){
      signal?.throwIfAborted()
      const bytes=await read(asset.sha256)
      if(bytes.byteLength!==asset.bytes||await assetHash(bytes)!==asset.sha256)throw Error('Asset mismatch '+asset.id)
      signal?.throwIfAborted()
      loaded.set(asset.id,await view.loadGLB(asset.id,bytes,signal))
      signal?.throwIfAborted()
    }
    for(const a of room.actors)for(const clip of [a.idle,a.walk,a.run,a.jump])
      if(clip&&!loaded.get(a.asset)?.clips.some(c=>c.name===clip))throw Error('Missing clip '+a.id+'/'+clip)
    return {loaded,release}
  }catch(e){release();throw e}
}

/** Present an authored room at an absolute time. Replace the particles array to change effects. */
export function roomDisplay(view:Viewport3D, sharedBank?:ReturnType<typeof createCameraBank>){
  let bank=sharedBank
  let source:readonly ParticleOptions3D[]|undefined
  let emitters:ParticleEmitter3D[]=[]
  return {
    draw(frame:Frame3D,shading:Room3D['shading'],particles:readonly ParticleOptions3D[]|undefined,seconds:number){
      if(source!==particles){
        validateRoomParticles(particles)
        const next:ParticleEmitter3D[]=[]
        try{
          for(const options of particles??[]){
            const effect=new ParticleEmitter3D(options)
            next.push(effect)
            effect.attach(view)
          }
        }catch(error){
          for(const effect of next)effect.dispose()
          throw error
        }
        for(const effect of emitters)effect.dispose()
        emitters=next
        source=particles
      }
      for(const effect of emitters)effect.update(seconds)
      if(!shading || frame.camera.kind!=='perspective')return view.render(frame)
      const look=shading.look??'realistic'
      if(look==='realistic' && shading.shadowStrength===undefined)return view.render(frame)
      bank??=createCameraBank(view)
      return bank.render(frame,[{...frame.camera,id:'room',rect:[0,0,1,1],look,
        settings:look==='anime'?shading:{shadowStrength:shading.shadowStrength}}])
    },
    dispose(){
      for(const effect of emitters)effect.dispose()
      emitters=[]
      source=undefined
      if(!sharedBank)bank?.dispose()
      bank=sharedBank
    }
  }
}
