/** A unique loaded mesh name or its ordinal within the current asset revision. */
export interface MorphBinding3D {
  mesh:string|number
  /** Guard ordinal bindings against a different mesh in a replacement asset. */
  meshName?:string
  target:string
}
export interface MorphGain3D extends MorphBinding3D { gain:number }
export interface MeshMorph3D extends MorphBinding3D {
  channel:string
  layer:string
  weight:number
  mode?:'replace'|'add'
}
export interface MorphWriter3D {
  layer:string
  channel:string
  mode:'replace'|'add'|'sample'
  /** Value after this operation minus the preceding value, before final saturation. */
  delta:number
  value:number
}
export interface MorphReport3D {
  actor:string
  asset:string
  mesh:number
  meshName:string
  target:string
  index:number
  /** Active weights of authored tracks. The mixer result is recorded once as sample. */
  clips:{name:string;weight:number;contribution:number}[]
  writers:MorphWriter3D[]
  conflict:boolean
  baked:boolean
  final:number
}
