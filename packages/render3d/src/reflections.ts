import {
  Color, CubeCamera, LinearMipmapLinearFilter, Light, Mesh, MeshStandardMaterial, WebGLCubeRenderTarget,
  type Material, type Object3D, type Scene, type WebGLRenderer
} from 'three'
import type { ReflectionProbe3D } from './scene.js'
import { inferSurface } from './studio.js'

type Binding = { texture: {value: WebGLCubeRenderTarget['texture']}, strength: {value:number},lod:{value:number} }
// Three may reuse the same program after a size change or opt-in toggle.
// Keep each material's uniform objects stable across replacement textures.
const uniforms = new WeakMap<Material,{ texture: {value:Binding['texture']['value']|null}, strength: {value:number},lod:{value:number} }>()
const hooks = new WeakMap<Material,{ binding:Binding, restore:()=>void }>()

// Preserve existing studio, skinning, opacity and material hooks. No probe
// uniforms or shader variant are present in the default rendering path.
function bind(material: Material, binding?: Binding) {
  const current = hooks.get(material)
  if (!binding) {
    current?.restore()
    return
  }
  let slots=uniforms.get(material)
  if (!slots) {
    slots={texture:{value:null},strength:{value:0},lod:{value:0}}
    uniforms.set(material,slots)
  }
  slots.texture.value=binding.texture.value
  slots.strength.value=binding.strength.value
  slots.lod.value=binding.lod.value
  if (current) {
    current.binding=binding
    return
  }
  const compile = material.onBeforeCompile, key = material.customProgramCacheKey
  const originalKey = key.call(material)
  material.customProgramCacheKey = () => originalKey + '-scene-reflection'
  material.onBeforeCompile = function(shader,renderer) {
    compile.call(this, shader, renderer)
    shader.uniforms.maverickProbe = slots.texture
    shader.uniforms.probeStrength = slots.strength
    shader.uniforms.probeLod = slots.lod
    shader.fragmentShader = 'uniform samplerCube maverickProbe; uniform float probeStrength,probeLod;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 probeView = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
        vec3 probeRay = inverseTransformDirection(reflect(-probeView, normal), viewMatrix);
        float probeWeight = probeStrength;
        float blurLevel=0.;
        #ifdef STANDARD
          blurLevel=roughnessFactor*probeLod;
          probeWeight *= (1.0 - roughnessFactor) * (1.0 - roughnessFactor);
        #endif
        outgoingLight += (probeLod>0.?textureLod(maverickProbe,probeRay,blurLevel):textureCube(maverickProbe,probeRay)).rgb * probeWeight;
        #include <opaque_fragment>
      `)
  }
  hooks.set(material,{binding,restore(){
    material.customProgramCacheKey = key
    material.onBeforeCompile = compile
    material.needsUpdate = true
    slots.texture.value=null
    hooks.delete(material)
  }})
  material.needsUpdate = true
}

// Camera panels may temporarily substitute a detailed or Cel material.
export function inheritReflection(source: Material, target: Material) {
  bind(target,hooks.get(source)?.binding)
}

/** One world probe per evaluated scene, shared by all receiver instances.
 * Explicit contributors and receivers are disjoint to avoid texture feedback. */
class Probe {
  private selection=new Map<Object3D,readonly number[]>()
  private mask=''
  private local=false
  private camera?: CubeCamera
  private dirty=true
  private receivers=new Set<Material>()
  private contributors=new Set<Object3D>()
  private binding?: Binding
  private readonly black = new Color(0)
  get colorBytes() {
    const width=this.camera?.renderTarget.width??0
    return 6*width*width*4
  }
  setup(scene: Scene, spec: ReflectionProbe3D,excluded:Set<string>) {
    {
      const size = spec.size ?? 64
      if (!this.camera || this.camera.renderTarget.width !== size||this.camera.renderTarget.texture.generateMipmaps!==!!spec.blur) {
        this.dispose()
        const target = new WebGLCubeRenderTarget(size)
        if(spec.blur){
          target.texture.generateMipmaps=true
          target.texture.minFilter=LinearMipmapLinearFilter
        }
        this.camera = new CubeCamera(.001,500,target)
        this.binding = {texture:{value:target.texture},strength:{value:0},lod:{value:spec.blur?Math.log2(size)-1:0}}
      }
      const p=this.camera.position
      this.dirty ||= spec.refresh!==false || p.x!==spec.position[0] || p.y!==spec.position[1] || p.z!==spec.position[2]
      p.fromArray(spec.position)
      this.binding!.strength.value = spec.intensity ?? .35
    }
    this.selection.clear()
    this.local=!!spec.receivers||!!spec.contributors?.nodes||!!excluded.size
    const mask=JSON.stringify([spec.contributors,spec.receivers])
    this.dirty ||= mask!==this.mask
    this.mask=mask
    const guests=new Set<Object3D>()
    const next=new Set<Material>()
    for (const root of scene.children) {
      if(root instanceof Light)continue
      const id=root.userData.frameNodeId
      if(id&&!this.local)continue
      const filter=spec.contributors?.instances?.find(f=>root.userData.liveSlot===f.group)
      if(filter)this.selection.set(root,filter.indices)
      if(filter||spec.contributors?.actors?.includes(root.userData.actorId)||
         spec.contributors?.liveGroups?.includes(root.userData.liveSlot)||
         id&&!excluded.has(id)&&(!spec.contributors?.nodes||spec.contributors.nodes.includes(id))){
        guests.add(root)
        continue
      }
      if(spec.receivers?!spec.receivers.includes(id):!!id)continue
      root.traverse(object => {
        if (!(object instanceof Mesh)||id&&object!==root) return
        for (const m of Array.isArray(object.material) ? object.material : [object.material]) {
          if (!(m instanceof MeshStandardMaterial)) continue
          if(!spec.surfaces || spec.surfaces.includes(inferSurface(m))) {
            next.add(m)
            bind(m,this.binding)
          }
        }
      })
    }
    for(const m of this.receivers)if(!next.has(m))bind(m)
    this.dirty ||= guests.size!==this.contributors.size||[...guests].some(o=>!this.contributors.has(o))
    this.contributors=guests
    this.receivers=next
  }
  capture(renderer: WebGLRenderer, scene: Scene) {
    const camera = this.camera
    if (!camera || !this.dirty) return
    const hidden = scene.children.filter(o=>o.visible && !this.contributors.has(o) && (this.local||!o.userData.frameNodeId) && !(o instanceof Light))
    const background=scene.background, shadow=renderer.shadowMap.enabled, xr=renderer.xr.enabled
    const target=renderer.getRenderTarget(), face=renderer.getActiveCubeFace(), level=renderer.getActiveMipmapLevel()
    const restore:(()=>void)[]=[]
    try {
      for(const [object,indices] of this.selection)restore.push(object.userData.selectInstances(indices))
      for (const child of hidden) child.visible = false
      scene.background = this.black
      renderer.shadowMap.enabled = false
      camera.update(renderer,scene)
      this.dirty=false
    } finally {
      for(const undo of restore)undo()
      for (const child of hidden) child.visible = true
      renderer.setRenderTarget(target,face,level)
      renderer.xr.enabled = xr
      renderer.shadowMap.enabled = shadow
      scene.background = background
    }
  }
  dispose() {
    for(const m of this.receivers)bind(m)
    this.receivers.clear()
    this.selection.clear()
    this.contributors.clear()
    this.camera?.renderTarget.dispose()
    this.camera = undefined
    this.dirty=true
    this.binding = undefined
  }
}

/** Legacy single probe or up to four local probes sharing one scene evaluation. */
export class SceneReflection {
  #probes:Probe[]=[]
  #layout=''
  get colorBytes(){return this.#probes.reduce((total,probe)=>total+probe.colorBytes,0)}
  setup(scene:Scene,input?:ReflectionProbe3D|readonly ReflectionProbe3D[]){
    const specs:readonly ReflectionProbe3D[]=!input?[]:Array.isArray(input)?input:[input]
    const layout=JSON.stringify(specs.map(s=>s.receivers))
    if(layout!==this.#layout)this.dispose()
    this.#layout=layout
    const excluded=new Set(specs.flatMap(p=>p.receivers??[]))
    specs.forEach((spec,i)=>(this.#probes[i]??=new Probe()).setup(scene,spec,excluded))
  }
  capture(renderer:WebGLRenderer,scene:Scene){
    for(const probe of this.#probes)probe.capture(renderer,scene)
  }
  dispose(){
    for(const probe of this.#probes)probe.dispose()
    this.#probes.length=0
  }
}
