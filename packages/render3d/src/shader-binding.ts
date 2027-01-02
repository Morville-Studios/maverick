import {MeshDepthMaterial,MeshDistanceMaterial,RGBADepthPacking,type Material,type Mesh,type Scene} from 'three'
import {updateShape} from './visual-deformation.js'
import {safeShader,type ShaderGraph3D} from './shader-graph.js'

type Plan=NonNullable<ReturnType<typeof safeShader>>
// Read the current pass's camera and first directional light. Use the mapped
// normal after Three has handled tangent space and double-sided materials.
const surfaceInputs=/* glsl */`
  vec3 mavView=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
  vec3 mavLight=vec3(0.),mavIntensity=vec3(0.);
  #if NUM_DIR_LIGHTS > 0
    mavLight=directionalLights[0].direction;
    mavIntensity=directionalLights[0].color;
  #endif
`
function patch(m:Material,source:Material,plan:Plan,surface:boolean){
  const key=source.customProgramCacheKey()+'|maverick|'+plan.key
  const compile=source.onBeforeCompile.bind(source)
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer)
    Object.assign(shader.uniforms,plan.values)
    const uv=plan.rgb&&surface?'varying vec2 mavGraphUv;\n':''
    shader.vertexShader=plan.header+uv+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n'+(uv?'mavGraphUv=uv;':'')+(plan.offset?'transformed+='+plan.offset+';':''))
    if(uv){
      const anchor=plan.surface?'#include <normal_fragment_maps>':'#include <color_fragment>'
      shader.fragmentShader=plan.header+uv+shader.fragmentShader.replace(anchor,
        anchor+'\n'+(plan.surface?surfaceInputs:'')+'diffuseColor.rgb='+plan.rgb+';')
    }
  }
  return m
}

// Isolate per-object uniforms even for pooled actor materials. Capture tools
// substitute their own materials before draw, so bind as late as possible.
function binding(mesh:Mesh,plan:Plan){
  const oldDepth=mesh.customDepthMaterial,oldDistance=mesh.customDistanceMaterial,cull=mesh.frustumCulled
  const variants=new Map<Material,{key:string;hook:Material['onBeforeCompile'];material:Material}>()
  if(plan.offset){
    mesh.frustumCulled=false
    const depth=new MeshDepthMaterial({depthPacking:RGBADepthPacking})
    const distance=new MeshDistanceMaterial()
    mesh.customDepthMaterial=patch(depth,oldDepth??depth,plan,false)
    mesh.customDistanceMaterial=patch(distance,oldDistance??distance,plan,false)
  }
  function variant(m:Material){
    const key=m.customProgramCacheKey()
    const hit=variants.get(m)
    if(hit?.key===key&&hit.hook===m.onBeforeCompile)return hit.material.copy(m)
    hit?.material.dispose()
    if(variants.size>=16){
      const first=variants.keys().next().value!
      variants.get(first)!.material.dispose()
      variants.delete(first)
    }
    const material=patch(m.clone(),m,plan,m.type==='MeshStandardMaterial'||m.type==='MeshPhysicalMaterial')
    variants.set(m,{key,material,hook:m.onBeforeCompile})
    return material
  }
  return {plan,
    swap(){
      const original=mesh.material
      mesh.material=Array.isArray(original)?original.map(variant):variant(original)
      return ()=>{mesh.material=original}
    },
    dispose(){
      for(const v of variants.values())v.material.dispose()
      if(plan.offset){
        mesh.customDepthMaterial?.dispose()
        mesh.customDistanceMaterial?.dispose()
        mesh.customDepthMaterial=oldDepth
        mesh.customDistanceMaterial=oldDistance
        mesh.frustumCulled=cull
      }
    }}
}
const scenes=new WeakMap<Scene,Map<Mesh,ReturnType<typeof binding>>>()
export function bindGraph(scene:Scene,mesh:Mesh,graph?:ShaderGraph3D){
  let list=scenes.get(scene)
  const active=list?.get(mesh)
  let next=safeShader(graph)
  const evaluate=next&&graph?.deformation==='geometry'
  updateShape(mesh,evaluate?graph:undefined)
  if(evaluate&&next)next=next.rgb?{...next,offset:'',key:next.key+'|geometry'}:undefined
  if(!active&&!next)return
  if(active){
    if(next?.key===active.plan.key){
      for(const [name,v] of Object.entries(next.values))active.plan.values[name].value=v.value
      return
    }
    active.dispose()
    list!.delete(mesh)
  }
  if(next){
    if(!list)scenes.set(scene,list=new Map())
    list.set(mesh,binding(mesh,next))
  }
}
export function drawGraphs(scene:Scene,draw:()=>void){
  const list=scenes.get(scene)
  if(!list?.size)return draw()
  const undo:Array<()=>void>=[]
  try{
    for(const v of list.values())undo.push(v.swap())
    draw()
  }finally{for(const restore of undo)restore()}
}
