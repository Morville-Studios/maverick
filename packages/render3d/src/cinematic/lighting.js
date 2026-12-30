import {sampleSun3D} from '../solar-clock.js'
import {hasPortrait,inheritPortrait} from '../portrait-binding.js'
import {inheritReflection} from '../reflections.js'
import * as T from 'three'
import {CSM} from 'three/addons/csm/CSM.js'
import {CSMShader} from 'three/addons/csm/CSMShader.js'
import {kelvin} from './finishing.js'

// Keep cascades local to this draw. Three's default helper replaces global chunks.
class LocalCSM extends CSM {
  _injectInclude(){}
}

function physical(source){
  const p=new T.MeshPhysicalMaterial()
  if(source.isMeshPhysicalMaterial)p.copy(source)
  else T.MeshStandardMaterial.prototype.copy.call(p,source)
  p.defines={STANDARD:'',PHYSICAL:''}
  return p
}

function finish(m,name){
  if(/skin/i.test(name)){
    m.roughness=Math.max(m.roughness,.52)
    m.specularIntensity=.5
    return 'skin'
  }
  if(/eyeball|^eye$|cornea/i.test(name)){
    m.clearcoat=1;m.clearcoatRoughness=.07;m.roughness=.22;m.ior=1.38
  }else if(/glass|eyewear/i.test(name)){
    m.clearcoat=1;m.clearcoatRoughness=.1;m.roughness=.14;m.ior=1.5
    if(/lens|glass/i.test(name)){m.transparent=true;m.opacity=Math.min(m.opacity,.25);m.depthWrite=false}
  }else if(/hair|braid|cropMat|browMat/i.test(name)){
    m.anisotropy=.68;m.anisotropyRotation=Math.PI/2;m.sheen=.28
    m.sheenColor.copy(m.color).lerp(new T.Color(.5,.42,.37),.25)
    if(m.alphaMap||m.transparent){m.alphaTest=Math.max(m.alphaTest,.12);m.alphaToCoverage=true}
  }else if(/fabric|top|cloth|hood|shirt|denim|swimwear/i.test(name)){
    m.sheen=.32;m.sheenColor.copy(m.color);m.sheenRoughness=.68
    return 'fabric'
  }else if(/metal|buckle|eyelets|brass/i.test(name)){
    m.metalness=.87;m.roughness=.28
  }
  return 'standard'
}

const physicalKeys=['roughness','specularIntensity','anisotropy','sheen']
const materialKeys=[...physicalKeys,'normalScale','emission','intensity','lightMap','bounce','cosmetics','wrinkles']
function hasPhysicalSettings(surface){
  return surface && materialKeys.some(key=>surface[key]!=null)
}

function decorate(m,role,csm){
  if(csm)csm.setupMaterial(m)
  const layers={cosmetics:{value:null},wrinkles:{value:null},makeup:{value:0},crease:{value:0}}
  m.userData.layers=layers
  const compile=m.onBeforeCompile
  m.customProgramCacheKey=()=>role+(csm?'cascades':'single')
  m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    if(csm)shader.fragmentShader=shader.fragmentShader
      .replace('#include <lights_fragment_begin>',CSMShader.lights_fragment_begin)
      .replace('#include <lights_pars_begin>',CSMShader.lights_pars_begin)
    if(role==='skin'){
      // Broad red-biased diffusion lobe plus forward transmission on grazing light.
      Object.assign(shader.uniforms,layers)
      shader.vertexShader='varying vec2 skinUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nskinUV=uv;')
      shader.fragmentShader='varying vec2 skinUV;uniform sampler2D cosmetics,wrinkles;uniform float makeup,crease;\n'+shader.fragmentShader.replace('#include <color_fragment>',[
        '#include <color_fragment>',
        'if(makeup>0.){vec4 layer=texture2D(cosmetics,skinUV);diffuseColor.rgb=mix(diffuseColor.rgb,layer.rgb,makeup*layer.a);}',
        'if(crease>0.)diffuseColor.rgb*=1.-.35*crease*texture2D(wrinkles,skinUV).r;',
        'vec2 cell=skinUV*1200.;float fine=1.-smoothstep(.25,1.,length(fwidth(cell)));',
        'diffuseColor.rgb*=1.+.035*fine*(fract(sin(dot(floor(cell),vec2(17.,31.)))*895.6)-.5);'
      ].join('\n'))
      const body=T.ShaderChunk.lights_physical_pars_fragment.replace(
        'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
        `float wrap = max(0.0,(dot(geometryNormal,directLight.direction)+.35)/1.35);
         float back = pow(max(0.,dot(geometryViewDir,-directLight.direction)),4.);
         vec3 scatter=directLight.color*(wrap*.36+back*.13)*vec3(1.,.46,.26);
         reflectedLight.directDiffuse += (irradiance*vec3(.72,.86,.91)+scatter)*BRDF_Lambert(material.diffuseColor);`)
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',body)
    }
    if(role==='fabric'){
      shader.vertexShader='varying vec2 weaveUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nweaveUV=uv*680.;')
      shader.fragmentShader='varying vec2 weaveUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\nfloat fadeWeave=1.-smoothstep(.25,2.,length(fwidth(weaveUV)));diffuseColor.rgb*=1.+.07*fadeWeave*sin(weaveUV.x)*sin(weaveUV.y);')
    }
  }
}

