import type {CharacterObstacle3D} from './character.js'
import type {TerrainGrid3D, TerrainWaypoint3D} from './terrain.js'

type Feet = {x:number;y:number;z:number}

/** Reserve the complete upright sweep until the actor reaches the next centre. */
function sweep(a:Feet,b:Feet):CharacterObstacle3D {
  return {
    min:[Math.min(a.x,b.x)-.25, Math.min(a.y,b.y), Math.min(a.z,b.z)-.25],
    max:[Math.max(a.x,b.x)+.25, Math.max(a.y,b.y)+1.8, Math.max(a.z,b.z)+.25]
  }
}

export class RoomTraffic {
  private readonly occupied=new Map<string,CharacterObstacle3D>()
  private readonly requests=new Map<string,string>()
  constructor(private readonly grid:TerrainGrid3D){}

  // Look back along a straight corridor. Only retreat over edges we can
  // retrace, and only if we can actually leave the aisle at the end.
  private passingRoute(cell:TerrainWaypoint3D,desired:TerrainWaypoint3D,boxes:CharacterObstacle3D[]){
    const dx=desired.x-cell.x,dz=desired.z-cell.z
    const clear=this.grid.clearance(boxes)
    const steps:TerrainWaypoint3D[]=[]
    while(steps.length<128){
      const from=cell
      const options=this.grid.neighbours(from.id).filter(p=>this.grid.canStep(p.id,from.id)&&clear(from,p))
      const bay=options.find(p=>(p.x-from.x)*dx+(p.z-from.z)*dz===0)
      if(bay)return [...steps,bay]
      const back=options.find(p=>p.x===from.x-dx&&p.z===from.z-dz)
      if(!back)break
      steps.push(back)
      cell=back
    }
  }

  register(id:string,start:Feet){
    const others=()=>{
      const result:CharacterObstacle3D[]=[]
      for(const [key,box] of this.occupied)if(key!==id)result.push(box)
      return result
    }
    if(!this.grid.clearance(others())(start,start))throw Error('Overlapping room actor '+id)
    this.occupied.set(id,sweep(start,start))
    let target:TerrainWaypoint3D|undefined
    let retreat:TerrainWaypoint3D[]|undefined
    let search:ReturnType<TerrainGrid3D['findPathIncremental']>|undefined
    let path:TerrainWaypoint3D[]|undefined, cursor=1, retry=0
    const reserve=(from:TerrainWaypoint3D,to:TerrainWaypoint3D)=>{
      if(!this.grid.clearance(others())(from,to))return false
      this.requests.delete(from.id)
      target=to
      this.occupied.set(id,sweep(from,to))
      return true
    }
    return {
      reserve,
      arrive:()=>{
        const cell=target!
        this.occupied.set(id,sweep(cell,cell))
        target=undefined
        return cell
      },
      next:(cell:TerrainWaypoint3D,route:TerrainWaypoint3D[])=>{
        const goal=route[route.length-1]
        if(cell===goal)return cell
        if(retry>0){retry--;return}
        if(!path&&!search&&cell===route[0])path=route
        const previous=this.requests.get(cell.id)
        const desired=path?.[cursor]??(previous?this.grid.point(previous):undefined)
        // A direct swap has no legal first edge. A blocked patrol takes
        // a side bay, giving the first time to pass before resuming its patrol.
        if(!retreat&&desired&&this.requests.get(desired.id)===cell.id)
          retreat=this.passingRoute(cell,desired,others())
        if(retreat){
          const next=retreat[0]
          if(reserve(cell,next)){
            retreat.shift()
            path=undefined
            search=undefined
            cursor=1
            if(!retreat.length){retreat=undefined;retry=40}
            return next
          }
          // If the bay filled while we were backing up, a fresh search may
          // have no path through the oncoming actor. Keep the pending step
          // until the bay clears or another route becomes available.
          path=undefined
        }
        if(path)this.requests.set(cell.id,path[cursor].id)
        if(path&&reserve(cell,path[cursor])){
          const point=path[cursor++]
          if(point===goal){path=undefined;cursor=1}
          return point
        }
        // Restart only at a centre. Never commit a stale edge from a snapshot.
        path=undefined
        cursor=1
        search??=this.grid.findPathIncremental(cell.id,goal.id,others(),128)
        const result=search.next()
        if(result.done){
          search=undefined
          if(result.value.length){path=result.value;retreat=undefined}
          else retry=11
        }
      }
    }
  }
}
