/** Snapshot of one skinned mesh's current skeleton in glTF palette order.
 * Rotations are normalized XYZW, translations are metres and matrices are column-major.
 * World rotations compose the authored joint rotations, ignoring parent scale.
 * Use worldMatrices for positions and attached offsets under non-uniform scale. */
export interface PoseSample3D {
  readonly asset: string
  readonly mesh: number
  readonly joints: readonly string[]
  readonly translations: Float32Array
  readonly rotations: Float32Array
  readonly scales: Float32Array
  readonly worldMatrices: Float32Array
  readonly worldRotations: Float32Array
  readonly inverseBindMatrices: Float32Array
  readonly palette: Float32Array
}

/** Current animated mesh in world space. Normals are geometric vertex normals.
 * Morph indices follow this mesh's morph dictionary. */
export interface GeometrySample3D {
  readonly asset: string
  readonly mesh: number
  readonly positions: Float32Array
  /** Copied triangle topology for indexed meshes. Omitted for triangle lists. */
  readonly indices?: Uint32Array
  readonly normals: Float32Array
  readonly morphs: Readonly<Record<string,number>>
  readonly weights: Float32Array
}
