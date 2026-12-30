import type {ContactMesh3D} from './animated-contact.js'
import type {MovingSurface3D} from './animated-surface-pair.js'

/** Stable across samples. Change topology whenever vertex order or membership changes. */
export interface SurfacePatch3D {
  asset:string
  revision:string
  patch:string
  topology:string
  space:'world'
  distance:'m'
  time:'s'
}

/** A guarantee on every vertex after all transforms and deformation. */
export interface SurfaceGuarantee3D extends SurfacePatch3D {
  start:number
  end:number
  maxSpeed:number
  /** The binder rejects estimated or unknown speeds before evaluating any poses. */
  speedSource?:MovingSurface3D['speedSource']
}

export interface SurfaceSample3D extends SurfacePatch3D, ContactMesh3D {
  seconds:number
}

/** Bind an independently authored guarantee to evaluated observations.
 * Use with sweepAnimatedSurfaces3D. Observations cannot certify a bound. */
export function bindSurfacePatch3D(guarantee:SurfaceGuarantee3D,
  evaluate:(seconds:number)=>SurfaceSample3D):Readonly<MovingSurface3D> {
  if(!guarantee||typeof evaluate!=='function')throw RangeError('Missing surface guarantee or evaluator')
  const {asset,revision,patch,topology,start,end,maxSpeed,space,distance,time,speedSource='guaranteed'}=guarantee
  if([asset,revision,patch,topology].some(id=>typeof id!=='string'||!id.trim())||
    space!=='world'||distance!=='m'||time!=='s'||![start,end,maxSpeed].every(Number.isFinite)||
    start>end||maxSpeed<0||speedSource!=='guaranteed')throw RangeError('Invalid surface guarantee')
  return Object.freeze({
    maxSpeed,
    sample(seconds:number){
      if(!Number.isFinite(seconds)||seconds<start||seconds>end)throw RangeError('Outside guaranteed surface interval')
      const observed=evaluate(seconds)
      if(!observed||observed.asset!==asset||observed.revision!==revision||observed.patch!==patch||
        observed.topology!==topology||observed.space!==space||observed.distance!==distance||
        observed.time!==time||observed.seconds!==seconds)
        throw RangeError('Surface observation does not match guarantee')
      return observed
    }
  })
}
