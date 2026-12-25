import type {TerrainCell3D} from './terrain.js'
import type {WorldLease3D} from './world-stream.js'

export interface GridPiece3D extends TerrainCell3D { asset:string;quarterTurns:0|1|2|3 }

/** A single source of cell IDs for scene, collision and TerrainGrid3D.
 * Allocate detached resources. The host connects them using entries(). */
export class PieceGrid3D<V,C> {
  private live=new Map<string,{piece:GridPiece3D;lease:WorldLease3D<{visual:V;collider:C}>}>()
  private occupied=new Map<string,string>()
  constructor(private readonly create:(piece:Readonly<GridPiece3D>)=>WorldLease3D<{visual:V;collider:C}>){}
  private key(p:GridPiece3D){return JSON.stringify([p.level,p.col,p.row])}
  set(input:GridPiece3D){
    const piece=Object.freeze({...input}),key=this.key(piece)
    const existing=this.occupied.get(key)
    if(!piece.id||!piece.asset||!piece.level||![piece.col,piece.row].every(Number.isSafeInteger)||
      !Number.isFinite(piece.y)||![0,1,2,3].includes(piece.quarterTurns)||existing&&existing!==piece.id)
      throw Error('Invalid or occupied piece')
    const lease=this.create(piece)
    this.remove(piece.id)
    this.live.set(piece.id,{piece,lease})
    this.occupied.set(key,piece.id)
  }
  remove(id:string){
    const current=this.live.get(id)
    if(!current)return
    this.occupied.delete(this.key(current.piece))
    this.live.delete(id)
    current.lease.release()
  }
  entries(){
    return Array.from(this.live.values(),({piece,lease})=>({cell:piece,visual:lease.value.visual,collider:lease.value.collider}))
  }
  save(){return Array.from(this.live.values(),({piece})=>({...piece}))}
  restore(pieces:readonly GridPiece3D[]){
    const next=new PieceGrid3D(this.create)
    try{
      for(const p of pieces){
        if(next.live.has(p.id))throw Error('Duplicate grid piece')
        next.set(p)
      }
    }catch(error){next.dispose();throw error}
    this.dispose()
    this.live=next.live
    this.occupied=next.occupied
  }
  dispose(){for(const id of this.live.keys())this.remove(id)}
}
