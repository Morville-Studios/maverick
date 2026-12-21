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
}

const key=(x:number,z:number,bridge=false)=>'land:'+x+':'+z+(bridge?':bridge':'')
export function landscapeNodes(room:Room3D):Node3D[]{
  const tiles=room.landscape??[]
  const [a,b,c,d]=room.bounds
  if(!Array.isArray(tiles)||tiles.length>1024||tiles.length&&((c-a)*(d-b)>4096||room.bounds.some(v=>Math.abs(v)>1e7)))
    throw Error('Use up to 1024 painted tiles in 4096 square metres')
  const ids=new Set([...room.nodes,...room.actors].map(n=>n.id))
  const occupied=new Set<string>()
  return tiles.map(({x,z,y,riseX=0,riseZ=0,color=0x68af84,bridge=false})=>{
    const id=key(x,z,bridge)
    if(ids.has(id)||occupied.has(key(x,z))||typeof bridge!=='boolean'||![x,z,color].every(Number.isSafeInteger)||
       color<0||color>0xffffff||x<a+.5||x>c-.5||z<b+.5||z>d-.5||
       ![y,riseX,riseZ].every(Number.isFinite)||Math.abs(riseX)+Math.abs(riseZ)>.6||
       (riseX&&riseZ)||y<Math.max(bridge?2:0,Math.abs(riseX+riseZ)/2)||y>100)
      throw Error('Invalid or duplicate landscape tile '+id)
    occupied.add(key(x,z))
    const depth=bridge||riseX||riseZ ? .1 : Math.max(.025,y)
    // Offset along the local normal so that the centre of the upper face is (x,y,z).
    const half=depth/(2*Math.hypot(1,riseX,riseZ))
    return {id,shape:'box',color,receiveShadow:true,castShadow:true,
      position:[x+riseX*half,y-half+.002,z+riseZ*half],
      rotation:[-Math.atan(riseZ),0,Math.atan(riseX)],
      scale:[Math.hypot(1,riseX),depth,Math.hypot(1,riseZ)]}
  })
}

/** Grid travel is opt-in. Empty tiles are level ground and decorated boxes remain obstacles. */
export function buildLandscape(room:Room3D,obstacles:CharacterObstacle3D[]){
  const [a,b,c,d]=room.bounds
  const cells:TerrainCell3D[]=[],links:{from:string;to:string}[]=[]
  const heights=new Map(room.landscape!.map(t=>[key(t.x,t.z),t]))
  const left=Math.ceil(a+.25),right=Math.floor(c-.25),top=Math.ceil(b+.25),bottom=Math.floor(d-.25)
  for(let x=left;x<=right;x++)for(let z=top;z<=bottom;z++){
    const id=key(x,z),tile=heights.get(id)
    cells.push({id,level:'floor',col:x,row:z,y:tile&&!tile.bridge?tile.y:0})
    if(tile?.bridge){
      const from=key(x,z,true)
      cells.push({id:from,level:'bridge',col:x,row:z,y:tile.y})
      for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
        const to=key(x+dx,z+dz),adjacent=heights.get(to)
        if(adjacent&&!adjacent.bridge&&Math.abs(tile.y-adjacent.y)<=.6)links.push({from,to})
      }
    }
  }
  const grid=new TerrainGrid3D({cellSize:1,origin:{x:-.5,z:-.5},cells,links,
    obstacles,radius:.25,height:1.8,maxStep:.3,maxSlopeRadians:Math.atan(.6)})
  function at([x,y,z]:Vec3){
    const col=Math.max(left,Math.min(right,Math.round(x)))
    const row=Math.max(top,Math.min(bottom,Math.round(z)))
    const tile=heights.get(key(col,row))
    const id=key(col,row,!!tile?.bridge&&y>tile.y/2)
    if(!grid.findPath(id,id).length)throw Error('Blocked start or goal '+id)
    return grid.point(id)
  }
  return (actor:RoomActor3D,body:CharacterController3D)=>{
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
    return (input:CharacterInput3D)=>{
      state.moving=state.running=false
      if(!walker){
        if(routes.length){
          const path=routes[index]
          goal=path[path.length-1]
          walker=new TerrainWalker3D(grid,path,body.walkSpeed)
          index=index+1===routes.length?1:index+1
        }else{
          const x=input.x??0,z=input.z??0
          if(!Number.isFinite(x)||!Number.isFinite(z))throw Error('Invalid movement')
          const dx=Math.abs(x)>=Math.abs(z)?Math.sign(x):0,dz=dx?0:Math.sign(z)
          const next=grid.neighbours(cell.id).find(p=>p.x===cell.x+dx&&p.z===cell.z+dz)
          if(!next)return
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
      if(status==='arrived'){cell=goal;walker=undefined}
    }
  }
}
