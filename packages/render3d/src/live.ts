import {interpolateGLSL,motionRows} from './crowd-interpolation.js'
import { AnimatedBounds } from './animated-bounds.js'
import { applyStudio, feather, inferSurface } from './studio.js'
import {
  DataTexture, FloatType, RGBAFormat, InstancedBufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, MeshDepthMaterial, RGBADepthPacking,
  Bone, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group,
  LineBasicMaterial, LineSegments, Matrix4, MeshStandardMaterial, Scene, Skeleton,
  SkinnedMesh, RepeatWrapping, SRGBColorSpace, Texture
} from 'three'
import type { LiveSkin, SkinPart } from './scene.js'

// Compose with studio shading. Depth and feathered tips use the same fit.
function fitMaterial(material: MeshStandardMaterial | MeshDepthMaterial, weights: Float32Array) {
  const compile = material.onBeforeCompile.bind(material)
  const key = material.customProgramCacheKey()
  const depth = material instanceof MeshDepthMaterial
  material.customProgramCacheKey = () => key + '-live-fit-1'
  material.onBeforeCompile = (shader, renderer) => {
    compile(shader, renderer)
    shader.uniforms.liveFit = { value: weights }
    const common = 'uniform float liveFit[10];\n' + (depth ? '' : 'varying vec3 beforeFit;\n')
    const attrs = Array.from({ length: 10 }, (_, i) => 'attribute vec4 field' + i + ';').join('\n')
    const sum = Array.from({ length: 9 }, (_, i) => 'field' + i + '*liveFit[' + i + ']').join('+')
    const skin = '#include <skinning_vertex>'
    if (!shader.vertexShader.includes(skin)) throw Error('Missing fit skinning hook')
    shader.vertexShader = common + attrs + '\n' + shader.vertexShader.replace(skin, /* glsl */ `
      ${depth ? '' : `mat4 originalSkin = boneMatX*skinWeight.x + boneMatY*skinWeight.y +
         boneMatZ*skinWeight.z + boneMatW*skinWeight.w;
      beforeFit = (modelViewMatrix*bindMatrixInverse*originalSkin*bindMatrix*vec4(transformed,1.)).xyz;`}
      if(liveFit[9]>0.){
        vec4 d = ${sum};
        float gap = d.w-dot(d.xyz,field9.xyz)-field9.w;
        transformed += d.xyz+field9.xyz*max(0.,gap);
      }
      ${skin}
      if(liveFit[9]>0.)transformed *= liveFit[9];
    `)
    if (depth) return
    const normal = '#include <normal_fragment_begin>'
    if (!shader.fragmentShader.includes(normal)) throw Error('Missing fit normal hook')
    shader.fragmentShader = common + shader.fragmentShader.replace(normal, /* glsl */ `
      ${normal}
      if(liveFit[9]>0.){
        vec3 a=cross(dFdx(beforeFit),dFdy(beforeFit));
        vec3 b=cross(dFdx(vViewPosition),dFdy(vViewPosition));
        if(dot(a,a)>1e-22 && dot(b,b)>1e-22){
          a=normalize(a); b=normalize(b);
          vec3 axis=cross(a,b);
          normal=normalize(normal+cross(axis,normal)+cross(axis,cross(axis,normal))/max(.001,1.+dot(a,b)));
        }
      }
    `)
  }
}

// One row per actor. All parts, feathered edges and shadows read the same pose.
class LiveDraw {
  readonly atlas = { value: null as DataTexture | null }
  readonly poses = { value: null as DataTexture | null }
  readonly baked = { value: false }
  readonly style = { value: 0 }
  readonly grayscale = { value: false }

