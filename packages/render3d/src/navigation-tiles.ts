import {NavigationMesh3D,type NavigationMeshOptions3D} from './navigation-mesh.js'
import {clear,expand,type Position} from './navigation-search.js'
import {SearchQueue} from './search-queue.js'
import {InteractionSlots3D} from './tactical-ai.js'

export interface NavigationTile3D extends Position {id:number;walkable:boolean}
export interface TraversalLink3D {
  id:string;from:number;to:number;kind:'jump'|'ladder'|'door';cost:number;capacity:number;bidirectional?:boolean
}
export interface NavigationStep3D { tile:NavigationTile3D; link?:string; cost:number }

/** Sample the highest surface in each optional elevation band of an indexed browser scene into a cardinal grid.
 * Local edits replace only the affected tile. Off-mesh links are explicitly authored. */
export class NavigationTiles3D {
  private tiles:NavigationTile3D[]=[]
  private departures=new Map<number,TraversalLink3D[]>()
  private boxes:ReturnType<typeof expand>
  readonly reservations:InteractionSlots3D
  private revision=0
  get version(){return this.revision}
  constructor(scene:NavigationMeshOptions3D,private readonly grid:{
    x:number;z:number;columns:number;rows:number;size:number;stepHeight:number
    /** Increasing inclusive floor ceilings. Tile id = level * rows * columns + row * columns + column. */
    levelCeilings?:readonly number[]
  },links:readonly TraversalLink3D[]=[]){
    const {columns,rows,size,stepHeight,x,z}=grid
    if(![columns,rows].every(Number.isSafeInteger)||Math.min(columns,rows)<1||columns*rows>250000||
      ![size,stepHeight,x,z].every(Number.isFinite)||size<=0||stepHeight<0)throw RangeError('Invalid navigation tile settings')
    const levels=grid.levelCeilings??[Infinity],stride=rows*columns
    if(!levels.length||levels.length*stride>250000||Array.from(levels).some((y,i)=>
      !(Number.isFinite(y)||y===Infinity)||(i>0&&y<=levels[i-1])))throw RangeError('Invalid level ceilings')
    this.grid={...grid,levelCeilings:[...levels]}
    const mesh=new NavigationMesh3D(scene)
    this.boxes=expand(scene.obstacles??[],scene.radius,scene.height)
    for(let id=0;id<stride*levels.length;id++){
      const cx=x+(id%columns+.5)*size,cz=z+(Math.floor((id%stride)/columns)+.5)*size
      const level=Math.floor(id/stride)
      const hit=mesh.surfaceAt(cx,cz,levels[level])
      const surface=hit&&level>0&&hit.y<=levels[level-1]+1e-8?undefined:hit
      this.tiles.push(Object.freeze({id,x:cx,z:cz,y:surface?.y??0,walkable:!!surface?.walkable&&clear(surface,surface,this.boxes)}))
    }
    this.reservations=new InteractionSlots3D(links)
    for(const link of links){
      if(!this.tiles[link.from]||!this.tiles[link.to]||!Number.isFinite(link.cost)||link.cost<0)
        throw Error('Invalid traversal link')
      const add=(edge:TraversalLink3D)=>{
        const outgoing=this.departures.get(edge.from)??[]
        outgoing.push(edge)
        this.departures.set(edge.from,outgoing)
      }
      add({...link})
      if(link.bidirectional)add({...link,from:link.to,to:link.from})
    }
  }
  tile(id:number){
    const tile=this.tiles[id]
    if(!tile)throw Error('Invalid navigation tile')
    return tile
  }
  edit(id:number,patch:{walkable:boolean;y?:number}){
    const tile=this.tile(id),y=patch.y??tile.y
    if(!Number.isFinite(y))throw RangeError('Invalid elevation')
    const next={...tile,y,walkable:patch.walkable}
    if(next.walkable&&!clear(next,next,this.boxes))throw Error('Obstructed tile')
    this.tiles[id]=Object.freeze(next)
    this.revision++
  }
  reserve(id:string,actor:string,from:number,to:number){
    if(!this.departures.get(from)?.some(link=>link.id===id&&link.to===to)||
      !this.tile(from).walkable||!this.tile(to).walkable)return
    return this.reservations.reserve(id,actor)
  }
  path(start:number,goal:number,avoidBusy=true){
    if(!this.tile(start).walkable||!this.tile(goal).walkable)return []
    const {columns,rows,size,stepHeight}=this.grid
    const queue=new SearchQueue(),prior=new Map<number,{from:number;step:NavigationStep3D}>()
    let order=0
    function push(from:number,tile:NavigationTile3D,cost:number,link?:string){
      if(!tile.walkable||cost>=(prior.get(tile.id)?.step.cost??Infinity))return
      prior.set(tile.id,{from,step:{tile,cost,link}})
      queue.push({id:tile.id,score:cost,priority:cost,order:order++})
    }
    push(start,this.tile(start),0)
    for(let entry=queue.pop();entry;entry=queue.pop()){
      const {id,score}=entry
      if(prior.get(id)!.step.cost!==score)continue
      if(id===goal){
        const path:NavigationStep3D[]=[]
        for(let i=id;;i=prior.get(i)!.from){
          path.push(prior.get(i)!.step)
          if(i===start)return path.reverse()
        }
      }
      const a=this.tile(id),col=id%columns,row=Math.floor(id/columns)%rows
      for(const i of [row?id-columns:-1,col?id-1:-1,col+1<columns?id+1:-1,row+1<rows?id+columns:-1]){
        const b=this.tiles[i]
        if(b?.walkable&&Math.abs(b.y-a.y)<=stepHeight&&clear(a,b,this.boxes))push(id,b,score+size)
      }
      for(const link of this.departures.get(id)??[])
        if(!avoidBusy||this.reservations.available(link.id))push(id,this.tile(link.to),score+link.cost,link.id)
    }
    return []
  }
}