function skyMap(){
  const w=128,h=64,data=new Uint8Array(w*h*4)
  for(let i=0;i<w*h;i++){
    const y=Math.floor(i/w)/h,x=(i%w)/w
    const panel=Math.abs(y-.58)<.14&&(Math.abs(x-.18)<.07||Math.abs(x-.75)<.03)
    data.set(panel?[255,237,210,255]:y>.5?[63,96,157,255]:[63,43,31,255],i*4)
  }
  const sky=new T.DataTexture(data,w,h)
  sky.mapping=T.EquirectangularReflectionMapping;sky.needsUpdate=true
  return sky
}

export function studio(renderer){
  let sky,csm
  const bank=new Map(),rig=new T.Group()
  const blockers=new T.Group(),geo=new T.BoxGeometry()
  const flag=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
  function apply(scene,camera,view,paint){
    // A panel can request local shadows even when its frame has no sun.
    // Scope the switch to explicit casting lamps, including the fast path.
    const shadow=renderer.shadowMap
    if(shadow.enabled||!view.lights?.some(l=>l.shadows&&l.intensity&&(l.kind==='spot'||l.kind==='point')))
      return compose(scene,camera,view,paint)
    shadow.enabled=true
    try{return compose(scene,camera,view,paint)}
    finally{shadow.enabled=false}
  }
  function compose(scene,camera,view,paint){
    const s=view.settings??{}
    const tune=s.shadowStrength!=null||s.shadowBias!=null||s.normalBias!=null
    if(!tune&&!s.detail&&!s.cascades&&!s.environment&&!view.environment&&!view.surfaces&&!view.flags&&s.hour==null)return paint()
    const saved=[],sun=scene.children.find(l=>l.isDirectionalLight)
    const environment=scene.environment,amount=scene.environmentIntensity
    const old=sun&&[sun.visible,sun.position.clone(),sun.color.clone(),sun.intensity]
    const originalShadow=sun&&tune?{intensity:sun.shadow.intensity,bias:sun.shadow.bias,normalBias:sun.shadow.normalBias}:null
    const shadow=renderer.shadowMap.enabled
    try{
      if(originalShadow){
        sun.shadow.intensity=s.shadowStrength??originalShadow.intensity
        sun.shadow.bias=s.shadowBias??originalShadow.bias
        sun.shadow.normalBias=s.normalBias??originalShadow.normalBias
      }
      if(s.environment||view.environment){
        scene.environment=view.environment??(sky??=skyMap())
        scene.environmentIntensity=s.environment??1
      }
      if(s.hour!=null&&sun){
        const sample=sampleSun3D(s.hour)
        sun.position.set(...sample.position)
        sun.color.copy(kelvin(sample.temperature))
        sun.intensity*=sample.strength
      }
      const cascades=s.cascades&&sun?.castShadow&&view.look!=='cel'
      if(cascades){
        camera.updateMatrixWorld(true)
        csm??=new LocalCSM({camera,parent:rig,cascades:3,shadowMapSize:1024,maxFar:60,lightMargin:30})
        sun.visible=false;renderer.shadowMap.enabled=true
        csm.lightDirection.copy(sun.position).normalize().negate()
        for(const light of csm.lights){
          light.color.copy(sun.color);light.intensity=sun.intensity
          light.shadow.normalBias=s.normalBias??.008
          light.shadow.bias=s.shadowBias??-.00025
          light.shadow.intensity=s.shadowStrength??1
        }
        csm.updateFrustums();csm.update()
        scene.add(rig)
      }
      for(const f of view.flags??[]){
        const mesh=new T.Mesh(geo,flag)
        mesh.position.fromArray(f.position);mesh.scale.fromArray(f.size)
        mesh.rotation.set(...(f.rotation??[0,0,0]));mesh.castShadow=true
        blockers.add(mesh)
      }
      if(blockers.children.length)scene.add(blockers)
      function override(original){
        if(!original?.isMeshStandardMaterial)return original
        const surface=view.surfaces?.[original.name]
        const detail=surface?.detail??s.detail
        // A local opt-out retains the source shader, including studio hair and fit hooks.
        if(!detail&&!cascades&&!hasPhysicalSettings(surface))return original
        const key=original.uuid+':'+!!cascades+':'+!!detail
        let entry=bank.get(key)
        if(!entry){
          const mat=physical(original)
          const role=detail?finish(mat,original.userData.surface||original.name):'plain'
          decorate(mat,hasPortrait(original)?'portrait':role,cascades?csm:null)
          const defaults=Object.fromEntries(physicalKeys.map(k=>[k,mat[k]]))
          const release=()=>{
            original.removeEventListener('dispose',release)
            mat.dispose()
            bank.delete(key)
          }
          original.addEventListener('dispose',release)
          entry={mat,defaults,release}
          bank.set(key,entry)
        }
        const {mat,defaults}=entry
        inheritPortrait(original,mat)
        inheritReflection(original,mat)
        for(const k of physicalKeys)mat[k]=surface?.[k]??defaults[k]
        mat.normalScale.copy(original.normalScale).multiplyScalar(surface?.normalScale??1)
        const layers=mat.userData.layers
        layers.cosmetics.value=surface?.cosmetics??null
        layers.wrinkles.value=surface?.wrinkles??null
        layers.makeup.value=surface?.cosmetics?surface.makeup??1:0
        layers.crease.value=surface?.wrinkles?surface.crease??1:0
        mat.color.copy(original.color)
        mat.emissive.copy(original.emissive)
        if(surface?.emission!=null)mat.emissive.set(surface.emission)
        mat.emissiveIntensity=surface?.intensity??original.emissiveIntensity
        const map=surface?.lightMap??original.lightMap
        if(mat.lightMap!==map){mat.lightMap=map;mat.needsUpdate=true}
        mat.lightMapIntensity=surface?.bounce??original.lightMapIntensity
        return mat
      }
      scene.traverse(obj=>{
        if(!obj.isMesh)return
        const source=obj.material
        // Existing grouped meshes keep their shaders unless a group is targeted.
        if(Array.isArray(source)&&!source.some(m=>view.surfaces?.[m.name]))return
        const mat=Array.isArray(source)?source.map(m=>view.surfaces?.[m.name]?override(m):m):override(source)
        if(mat===source)return
        saved.push([obj,source]);obj.material=mat
      })
      return paint()
    }finally{
      for(const [obj,original] of saved)obj.material=original
      if(old){sun.visible=old[0];sun.position.copy(old[1]);sun.color.copy(old[2]);sun.intensity=old[3]}
      if(originalShadow)Object.assign(sun.shadow,originalShadow)
      renderer.shadowMap.enabled=shadow
      scene.environment=environment;scene.environmentIntensity=amount
      rig.removeFromParent();blockers.removeFromParent();blockers.clear()
    }
  }
  return {apply,dispose(){
    for(const light of csm?.lights??[])light.shadow.dispose()
    csm?.dispose();sky?.dispose();geo.dispose();flag.dispose()
    for(const {release} of bank.values())release()
  }}
}
