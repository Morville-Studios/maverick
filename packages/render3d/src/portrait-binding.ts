import {MeshStandardMaterial,type Material,type Mesh,type Texture} from 'three'
import {studioFringe} from './studio.js'
import type {Portrait3D} from './portrait.js'
import {portraitProgram,signature} from './portrait-shader.js'

type Variant={key:string,material:MeshStandardMaterial,program:ReturnType<typeof portraitProgram>}
const portraits=new WeakMap<Material,Variant>()
export function inheritPortrait(source:MeshStandardMaterial,target:MeshStandardMaterial,toon=false){
  const variant=portraits.get(source)
  if(!variant)return
  if(portraits.get(target)!==variant){
    variant.program.bind(target,toon)
    portraits.set(target,variant)
  }
  target.alphaMap=source.alphaMap
  target.alphaTest=source.alphaTest
  if(toon){
    target.opacity=source.opacity
    target.depthWrite=source.depthWrite
    target.alphaToCoverage=source.alphaToCoverage
  }
}
export function hasPortrait(m:Material){return portraits.has(m)}

// Normal, ID and motion shaders do not share Three's alpha chunks. Apply the
// same UV0 coverage discard before writing to their data buffers.
export function portraitPass(source:MeshStandardMaterial,pass:Material){
  if(!hasPortrait(source)||!source.alphaTest||!source.alphaMap)return pass
  const m=pass.clone()
  m.side=source.side
  m.customProgramCacheKey=()=> 'portrait-coverage-'+!!source.map
  m.onBeforeCompile=shader=>{
    shader.uniforms.pCoverage={value:source.alphaMap}
    shader.uniforms.pLimit={value:source.alphaTest/Math.max(.000001,source.opacity)}
    if(source.map)shader.uniforms.pAlpha={value:source.map}
    const start=/void main\s*\(\s*\)\s*\{/
    shader.vertexShader='varying vec2 pUV;\n'+shader.vertexShader.replace(start,'void main(){pUV=uv;')
    shader.fragmentShader='varying vec2 pUV;uniform sampler2D pCoverage,pAlpha;uniform float pLimit;\n'+
      shader.fragmentShader.replace(start,'void main(){if(texture2D(pCoverage,pUV).g'+
        (source.map?'*texture2D(pAlpha,pUV).a':'')+'<pLimit)discard;')
  }
  return m
}

// A variant lives only as long as its owning actor. The host owns all maps.
export function portraitBinding(meshes:readonly Mesh[]){
  const variants=new Map<Material,Map<string,Variant>>()
  const restore=new Map<Mesh,Mesh['material']>()
  const hidden=new Map<Mesh,boolean>()
  const used=new Set<Material>()
  function reset(){
    for(const [mesh,original] of restore)mesh.material=original
    for(const [layer,visible] of hidden)layer.visible=visible
    hidden.clear()
    restore.clear()
    used.clear()
  }
  function prune(){
    for(const [source,levels] of variants)if(!used.has(source)){
      for(const v of levels.values())v.material.dispose()
      variants.delete(source)
    }
  }
  return {reset,dispose(){reset();prune()},apply(p:Portrait3D){
    const q=p.quality??'balanced'
    function target(source:Material){
      const s=Object.hasOwn(p.materials,source.name)&&p.materials[source.name]
      if(!s||!(source instanceof MeshStandardMaterial)||s.role==='hair'&&(!s.coverage||!s.flow))return source
      used.add(source)
      const key=signature(s,q)
      // Keep at most one compiled variant per profile across distance transitions.
      let levels=variants.get(source)
      if(!levels)variants.set(source,levels=new Map())
      let v=levels.get(q)
      if(!v||v.key!==key){
        v?.material.dispose()
        const material=source.clone()
        const program=portraitProgram(s,q)
        program.bind(material)
        v={key,program,material}
        portraits.set(material,v)
        levels.set(q,v)
      }else v.program.update(s)
      const m=v.material
      m.color.copy(source.color)
      m.opacity=source.opacity
      if(s.coverage){
        m.alphaMap=s.coverage as Texture
        m.alphaTest=source.alphaTest||.42
        m.alphaToCoverage=true
      }
      return m
    }
    for(const mesh of meshes){
      const source=mesh.material
      const current=Array.isArray(source)?source.map(target):target(source)
      if(current!==source){
        // A legacy feather clone samples the source opacity and would fill new cutouts.
        const tips=studioFringe(mesh)
        if(tips){hidden.set(tips,tips.visible);tips.visible=false}
        restore.set(mesh,source)
        mesh.material=current
      }
    }
    prune()
  }}
}
