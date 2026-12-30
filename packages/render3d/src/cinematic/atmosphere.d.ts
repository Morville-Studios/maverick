import type {Vec3} from '../index.js'

/** World-space local medium. All distances use metres, time uses seconds. */
export interface DensityVolume3D {
  center:Vec3
  /** Positive ellipsoid semi-axes. */
  radii:Vec3
  /** Peak extinction per metre. Zero disables this region. */
  density:number
  /** sRGB scattering tint. */
  color?:number
  seed?:number
  /** Advection velocity of the internal density field in metres per second. */
  wind?:Vec3
  /** Evolving turbulence strength in [0,1]. */
  turbulence?:number
  /** Size of a noise cell in metres. */
  cellSize?:number
  start?:number
  /** Fade to zero over this duration. Omit for a persistent field. */
  lifetime?:number
}
export interface Atmosphere3D {
  seconds:number
  /** At most four local density fields. The first two active spotlights illuminate them. */
  volumes:readonly DensityVolume3D[]
  /** Samples along the visible portion of the ray, 4–32, default 16. */
  samples?:number
  /** Relative dimensions of the integration buffer. Default 1. */
  resolution?:1|0.5
  /** Fade attached smoke emitters against the current panel depth and soften their silhouettes. */
  softParticles?:boolean
  /** Ambient scattering strength, default 0.25. */
  ambient?:number
  /** Surface intersection fade distance in metres, default 0.08. */
  softness?:number
}
