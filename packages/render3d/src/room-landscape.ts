import {RoomTraffic,type TrafficProgress} from './room-traffic.js'
import {fields} from './room-snapshot.js'
import {TerrainGrid3D, TerrainWalker3D, type TerrainCell3D, type TerrainWaypoint3D} from './terrain.js'
import type {CharacterController3D, CharacterInput3D, CharacterObstacle3D} from './character.js'
import type {Node3D,Vec3} from './scene.js'
import type {Room3D,RoomActor3D} from './room.js'

/** One metre tiles centred on integer X/Z. Rise is the signed change across the tile. */
export interface LandscapeTile3D {
  x:number
  z:number
  y:number
  riseX?:number
  riseZ?:number
  color?:number
  /** A raised bridge leaves a walkable surface underneath. */
  bridge?:boolean
  /** Zero is ground. The original bridge flag is shorthand for deck 1. */
  deck?:number
}

const deckOf=(t:LandscapeTile3D)=>t.deck??(t.bridge?1:0)
const key=(x:number,z:number,deck=0)=>'land:'+x+':'+z+(deck===1?':bridge':deck?':deck'+deck:'')
export function landscapeNodes(room:Room3D):Node3D[]{
  const tiles=room.landscape??[]
  const [a,b,c,d]=room.bounds
  if(!Array.isArray(tiles)||tiles.length>1024||tiles.length&&((c-a)*(d-b)>4096||room.bounds.some(v=>Math.abs(v)>1e7)))
    throw Error('Use up to 1024 painted tiles in 4096 square metres')
  const ids=new Set([...room.nodes,...room.actors].map(n=>n.id))
  const columns=new Map<string,LandscapeTile3D[]>()
  const nodes=tiles.map((tile):Node3D=>{
    const {x,z,y,riseX=0,riseZ=0,color=0x68af84,bridge=false}=tile
    const deck=deckOf(tile),id=key(x,z,deck)
    if(ids.has(id)||typeof bridge!=='boolean'||![x,z,color,deck].every(Number.isSafeInteger)||
       deck<0||deck>7||tile.deck===null||bridge&&deck!==1||
       color<0||color>0xffffff||x<a+.5||x>c-.5||z<b+.5||z>d-.5||
       ![y,riseX,riseZ].every(Number.isFinite)||Math.abs(riseX)+Math.abs(riseZ)>.6||
       (riseX&&riseZ)||y<Math.max(bridge?2:0,Math.abs(riseX+riseZ)/2)||y>100)
      throw Error('Invalid or duplicate landscape tile '+id)
    ids.add(id)
    const column=columns.get(key(x,z))??[]
    column.push(tile)
    columns.set(key(x,z),column)
    const depth=deck||riseX||riseZ ? .1 : Math.max(.025,y)
    // Offset along the local normal so that the centre of the upper face is (x,y,z).
    const half=depth/(2*Math.hypot(1,riseX,riseZ))
    return {id,shape:'box',color,receiveShadow:true,castShadow:true,
      position:[x+riseX*half,y-half+.002,z+riseZ*half],
      rotation:[-Math.atan(riseZ),0,Math.atan(riseX)],
      scale:[Math.hypot(1,riseX),depth,Math.hypot(1,riseZ)]}
  })
  // An unpainted ground surface exists under every raised deck.
  for(const stack of columns.values()){
    stack.sort((a,b)=>deckOf(a)-deckOf(b))
    let top=0
    for(const tile of stack){
      const halfRise=Math.abs((tile.riseX??0)+(tile.riseZ??0))/2
      if(deckOf(tile)&&tile.y-halfRise-.1<=top)
        throw Error('Overlapping or inverted landscape decks at '+tile.x+', '+tile.z)
      top=tile.y+halfRise
    }
  }
  return nodes
}

