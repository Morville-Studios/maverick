import {bindLighting,receiverBody,receiverHeader,validateLighting,type ReceiverLighting3D} from './receiver-light.js'
import {Color,type MeshStandardMaterial,type Texture} from 'three'

export interface MaterialLayer3D {
  op:'mix'|'multiply'|'add'
  /** sRGB hex. */
  color:number
  amount:number
  pattern?:'solid'|'stripes'|'checker'|'pulse'
  frequency?:number
  phase?:number
}
export interface MaterialProgram3D {
  /** Ordered fragment operations applied after the base map, before lighting. */
  layers:readonly MaterialLayer3D[]
  /** Disable to use the original node's standard material. */
  enabled?:boolean
  shader?:import('./shader-graph.js').ShaderGraph3D
  texture?:TextureHandle3D
  lighting?:ReceiverLighting3D
  opacity?:number
}
export interface TextureHandle3D {
  readonly width:number
  readonly height:number
  readonly bytes:number
  dispose():void
}
/** @internal */
export const textureHandles=new WeakMap<TextureHandle3D,Texture>()

const masks={
  solid:'1.0',
  stripes:'step(0.5, fract(vMavUv.x * F + P))',
  checker:'mod(floor(vMavUv.x * F + P) + floor(vMavUv.y * F), 2.0)',
  pulse:'(0.5 + 0.5 * sin(P))'
}
/** @internal */
export function materialLayout(p:MaterialProgram3D){
  return (p.lighting?'lit:':'')+p.layers.map(l=>l.op+'-'+(l.pattern??'solid')).join(',')
}
export function validateMaterial3D(p:MaterialProgram3D){
  if(p.lighting)validateLighting(p.lighting)
  if(p.opacity!==undefined&&(!Number.isFinite(p.opacity)||p.opacity<0||p.opacity>1))throw RangeError('Invalid material opacity')
  if(!Array.isArray(p.layers)||p.layers.length>16)throw RangeError('Expected at most 16 material layers')
  if(p.texture&&!textureHandles.has(p.texture))throw Error('Invalid or disposed material texture')
  for(const l of p.layers){
    if(!['mix','multiply','add'].includes(l.op)||!Object.hasOwn(masks,l.pattern??'solid')||
      !Number.isInteger(l.color)||l.color<0||l.color>0xffffff||
      !Number.isFinite(l.amount)||l.amount<0||l.amount>1||
      !Number.isFinite(l.frequency??1)||!Number.isFinite(l.phase??0)||
      Math.abs(l.frequency??1)>1e5||Math.abs(l.phase??0)>1e8)
      throw RangeError('Invalid material operation or parameter')
  }
}
function parameters(layer:MaterialLayer3D){
  return {color:{value:new Color(layer.color)},amount:{value:layer.amount},
    frequency:{value:layer.frequency??1},phase:{value:layer.phase??0}}
}
const active=new WeakMap<MeshStandardMaterial,{key:string;lighting?:ReturnType<typeof bindLighting>;values:ReturnType<typeof parameters>[]}>()
/** @internal */
export function applyMaterial3D(m:MeshStandardMaterial,program?:MaterialProgram3D){
  const p=program?.enabled===false?undefined:program
  const map=p?.texture?textureHandles.get(p.texture)??null:null
  if(m.map!==map){m.map=map;m.needsUpdate=true}
  const old=active.get(m)
  const opacity=p?.opacity??1
  if(m.opacity!==opacity){
    m.opacity=opacity
    m.transparent=opacity<1
    m.depthWrite=!m.transparent
    m.needsUpdate=true
  }
  if(!p?.layers.length&&!p?.lighting){
    if(old){
      m.dispose()
      active.delete(m)
      delete (m as Partial<MeshStandardMaterial>).onBeforeCompile
      delete (m as Partial<MeshStandardMaterial>).customProgramCacheKey
      m.needsUpdate=true
    }
    return
  }
  const key=materialLayout(p)
  if(old?.key===key){
    if(p.lighting)old.lighting?.update(p.lighting)
    p.layers.forEach((l,i)=>{
      const v=old.values[i]
      v.color.value.setHex(l.color)
      v.amount.value=l.amount
      v.frequency.value=l.frequency??1
      v.phase.value=l.phase??0
    })
    return
  }
  // Three caches compiled uniforms per material. Drop old layouts before
  // installing fresh bindings so returning to a layout cannot reuse stale colors.
  if(old)m.dispose()
  const values=p.layers.map(parameters)
  const code=p.layers.map((l,i)=>{
    const mask=masks[l.pattern??'solid'].replaceAll('F','mavF'+i).replaceAll('P','mavP'+i)
    const color=l.op==='mix'?'':l.op==='add'?'diffuseColor.rgb + ':'diffuseColor.rgb * '
    return 'diffuseColor.rgb = mix(diffuseColor.rgb, '+color+'mavC'+i+', mavA'+i+' * '+mask+');'
  }).join('\n')
  const lighting=p.lighting?bindLighting(m,p.lighting):undefined
  active.set(m,{key,values,lighting})
  m.customProgramCacheKey=()=>'mav-material:'+key
  m.onBeforeCompile=shader=>{
    if(lighting){
      Object.assign(shader.uniforms,lighting.uniforms)
      shader.vertexShader='varying vec3 litWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nlitWorld=(modelMatrix*vec4(transformed,1.)).xyz;')
      shader.fragmentShader=receiverHeader+shader.fragmentShader.replace('#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n'+receiverBody)
    }
    const uniforms=values.map((v,i)=>{
      shader.uniforms['mavC'+i]=v.color
      shader.uniforms['mavA'+i]=v.amount
      shader.uniforms['mavF'+i]=v.frequency
      shader.uniforms['mavP'+i]=v.phase
      return 'uniform vec3 mavC'+i+'; uniform float mavA'+i+', mavF'+i+', mavP'+i+';'
    }).join('\n')
    const uv='varying vec2 vMavUv;\n'
    shader.vertexShader=uv+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMavUv=uv;')
    shader.fragmentShader=uv+uniforms+'\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+code)
  }
  m.needsUpdate=true
}
