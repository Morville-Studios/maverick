import { applyStudio, feather, inferSurface } from './studio.js'
import {
  Bone, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group,
  LineBasicMaterial, LineSegments, Matrix4, MeshStandardMaterial, Scene, Skeleton,
  SkinnedMesh, RepeatWrapping, SRGBColorSpace, Texture
} from 'three'
import type { LiveSkin, SkinPart } from './scene.js'

/** One editor-owned surface. The host keeps ownership of arrays and image bitmaps. */
export class LivePreview {
  private readonly group = new Group()
  private readonly maps = new Map<ImageBitmap, Texture>()
  private parts?: readonly SkinPart[]
  private skeleton?: Skeleton
  private lines?: LineSegments<BufferGeometry, LineBasicMaterial>
  private retired: MeshStandardMaterial[] = []
  private tips: MeshStandardMaterial[] = []
  private meshes: SkinnedMesh<BufferGeometry, MeshStandardMaterial>[] = []

  constructor(scene: Scene, private readonly studio: boolean) { scene.add(this.group) }

  private rebuild(parts: readonly SkinPart[], count: number) {
    if (!count || !Number.isInteger(count)) throw new RangeError('Invalid skin palette')
    for (const p of parts) {
      const n = p.positions.length / 3
      if (!Number.isInteger(n) || p.normals.length !== n*3 || p.uvs.length !== n*2 ||
          p.joints.length !== n*4 || p.weights.length !== n*4 || (p.colors && p.colors.length !== n*3))
        throw new RangeError('Inconsistent skin attributes')
    }
    this.clearGeometry()
    const used = new Set<ImageBitmap>()
    const map = (image?: ImageBitmap, color = false) => {
      if (!image) return null
      used.add(image)
      let tex = this.maps.get(image)
      if (!tex) {
        tex = new Texture(image)
        tex.flipY = false
        if (this.studio) tex.wrapS = tex.wrapT = RepeatWrapping
        if (color) tex.colorSpace = SRGBColorSpace
        tex.needsUpdate = true
        this.maps.set(image,tex)
      }
      return tex
    }
    // Palette matrices already contain the inverse bind. Bones stay outside
    // the scene graph so world transforms are never recomputed during draw.
    const skeleton = new Skeleton(Array.from({length:count}, () => new Bone()))
    this.skeleton = skeleton
    for (const p of parts) {
      const geometry = new BufferGeometry()
      geometry.setIndex(new BufferAttribute(p.indices,1))
      geometry.setAttribute('position',new BufferAttribute(p.positions,3).setUsage(DynamicDrawUsage))
      geometry.setAttribute('normal',new BufferAttribute(p.normals,3).setUsage(DynamicDrawUsage))
      geometry.setAttribute('uv',new BufferAttribute(p.uvs,2))
      geometry.setAttribute('skinIndex',new BufferAttribute(p.joints,4))
      geometry.setAttribute('skinWeight',new BufferAttribute(p.weights,4))
      if (p.colors) geometry.setAttribute('color', new BufferAttribute(p.colors,3))
      const mr = map(p.metalRough)
      const material = new MeshStandardMaterial({
        vertexColors: !!p.colors, side: DoubleSide, alphaTest: p.cutoff ?? 0,
        roughness: p.roughness ?? .72, metalness: p.metallic ?? 0,
        map: map(p.albedo,true), normalMap: map(p.normal),
        metalnessMap: mr, roughnessMap: mr
      })
      if (p.color) material.color.setRGB(...p.color)
      if (this.studio) applyStudio(material,p.surface ?? inferSurface(material))
      const mesh = new SkinnedMesh(geometry,material)
      mesh.bind(skeleton,new Matrix4())
      mesh.frustumCulled = false
      mesh.castShadow = mesh.receiveShadow = true
      if (this.studio && p.surface === 'hair' && material.alphaTest > 0)
        this.tips.push(feather(mesh,material))
      this.group.add(mesh)
      this.meshes.push(mesh)
    }
    for (const [image, tex] of this.maps) {
      if (!used.has(image)) { tex.dispose(); this.maps.delete(image) }
    }
    this.parts = parts
  }

  sync(input?: LiveSkin) {
    if (!input) {
      if (this.parts) this.dispose()
      return
    }
    const { parts, palette, changed, segments } = input
    const count = palette.length / 16
    if (this.parts !== parts || this.skeleton?.bones.length !== count) this.rebuild(parts,count)
    this.skeleton!.bones.forEach((bone,i) => bone.matrixWorld.fromArray(palette,i*16))
    for (const tip of this.tips) tip.visible = !input.wireframe
    this.meshes.forEach((mesh,i) => {
      mesh.material.wireframe = !!input.wireframe
      if (changed && !changed.includes(i)) return
      mesh.geometry.attributes.position.needsUpdate = true
      mesh.geometry.attributes.normal.needsUpdate = true
    })
    if (segments) {
      if (!this.lines) {
        this.lines = new LineSegments(new BufferGeometry(),
          new LineBasicMaterial({ color: 0x67ffdb, depthTest:false, depthWrite:false, transparent:true }))
        this.lines.geometry.setAttribute('position',new BufferAttribute(new Float32Array(segments.length),3))
        this.lines.renderOrder = 100
        this.lines.frustumCulled = false
        this.group.add(this.lines)
      }
      const attr = this.lines.geometry.attributes.position
      if (attr.array.length !== segments.length) throw new RangeError('Replace parts when bone topology changes')
      attr.array.set(segments)
      attr.needsUpdate = true
    }
    if (this.lines) this.lines.visible = !!segments
  }

  private clearGeometry() {
    this.group.clear()
    this.retired.push(...this.tips)
    this.tips = []
    for (const m of this.meshes) { m.geometry.dispose(); this.retired.push(m.material) }
    this.meshes = []
    this.skeleton?.dispose()
    this.lines?.geometry.dispose()
    this.lines?.material.dispose()
    this.lines = this.skeleton = this.parts = undefined
  }

  // Keep programs referenced until replacement materials have drawn.
  // Three can then reuse identical shaders across topology changes.
  releaseRetired() {
    for (const material of this.retired) material.dispose()
    this.retired.length = 0
  }

  dispose() {
    this.clearGeometry()
    this.releaseRetired()
    for (const t of this.maps.values()) t.dispose()
    this.maps.clear()
  }
}
