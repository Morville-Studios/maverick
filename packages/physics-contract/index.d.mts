export class PhysicsError extends Error {
  readonly assetId: string
  readonly profile: string
  readonly shapeId: string
  readonly field: string
  constructor(context: {assetId:string,profile:string,shapeId:string},field:string,reason:string)
}

type Pair = [number,number]
type Triple = [number,number,number]
type Quaternion = [number,number,number,number]
type Rate = {numerator:number, denominator:number}
type Geometry2D = {kind:'rectangle',size:Pair} | {kind:'circle',radius:number}
type Geometry3D = {kind:'box',halfExtents:Triple} | {kind:'sphere',radius:number}
  | {kind:'capsule',axis:Triple,height:number,radius:number}
type Pose<V> = {offset:V, rotation:V extends Pair ? number : Quaternion, geometry:V extends Pair ? Geometry2D : Geometry3D}
type Shape<V> = Pose<V> & {
  id:string
  role:'movement'|'physical'|'trigger'|'hitbox'|'hurtbox'|'ragdoll'|'hair'|'cloth'
  anchor:string
  region?:string
  side?:'left'|'right'|'center'
  material:{massKg?:number,friction:number,restitution:number}
  group:string
  accepts:string[]
  excludes?:string[]
}
type Profile = {
  id:string
  shapes:string[]
  constraints:string[]
  channels:{id:string,authority:'baked'|'live'|'inactive'}[]
  tiers:string[]
  requires:string[]
  budget:{iterations:number,substeps:number}
  fallback:string|null
}
type Descriptor<V> = {
  format:'maverick.physics'
  version:1
  assetId:string
  bindingId:string
  timebase:Rate
  shapes:Shape<V>[]
  constraints:({
    id:string,a:string,b:string,pivotA:V,pivotB:V,limitsRad:Pair,stiffness:number,damping:number
  } & (V extends Pair ? {} : {axisA:Triple,axisB:Triple}))[]
  channels:{id:string,kind:'body'|'cloth'|'hair',shapes:string[]}[]
  tracks:{
    shapeId:string,clipId:string,timebase:Rate
    enabled:{start:number,end:number}[]
    markers:{frame:number,id:string}[]
    keys:(Pose<V>&{frame:number})[]
  }[]
  profiles:Profile[]
  defaultProfile:string
}
type Immutable<T> = {readonly [K in keyof T]:Immutable<T[K]>}
export const physicsSchemas: Immutable<Record<'descriptor'|'binding'|'reference', {
  $id:string
  $schema:string
  [key:string]:unknown
}>>
export type PhysicsDescriptor = Immutable<
  | (Descriptor<Pair> & {dimension:'2d',units:'px',pixelsPerMetre?:number})
  | (Descriptor<Triple> & {dimension:'3d',units:'m'})
>
export type PhysicsBinding = Immutable<{
  assetId:string
  bindingId:string
  dimension:'2d'|'3d'
  anchors:{id:string,kind:'pivot'|'element'|'bone'|'root'|'socket'}[]
  clips:{id:string,frames:number,timebase:Rate}[]
  groups:{id:string,bit:number}[]
  tier:string
  features:string[]
}>
export type PhysicsSnapshot = Immutable<{
  descriptor:PhysicsDescriptor
  profile:Profile
  masks:{id:string,group:number,accepts:number}[]
}>
/** Opt in to declared alternatives on a missing tier or capability. */
export function resolvePhysicsProfile(value:unknown,host:unknown,requested?:string): {
  readonly requested:string
  readonly fallbacks:readonly {readonly id:string; readonly field:'tiers'|'requires'; readonly reason:string}[]
  readonly snapshot:PhysicsSnapshot
}
export function validatePhysics(value:unknown,host:unknown,requested?:string):PhysicsSnapshot
export function openPhysics(manifest:unknown,host:unknown,readBytes:(path:string)=>Uint8Array|Promise<Uint8Array>,requested?:string):Promise<PhysicsSnapshot|null>