/** Grid travel is opt-in. Empty tiles are level ground and decorated boxes remain obstacles. */
export function buildLandscape(room:Room3D,obstacles:CharacterObstacle3D[],collisions=false,restoring=false){
  const [a,b,c,d]=room.bounds
  const cells:TerrainCell3D[]=[],links:{from:string;to:string}[]=[]
  const stacks=new Map<string,TerrainCell3D[]>()
  const tiles=new Map(room.landscape!.map(t=>[key(t.x,t.z,deckOf(t)),t]))
  const left=Math.ceil(a+.25),right=Math.floor(c-.25),top=Math.ceil(b+.25),bottom=Math.floor(d-.25)
  if(left>right||top>bottom)throw Error('No room for the landscape grid')
  for(let x=left;x<=right;x++)for(let z=top;z<=bottom;z++){
    const stack:TerrainCell3D[]=[]
    stacks.set(key(x,z),stack)
    for(let deck=0;deck<=7;deck++){
      const id=key(x,z,deck),tile=tiles.get(id)
      if(deck&&!tile)continue
      // Include the low end of a sloping underside in the clearance check.
      const halfRise=Math.abs((tile?.riseX??0)+(tile?.riseZ??0))/2
      const cell={id,level:String(deck),col:x,row:z,y:tile?.y??0,thickness:deck ? .1+halfRise : 0}
      stack.push(cell)
      cells.push(cell)
    }
    // Visit each seam once. A crossing is allowed only at a reachable height.
    // The grid independently checks headroom and solid boxes for the full walk.
    for(const neighbour of [key(x-1,z),key(x,z-1)]){
      for(const from of stacks.get(neighbour)??[])for(const to of stack){
        if(from.level!==to.level&&Math.abs(from.y-to.y)<=.6+1e-9)
          links.push({from:from.id,to:to.id})
      }
    }
  }
  const grid=new TerrainGrid3D({cellSize:1,origin:{x:-.5,z:-.5},cells,links,
    obstacles,radius:.25,height:1.8,maxStep:.3,maxSlopeRadians:Math.atan(.6)})
  function at([x,y,z]:Vec3){
    const col=Math.max(left,Math.min(right,Math.round(x)))
    const row=Math.max(top,Math.min(bottom,Math.round(z)))
    const stack=stacks.get(key(col,row))!
    const {id}=stack.reduce((a,b)=>Math.abs(b.y-y)<Math.abs(a.y-y)?b:a)
    if(!grid.findPath(id,id).length)throw Error('Blocked start or goal '+id)
    return grid.point(id)
  }
  const traffic=collisions&&room.actors.length>1?new RoomTraffic(grid):undefined
  return (actor:RoomActor3D,body:CharacterController3D)=>{
    if(actor.control==='static'){
      traffic?.register(actor.id,body.state)
      return
    }
    let cell=at(actor.position),goal=cell,walker:TerrainWalker3D|undefined,index=0
    const state=body.state
    state.x=cell.x;state.z=cell.z;state.y=cell.y;state.grounded=true
    const routes:TerrainWaypoint3D[][]=[]
    if(actor.control==='patrol'){
      const stops=[cell,...actor.route!.map(at)]
      for(let i=1;i<=stops.length;i++){
        const path=grid.findPath(stops[i-1].id,stops[i]?.id??stops[1].id)
        if(!path.length)throw Error('Unreachable landscape patrol point '+actor.id)
        routes.push(path)
      }
    }
    const travel=traffic?.register(actor.id,cell,restoring)
    const advanceRoute=()=>{index=index+1===routes.length?1:index+1}
    const move=(input:CharacterInput3D)=>{
      state.moving=state.running=false
      if(!walker){
        if(routes.length){
          const path=routes[index]
          goal=path[path.length-1]
          if(travel){
            const next=travel.next(cell,path)
            if(!next)return
            if(next===cell){advanceRoute();return}
            walker=new TerrainWalker3D(grid,[cell,next],body.walkSpeed)
          }else walker=new TerrainWalker3D(grid,path,body.walkSpeed)
        }else{
          const x=input.x??0,z=input.z??0
          if(!Number.isFinite(x)||!Number.isFinite(z))throw Error('Invalid movement')
          const dx=Math.abs(x)>=Math.abs(z)?Math.sign(x):0,dz=dx?0:Math.sign(z)
          const next=grid.neighbours(cell.id).find(p=>p.x===cell.x+dx&&p.z===cell.z+dz)
          if(!next||travel&&!travel.reserve(cell,next))return
          goal=next
          walker=new TerrainWalker3D(grid,[cell,next],input.run?body.runSpeed:body.walkSpeed)
        }
      }
      const status=walker.step(1/60),{x,y,z}=walker.position
      const distance=Math.hypot(x-state.x,y-state.y,z-state.z)
      if(distance>0){
        state.heading=Math.atan2(x-state.x,z-state.z)
        state.moving=true;state.running=walker.speed===body.runSpeed
        state.distance+=distance
      }
      state.x=x;state.y=y;state.z=z
      if(status==='arrived'){
        cell=travel?.arrive()??goal
        if(routes.length&&goal===cell)advanceRoute()
        walker=undefined
      }
    }
    function snapshot():LandscapeProgress{
      return {owner:actor.id,cell:cell.id,index,segment:walker?.roomSegment??0,
        target:walker?(travel?.target??goal.id):null,traffic:travel?.snapshot(cell)??null}
    }
    function restore(progress:LandscapeProgress|null,tick:number){
      fields(progress,['owner','cell','index','segment','target','traffic'])
      if(!progress||progress.owner!==actor.id||!Number.isSafeInteger(progress.index)||
        progress.index<0||progress.index>=Math.max(routes.length,1)||
        !Number.isSafeInteger(progress.segment)||progress.segment<0||progress.segment>tick||
        (progress.segment===0)!==(progress.target===null)||!state.grounded||state.velocityY!==0||
        state.running&&routes.length>0||(!tick&&(progress.cell!==cell.id||progress.index||state.moving)))
        throw RangeError('Invalid landscape progress')
      index=progress.index
      cell=grid.point(progress.cell)
      if(!grid.findPath(cell.id,cell.id).length)throw RangeError('Blocked landscape checkpoint')
      const route=routes[index]
      const target=progress.target===null?undefined:grid.point(progress.target)
      goal=route?.[route.length-1]??target??cell
      if(route&&!travel&&(cell!==route[0]||target&&target!==goal))
        throw RangeError('Invalid landscape route')
      if(target){
        if(!state.moving)throw RangeError('Stationary terrain walker')
        walker=new TerrainWalker3D(grid,route&&!travel?route:[cell,target],state.running?body.runSpeed:body.walkSpeed)
        walker.resumeRoom(progress.segment,state)
      }else if(state.x!==cell.x||state.y!==cell.y||state.z!==cell.z)
        throw RangeError('Invalid landscape position')
      if(travel)travel.restore(progress.traffic,cell,target,route,tick)
      else if(progress.traffic!==null)throw RangeError('Unexpected traffic')
    }
    return {step:move,snapshot,restore}
  }
}

export interface LandscapeProgress {
  owner:string
  cell:string
  index:number
  segment:number
  target:string|null
  traffic:TrafficProgress|null
}