  update(input: LiveSkin, limit: number) {
    const { instances, palette, style = 'material' } = input
    const mode = ['material','cel','clay'].indexOf(style)
    if (mode < 0) throw new RangeError('Invalid live style')
    if (!palette.length || palette.length % 16 || !palette.every(Number.isFinite))
      throw new RangeError('Invalid skin palette')
    if (instances) {
      const rows=input.bakedMotion?.poses
      const first=instances.length?motionRows(instances[0].palette):undefined
      const packed=first&&first.source===rows?.data&&instances.every(actor=>motionRows(actor.palette)?.table===first.table)?first.table:undefined
      const source=packed??rows?.data
      const canShare=rows && rows.width===palette.length/4 && rows.width<=limit &&
        Number.isInteger(rows.height) && rows.height>0 && rows.height<=limit &&
        rows.data.length===palette.length*rows.height && instances.length>0 &&
        (packed?.length===rows.data.length||instances.every(actor=>actor.palette.buffer===rows.data.buffer &&
          actor.palette.byteOffset>=rows.data.byteOffset &&
          (actor.palette.byteOffset-rows.data.byteOffset)%palette.byteLength===0 &&
          actor.palette.byteOffset+palette.byteLength<=rows.data.byteOffset+rows.data.byteLength))
      const stride = canShare ? 20 : palette.length + 16
      if (stride / 4 > limit || instances.length > limit) throw new RangeError('Live cast exceeds texture limit')
      for (const actor of instances) {
        if (actor.model.length !== 16 || actor.palette.length !== palette.length ||
            !actor.model.every(Number.isFinite) || !actor.palette.every(Number.isFinite))
          throw new RangeError('Invalid live actor matrix or palette')
      }
      this.baked.value=!!canShare
      if(!canShare || this.poses.value?.image.data!==source){
        this.poses.value?.dispose()
        this.poses.value=null
        if(canShare){
          this.poses.value=new DataTexture(source!,rows.width,rows.height,RGBAFormat,FloatType)
          this.poses.value.needsUpdate=true
        }
      }
      if (instances.length) {
        const width = stride / 4
        let texture = this.atlas.value
        if (!texture || texture.image.width !== width || texture.image.height < instances.length) {
          texture?.dispose()
          texture = new DataTexture(new Float32Array(stride * instances.length), width, instances.length, RGBAFormat, FloatType)
          this.atlas.value = texture
        }
        const data = texture.image.data as unknown as Float32Array
        instances.forEach(({ model, palette }, i) => {
          data.set(model, i * stride)
          if(canShare&&packed){
            const {a,b,mix}=motionRows(palette)!
            data.set([a,b,mix,1],i*stride+16)
          }else if(canShare)data.set([(palette.byteOffset-rows.data.byteOffset)/palette.byteLength,0,0,0],i*stride+16)
          else data.set(palette, i * stride + 16)
        })
        texture.needsUpdate = true
      }
    } else this.dispose()
    this.style.value = mode
    this.grayscale.value = !!input.grayscale
  }

  bind(material: MeshStandardMaterial | MeshDepthMaterial, crowd: boolean, alpha?: { value: number }) {
    const compile = material.onBeforeCompile.bind(material)
    const key = material.customProgramCacheKey() + (crowd ? '-cast' : '-solo')
    material.customProgramCacheKey = () => key
    material.onBeforeCompile = (shader, renderer) => {
      compile(shader, renderer)
      if (crowd) {
        shader.uniforms.liveAtlas = this.atlas
        shader.uniforms.liveAnimation = this.poses
        shader.uniforms.liveBaked = this.baked
        shader.vertexShader = shader.vertexShader.replace('#include <skinning_pars_vertex>', /* glsl */ `
          uniform mat4 bindMatrix, bindMatrixInverse;
          uniform highp sampler2D liveAtlas;
          mat4 liveMatrix(int x) {
            ivec2 p = ivec2(x, gl_InstanceID);
            return mat4(texelFetch(liveAtlas,p,0),texelFetch(liveAtlas,p+ivec2(1,0),0),
              texelFetch(liveAtlas,p+ivec2(2,0),0),texelFetch(liveAtlas,p+ivec2(3,0),0));
          }
          uniform highp sampler2D liveAnimation;
          uniform bool liveBaked;
          ${interpolateGLSL}
          mat4 getBoneMatrix(float i) {
            if(!liveBaked)return liveMatrix(0) * liveMatrix(4 + int(i)*4);
            vec4 pair=texelFetch(liveAtlas,ivec2(4,gl_InstanceID),0);
            if(pair.w>0.)return liveMatrix(0)*liveTRS(int(i)*4,pair.xyz);
            int row=int(pair.x);
            ivec2 p=ivec2(int(i)*4,row);
            return liveMatrix(0)*mat4(texelFetch(liveAnimation,p,0),texelFetch(liveAnimation,p+ivec2(1,0),0),
              texelFetch(liveAnimation,p+ivec2(2,0),0),texelFetch(liveAnimation,p+ivec2(3,0),0));
          }
        `)
      }
      if (!(material instanceof MeshStandardMaterial)) return
      shader.uniforms.liveAlpha = alpha!
      shader.uniforms.liveStyle = this.style
      shader.uniforms.liveGray = this.grayscale
      shader.fragmentShader = 'uniform float liveAlpha; uniform int liveStyle; uniform bool liveGray;\n' +
        shader.fragmentShader.replace('#include <opaque_fragment>', /* glsl */ `
          if (liveStyle == 1) {
            float shade = max(dot(outgoingLight,vec3(.2126,.7152,.0722)),.001);
            outgoingLight *= (floor(min(shade,1.) * 4.) + .5) / (4. * shade);
          }
          if (liveStyle == 2) outgoingLight = vec3(.81,.70,.58) * (.22 + .78 * max(0.,dot(normal,normalize(vec3(.4,.6,1.)))));
          if (liveGray) outgoingLight = vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)));
          // Apply inspection after authored cutouts and feathering.
          diffuseColor.a *= liveAlpha;
          #include <opaque_fragment>
        `)
    }
  }

