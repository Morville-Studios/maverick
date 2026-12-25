import {WorldStream3D,type WorldChunk3D,type StreamOptions3D} from './world-stream.js'

export interface LayerCell3D extends WorldChunk3D {
  col:number;row:number;layer:string
}
export interface WorldSource3D {col:number;row:number;layers:readonly string[]}

/** Share one lease for overlapping camera windows. Query proxies during loading,
 * after failed updates and beyond the active detail radius. */
export class WorldSources3D<T> {
  private stream:WorldStream3D<T,LayerCell3D>
  private cells:readonly LayerCell3D[]
  constructor(options:StreamOptions3D<T,LayerCell3D>){
    this.cells=options.chunks
    this.stream=new WorldStream3D(options)
  }
  update(sources:readonly WorldSource3D[],radius=1,signal?:AbortSignal){
    if(!Number.isSafeInteger(radius)||radius<0)throw RangeError('Invalid source radius')
    const selected=this.cells.filter(cell=>sources.some(source=>source.layers.includes(cell.layer)&&
      Math.abs(source.row-cell.row)<=radius&&Math.abs(source.col-cell.col)<=radius))
    return this.stream.select(selected.map(c=>c.id),signal)
  }
  visible<P>(source:WorldSource3D,visible:(cell:LayerCell3D)=>boolean,proxy:(cell:LayerCell3D)=>P){
    const live=this.stream.current()
    return this.cells.filter(c=>source.layers.includes(c.layer)&&visible(c))
      .map(cell=>live.has(cell.id)?{cell,value:live.get(cell.id)!}:{cell,proxy:proxy(cell)})
  }
  get stats(){return this.stream.stats}
  dispose(){this.stream.dispose()}
}
