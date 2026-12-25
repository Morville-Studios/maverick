import {WaterSurface3D,type WaterOptions3D} from './environment.js'

export interface WaterRegion3D {
  id:string;x:number;z:number;width:number;depth:number
  /** Velocity in world metres per second along X and Z. */
  flow:readonly [number,number]
}

/** A shared world-space wave field and per-observer crossing state.
 * Use matching edge subdivisions at contacts for exact visual joins. */
export class ConnectedWater3D {
  readonly surfaces:WaterSurface3D[]=[]
  private wet=new Set<string>()
  constructor(private readonly regions:readonly WaterRegion3D[],y:number,
      options:Omit<WaterOptions3D,'position'|'width'|'depth'|'radius'|'waveOrigin'>={}){
    if(new Set(regions.map(r=>r.id)).size!==regions.length||
       regions.some(r=>!r.id||![r.x,r.z,...r.flow].every(Number.isFinite)))throw Error('Invalid water region')
    try{
      for(const {x,z,width,depth} of regions)this.surfaces.push(new WaterSurface3D({
        ...options,width,depth,position:[x,y,z],waveOrigin:[0,0]
      }))
    }catch(error){this.dispose();throw error}
  }
  sample(x:number,z:number,seconds:number){
    const i=this.regions.findIndex(r=>Math.abs(r.x-x)<=r.width/2&&Math.abs(r.z-z)<=r.depth/2)
    if(i<0)return
    const {id,flow}=this.regions[i]
    return {id,flow,height:this.surfaces[i].heightAt(x,z,seconds)}
  }
  crossing(observer:string,x:number,y:number,z:number,seconds:number){
    const water=this.sample(x,z,seconds)
    const below=!!water&&y<water.height
    if(this.wet.has(observer)===below)return
    if(below){this.wet.add(observer);return 'enter'}
    this.wet.delete(observer)
    return 'leave'
  }
  forget(observer:string){this.wet.delete(observer)}
  dispose(){this.wet.clear();this.surfaces.forEach(s=>s.dispose())}
}