  dispose() {
    this.atlas.value?.dispose()
    this.atlas.value = null
    this.poses.value?.dispose()
    this.poses.value=null
  }
}

/** One editor-owned surface. The host keeps ownership of arrays and image bitmaps. */
export class LivePreview {
  readonly #draw = new LiveDraw()
  #bounds?: AnimatedBounds
  #crowd = false
  readonly #group = new Group()
  readonly #maps = new Map<ImageBitmap, Texture>()
  #parts?: readonly SkinPart[]
  #skeleton?: Skeleton
  #lines?: LineSegments<BufferGeometry, LineBasicMaterial>
  readonly #fit = new Float32Array(10)
  #retired: (MeshStandardMaterial | MeshDepthMaterial)[] = []
  #tips: MeshStandardMaterial[] = []
  readonly #opacity: { value: number }[] = []
  #meshes: SkinnedMesh<BufferGeometry, MeshStandardMaterial>[] = []

  constructor(scene: Scene, private readonly studio: boolean, slot=0) {
    this.#group.userData.liveSlot=slot
    scene.add(this.#group)
  }

  #rebuild(parts: readonly SkinPart[], count: number, crowd: boolean) {
    if (!count || !Number.isInteger(count)) throw new RangeError('Invalid skin palette')
    for (const p of parts) {
      const n = p.positions.length / 3
      if (p.joints.some(joint => joint >= count)) throw new RangeError("Live joint outside palette")
      if ((p.fitField && p.fitField.length !== n*40) || !Number.isInteger(n) || p.normals.length !== n*3 || p.uvs.length !== n*2 ||
          p.joints.length !== n*4 || p.weights.length !== n*4 || (p.colors && p.colors.length !== n*3))
        throw new RangeError('Inconsistent skin attributes')
    }
    this.#clearGeometry()
    this.#crowd = crowd
    const used = new Set<ImageBitmap>()
    const map = (image?: ImageBitmap, color = false) => {
      if (!image) return null
      used.add(image)
      let tex = this.#maps.get(image)
      if (!tex) {
        tex = new Texture(image)
        tex.flipY = false
        if (this.studio) tex.wrapS = tex.wrapT = RepeatWrapping
        if (color) tex.colorSpace = SRGBColorSpace
        tex.needsUpdate = true
        this.#maps.set(image,tex)
      }
      return tex
    }
    // Palette matrices already contain the inverse bind. Bones stay outside
    // the scene graph so world transforms are never recomputed during draw.
    const skeleton = new Skeleton(Array.from({length:count}, () => new Bone()))
    this.#skeleton = skeleton
    for (const p of parts) {
      const geometry = crowd ? new InstancedBufferGeometry() : new BufferGeometry()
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
      if (p.surface) material.userData.surface = p.surface
      if (this.studio) applyStudio(material,inferSurface(material))
      const mesh = new SkinnedMesh(geometry,material)
      mesh.bind(skeleton,new Matrix4())
      mesh.frustumCulled = false
      mesh.castShadow = mesh.receiveShadow = true
      const tips = this.studio && p.surface === 'hair' && material.alphaTest > 0 ? feather(mesh,material) : undefined
      if (tips) this.#tips.push(tips)
      if (p.fitField) {
        const buffer = new InterleavedBuffer(p.fitField,40)
        for (let i=0;i<10;i++) geometry.setAttribute('field'+i,new InterleavedBufferAttribute(buffer,4,4*i))
        fitMaterial(material,this.#fit)
        if (tips) fitMaterial(tips,this.#fit)
      }
      const alpha = { value: 1 }
      this.#opacity.push(alpha)
      material.userData.liveAlpha = alpha
      if (tips) tips.userData.liveAlpha = alpha
      if(crowd)mesh.userData.bindDataPass=(target:MeshDepthMaterial)=>{
        if(p.fitField)fitMaterial(target,this.#fit)
        this.#draw.bind(target,true)
      }
      this.#draw.bind(material,crowd,alpha)
      if (tips) this.#draw.bind(tips,crowd,alpha)
      if (crowd || p.fitField) {
        const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
        if (p.fitField) fitMaterial(depth,this.#fit)
        this.#draw.bind(depth,crowd)
        mesh.customDepthMaterial = depth
      }
      this.#group.add(mesh)
      this.#meshes.push(mesh)
    }
    for (const [image, tex] of this.#maps) {
      if (!used.has(image)) { tex.dispose(); this.#maps.delete(image) }
    }
    this.#parts = parts
  }

  sync(input: LiveSkin, limit: number, revision?:number) {
    const { parts, palette, changed, segments } = input
    if (segments && (segments.length % 6 || !segments.every(Number.isFinite)))
      throw new RangeError('Expected finite diagnostic line endpoint pairs')
    const opacity = input.partOpacity
    if (opacity && (opacity.length > parts.length ||
        opacity.some(a => a !== undefined && (!Number.isFinite(a) || a < 0 || a > 1))))
      throw new RangeError('Invalid live part opacity')
    this.#draw.update(input,limit)
    const crowd = input.instances !== undefined
    if (input.fitWeights) {
      if (input.fitWeights.length !== 10 || !input.fitWeights.every(Number.isFinite) || input.fitWeights[9] <= 0)
        throw new RangeError('Invalid fit weights')
      this.#fit.set(input.fitWeights)
    } else this.#fit.fill(0)
    this.#group.userData.selectInstances=input.instances?(indices:readonly number[])=>{
      const select=(data:LiveSkin)=>{
        this.#draw.update(data,limit)
        for(const mesh of this.#meshes)(mesh.geometry as InstancedBufferGeometry).instanceCount=data.instances!.length
      }
      select({...input,instances:indices.map(i=>input.instances![i])})
      return ()=>select(input)
    }:undefined
    const count = palette.length / 16
    if (this.#parts !== parts || this.#skeleton?.bones.length !== count || this.#crowd !== crowd) this.#rebuild(parts,count,crowd)
    this.#skeleton!.bones.forEach((bone,i) => bone.matrixWorld.fromArray(palette,i*16))
    for (const tip of this.#tips) tip.visible = !input.wireframe
    const dirty = changed?.length ? new Set(changed) : undefined
    this.#meshes.forEach((mesh,i) => {
      const alpha = this.#opacity[i].value = opacity?.[i] ?? 1
      mesh.visible = alpha > 0 && input.instances?.length !== 0
      mesh.castShadow = alpha === 1
      if (mesh.material.transparent !== (alpha < 1)) {
        mesh.material.transparent = alpha < 1
        mesh.material.depthWrite = alpha === 1
        mesh.material.needsUpdate = true
      }
      if (mesh.geometry instanceof InstancedBufferGeometry) {
        mesh.geometry.instanceCount=input.instances!.length
        mesh.userData.liveInstances=input.instances
      }
      mesh.material.wireframe = !!input.wireframe
      if (changed && !dirty?.has(i)) return
      mesh.geometry.attributes.position.needsUpdate = true
      mesh.geometry.attributes.normal.needsUpdate = true
    })
    if(input.animatedBounds || this.#bounds){
      this.#bounds ??= new AnimatedBounds(this.#group)
      this.#bounds.update(input.animatedBounds,revision)
    }
    if (segments?.length) {
      if (!this.#lines) {
        this.#lines = new LineSegments(new BufferGeometry(),
          new LineBasicMaterial({ color: 0x67ffdb, depthTest:false, depthWrite:false, transparent:true }))
        this.#lines.renderOrder = 100
        this.#lines.frustumCulled = false
        this.#group.add(this.#lines)
      }
      // Inspection may show a finger, the entire skeleton or a collider
      // grid without replacing the actor. Keep only one live line buffer.
      let attr = this.#lines.geometry.attributes.position
      if (!attr || attr.array.length < segments.length) {
        this.#lines.geometry.dispose()
        this.#lines.geometry = new BufferGeometry()
        attr = new BufferAttribute(new Float32Array(segments.length),3).setUsage(DynamicDrawUsage)
        this.#lines.geometry.setAttribute('position',attr)
      }
      this.#lines.geometry.setDrawRange(0,segments.length / 3)
      attr.array.set(segments)
      attr.needsUpdate = true
    }
    if (this.#lines) this.#lines.visible = !!segments?.length && input.instances?.length !== 0
  }

  #clearGeometry() {
    this.#bounds = undefined
    this.#group.clear()
    this.#retired.push(...this.#tips)
    this.#tips = []
    for (const m of this.#meshes) {
      m.geometry.dispose()
      this.#retired.push(m.material)
      if (m.customDepthMaterial instanceof MeshDepthMaterial) this.#retired.push(m.customDepthMaterial)
    }
    this.#opacity.length = 0
    this.#meshes = []
    this.#skeleton?.dispose()
    this.#lines?.geometry.dispose()
    this.#lines?.material.dispose()
    this.#lines = this.#skeleton = this.#parts = undefined
  }

  // Keep programs referenced until replacement materials have drawn.
  // Three can then reuse identical shaders across topology changes.
  releaseRetired() {
    for (const material of this.#retired) material.dispose()
    this.#retired.length = 0
  }

  dispose() {
    this.#group.removeFromParent()
    this.#clearGeometry()
    this.#draw.dispose()
    this.releaseRetired()
    for (const t of this.#maps.values()) t.dispose()
    this.#maps.clear()
  }
}
