import type {CharacterObstacle3D} from './character.js'
import type {TerrainGrid3D, TerrainWaypoint3D} from './terrain.js'
import {fields} from './room-snapshot.js'

type Feet = {x:number;y:number;z:number}

export interface TrafficProgress {
  request:string|null
  retry:number
  path:string[]|null
  retreat:string[]|null
  search:{boxes:CharacterObstacle3D[];steps:number}|null
}

/** Reserve the complete upright sweep until the actor reaches the next centre. */
function sweep(a:Feet,b:Feet):CharacterObstacle3D {
  return {
    min:[Math.min(a.x,b.x)-.25, Math.min(a.y,b.y), Math.min(a.z,b.z)-.25],
    max:[Math.max(a.x,b.x)+.25, Math.max(a.y,b.y)+1.8, Math.max(a.z,b.z)+.25]
  }
}

export class RoomTraffic {
  private readonly occupied=new Map<string,CharacterObstacle3D|undefined>()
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

  register(id:string,start:Feet,restoring=false){
    const others=()=>{
      const result:CharacterObstacle3D[]=[]
      for(const [key,box] of this.occupied)if(key!==id&&box)result.push(box)
      return result
    }
    if(!restoring&&!this.grid.clearance(others())(start,start))throw Error('Overlapping room actor '+id)
    // Reserve the slot in authored order. Restored actors can cross old spawn points.
    this.occupied.set(id,restoring?undefined:sweep(start,start))
    let target:TerrainWaypoint3D|undefined
    let retreat:TerrainWaypoint3D[]|undefined
    let search:ReturnType<TerrainGrid3D['findPathIncremental']>|undefined
    let searchBoxes:CharacterObstacle3D[]=[],searchSteps=0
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
      get target(){return target?.id},
      snapshot:(cell:TerrainWaypoint3D):TrafficProgress=>({
        request:this.requests.get(cell.id)??null,retry,
        path:path?.slice(cursor).map(p=>p.id)??null,retreat:retreat?.map(p=>p.id)??null,
        search:search?{boxes:structuredClone(searchBoxes),steps:searchSteps}:null
      }),
      restore:(data:TrafficProgress|null,cell:TerrainWaypoint3D,to:TerrainWaypoint3D|undefined,
        route:TerrainWaypoint3D[]|undefined,tick:number)=>{
        fields(data,['request','retry','path','retreat','search'])
        if(!data||!Number.isSafeInteger(data.retry)||data.retry<0||data.retry>40||
          (!route||!tick)&&(data.request!==null||data.retry||data.path!==null||data.retreat!==null||data.search!==null))
          throw RangeError('Invalid Room traffic')
        if(!reserve(cell,to??cell))throw RangeError('Conflicting Room reservations')
        target=to
        if(!route)return
        const goal=route[route.length-1]
        const from=target??cell
        if(data.request!==null){
          if(target||!this.grid.canStep(cell.id,data.request))throw RangeError('Invalid traffic request')
          this.requests.set(cell.id,data.request)
        }
        retry=data.retry
        const decode=(ids:string[],limit:number)=>{
          if(!Array.isArray(ids)||!ids.length||ids.length>limit)throw RangeError('Invalid traffic route')
          const points:TerrainWaypoint3D[]=[]
          let previous=from
          for(const name of ids){
            if(!this.grid.canStep(previous.id,name))throw RangeError('Invalid traffic step')
            previous=this.grid.point(name)
            points.push(previous)
          }
          return points
        }
        if(data.path!==null){
          path=[from,...decode(data.path,250000)]
          if(path.at(-1)!==goal||data.retreat!==null||data.search!==null||retry)
            throw RangeError('Invalid traffic path')
        }
        if(data.retreat!==null)retreat=decode(data.retreat,128)
        // Rebuild only the in-flight generator, using the obstacles seen when
        // planning started. The current traffic table may already have changed.
        if(data.search!==null){
          fields(data.search,['steps','boxes'])
          const {boxes,steps}=data.search
          if(target||retry||!Number.isSafeInteger(steps)||steps<1||steps>tick||
            !Array.isArray(boxes)||boxes.length!==this.occupied.size-1)
            throw RangeError('Invalid traffic search')
          for(const box of boxes)fields(box,['min','max'])
          searchBoxes=boxes
          search=this.grid.findPathIncremental(cell.id,goal.id,boxes,128)
          for(;searchSteps<steps;searchSteps++)if(search.next().done)
            throw RangeError('Completed traffic search')
        }
      },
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
            searchBoxes=[]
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
        if(!search){
          searchBoxes=others()
          searchSteps=0
          search=this.grid.findPathIncremental(cell.id,goal.id,searchBoxes,128)
        }
        searchSteps++
        const result=search.next()
        if(result.done){
          search=undefined
          searchBoxes=[]
          if(result.value.length){path=result.value;retreat=undefined}
          else retry=11
        }
      }
    }
  }
}
