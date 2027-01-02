import {textureHandles,type TextureHandle3D} from './material-program.js'

/** Material fragment inputs. Directions and mapped normals use view space. */
type SurfaceInput='facing'|'lightFacing'|`${'view'|'normal'|'light'}.${'x'|'y'|'z'}`|`light.${'r'|'g'|'b'}`
export type ShaderScalar3D=number|'u'|'v'|'x'|'y'|'z'|'r'|'g'|'b'|SurfaceInput|
  {parameter:string}|{texture:string;channel:'r'|'g'|'b'|'a'}|
  readonly ['sin'|'cos'|'abs'|'saturate',ShaderScalar3D]|
  readonly ['+'|'-'|'*'|'min'|'max',ShaderScalar3D,ShaderScalar3D]
export type ShaderVector3D=readonly [ShaderScalar3D,ShaderScalar3D,ShaderScalar3D]
export interface ShaderGraph3D {
  parameters?:Readonly<Record<string,number>>
  textures?:Readonly<Record<string,TextureHandle3D>>
  /** 'geometry' shares evaluated positions with motion and visual picking. Numeric and UV inputs only. */
  deformation?:'shader'|'geometry'
  /** Local offset before morph targets and skinning. */
  offset?:ShaderVector3D
  /** Linear RGB, after base layers or at the end of a camera panel. */
  rgb?:ShaderVector3D
}

const unary=new Set(['sin','cos','abs','saturate'])
const binary=new Set(['+','-','*','min','max'])
const names=['r','g','b']
/** @internal */
export function shaderPlan(graph:ShaderGraph3D,post=false){
  if(graph.deformation!==undefined&&!['shader','geometry'].includes(graph.deformation))throw RangeError('Invalid deformation mode')
  const slots=new Map<string,string>(), values:Record<string,{value:unknown}>={}
  const declarations:string[]=[]
  const parameter=(n:number)=>{
    if(typeof n!=='number'||!Number.isFinite(n)||Math.abs(n)>1e6)throw RangeError('Invalid shader number')
    const id='mavScalar'+declarations.length
    declarations.push('uniform float '+id+';')
    values[id]={value:n}
    return id
  }
  for(const [key,n] of Object.entries(graph.parameters??{}))slots.set('p'+key,parameter(n))
  const textures=Object.entries(graph.textures??{})
  if(textures.length>4)throw RangeError('Expected at most four shader textures')
  for(const [key,t] of textures){
    const image=textureHandles.get(t)
    if(!image)throw Error('Missing or disposed shader texture '+key)
    const id='mavInput'+declarations.length
    slots.set('t'+key,id)
    declarations.push('uniform sampler2D '+id+';')
    values[id]={value:image}
  }
  let count=0,surface=false
  function scalar(e:ShaderScalar3D,vertex:boolean,depth:number):string{
    if(++count>96||depth>12)throw RangeError('Shader expression budget exceeded')
    const uv=vertex?'uv':post?'uv0':'mavGraphUv'
    if(typeof e==='number')return parameter(e)
    if(typeof e==='string'){
      if(e==='u'||e==='v')return uv+(e==='u'?'.x':'.y')
      if(vertex&&['x','y','z'].includes(e))return 'position.'+e
      if(!vertex&&names.includes(e))return (post?'color.':'diffuseColor.')+e
      if(!vertex&&!post){
        if(e==='facing'||e==='lightFacing'){
          surface=true
          return 'max(0.,dot(normal,'+(e==='facing'?'mavView':'mavLight')+'))'
        }
        const match=/^(view|normal|light)\.([xyzrgb])$/.exec(e)
        if(match&&(match[1]==='light'||!names.includes(match[2]))){
          surface=true
          const input=match[1]==='normal'?'normal':match[1]==='view'?'mavView':
            names.includes(match[2])?'mavIntensity':'mavLight'
          return input+'.'+match[2]
        }
      }
    }else if(Array.isArray(e)){
      const [op,a,b]=e
      if(e.length===2&&unary.has(op)){
        const x=scalar(a,vertex,depth+1)
        return op==='saturate'?'clamp('+x+',0.,1.)':op+'('+x+')'
      }
      if(e.length===3&&binary.has(op)){
        const x=scalar(a,vertex,depth+1),y=scalar(b,vertex,depth+1)
        return op==='max'||op==='min'?op+'('+x+','+y+')':'('+x+op+y+')'
      }
    }else if(e&&typeof e==='object'){
      if('parameter' in e&&typeof e.parameter==='string'){
        const id=slots.get('p'+e.parameter)
        if(id)return id
      }
      if('texture' in e&&typeof e.texture==='string'&&['r','g','b','a'].includes(e.channel)){
        if(vertex&&graph.deformation==='geometry')throw RangeError('Geometry deformation cannot sample GPU-only textures')
        const id=slots.get('t'+e.texture)
        if(id)return 'textureLod('+id+','+uv+',0.).'+e.channel
      }
    }
    throw TypeError('Invalid '+(vertex?'vertex':'RGB')+' input or operation')
  }
  function vector(v:ShaderVector3D,vertex:boolean){
    if(!Array.isArray(v)||v.length!==3)throw TypeError('Expected three shader components')
    return 'vec3('+[0,1,2].map(i=>scalar(v[i],vertex,0)).join(',')+')'
  }
  if(post&&graph.offset!==undefined)throw TypeError('Panel post shaders do not accept vertex offsets')
  const offset=graph.offset===undefined?'':vector(graph.offset,true)
  const rgb=graph.rgb===undefined?'':vector(graph.rgb,false)
  if(!offset&&!rgb)throw TypeError('Expected offset or rgb shader output')
  if(declarations.length>48)throw RangeError('Shader uniform budget exceeded')
  const header=declarations.join('\n')+'\n'
  return {header,offset,rgb,values,surface,key:header+'|'+offset+'|'+rgb}
}

/** Invalid graphs are ignored at draw time. Call this first for an actionable diagnostic. */
export function diagnoseShader3D(graph:ShaderGraph3D,stage:'material'|'post'='material'):string[]{
  try{shaderPlan(graph,stage==='post');return []}
  catch(e){return [e instanceof Error?e.message:String(e)]}
}
/** @internal */
export function safeShader(graph?:ShaderGraph3D,post=false){
  if(graph)try{return shaderPlan(graph,post)}catch{return undefined}
}
