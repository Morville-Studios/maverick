import {LinearFilter,Texture,type WebGLRenderer} from 'three'
import type {GPUImage,ShaderImageDraw,ShaderImageSource,ShaderImageUniform} from './gpu-image-types.js'

type Artwork=Exclude<ShaderImageSource,GPUImage>
type Shared={texture:Texture,refs:number,width:number,height:number}
const perView=new WeakMap<WebGLRenderer,WeakMap<Artwork,Shared>>()

function dimensions(source:Artwork){
  const width='naturalWidth' in source?source.naturalWidth:source.width
  const height='naturalHeight' in source?source.naturalHeight:source.height
  return {width,height}
}

/** One upload per immutable artwork and view. Evict when its last program
 * stops using it, independently of the lifetime of another program's target. */
export function shaderInputs(renderer:WebGLRenderer,output:GPUImage,sampler:string,lookup:(image:GPUImage,renderer:WebGLRenderer)=>Texture){
  const shared=perView.get(renderer)??new WeakMap<Artwork,Shared>()
  perView.set(renderer,shared)
  const active=new Map<Artwork,Shared>()
  const used=new Set<Artwork>(),acquired=new Set<Artwork>()
  function update(image:Artwork,entry:Shared){
    const {width,height}=dimensions(image)
    if(width!==entry.width||height!==entry.height){
      entry.texture.dispose()
      entry.width=width;entry.height=height
    }
    entry.texture.needsUpdate=true
  }
  function read(source:ShaderImageSource){
    if('kind' in source){
      if(source===output)throw Error('Shader image cannot sample its own target')
      return lookup(source,renderer)
    }
    const {width,height}=dimensions(source)
    const limit=renderer.capabilities.maxTextureSize
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>limit||height>limit)
      throw RangeError('Invalid shader texture dimensions')
    let entry=shared.get(source)
    if(!entry){
      const texture=new Texture(source)
      texture.flipY=false
      texture.minFilter=LinearFilter
      texture.generateMipmaps=false
      texture.needsUpdate=true
      entry={texture,refs:0,width,height}
      shared.set(source,entry)
    }else if(entry.width!==width||entry.height!==height)update(source,entry)
    if(!active.has(source)){
      active.set(source,entry)
      acquired.add(source)
      entry.refs++
    }
    used.add(source)
    return entry.texture
  }
  function input(value:ShaderImageUniform){
    if(typeof value==='boolean')return value
    if(typeof value==='number'){
      if(Number.isFinite(value))return value
    }else if(Array.isArray(value)||value instanceof Float32Array){
      const n=value.length
      if(n===2||n===3||n===4||n===9||n===16){
        for(let i=0;i<n;i++)if(!Number.isFinite(value[i]))throw RangeError('Invalid shader uniform')
        return value
      }
    }else if(value&&typeof value==='object'&&('kind' in value||'width' in value))return read(value)
    throw RangeError('Invalid shader uniform')
  }
  function release(rollback=false){
    for(const [image,entry] of active)if(rollback?acquired.has(image):!used.has(image)){
      active.delete(image)
      if(!--entry.refs){
        entry.texture.dispose()
        shared.delete(image)
      }
    }
    used.clear()
    acquired.clear()
  }
  let layout:string[]|undefined
  // Synchronous submissions consume rows before the next group. Shrinking a
  // group drops unused rows, including references to textures and user arrays.
  const rows:Record<string,unknown>[]=[]
  return {
    invalidate(image:Artwork){
      const entry=shared.get(image)
      if(entry)update(image,entry)
    },
    prepare(entries:readonly ShaderImageDraw[]){
      if(!entries.length)throw RangeError('Expected at least one shader draw')
      const names=layout??Object.keys(entries[0].uniforms)
      try{
        for(let i=0;i<entries.length;i++){
          const {source,uniforms}=entries[i]
          if(Object.hasOwn(uniforms,sampler))throw Error('Reserved shader sampler')
          let count=0
          for(const name in uniforms)if(Object.hasOwn(uniforms,name))count++
          if(count!==names.length)throw Error('Shader uniform names must match')
          const row=rows[i]??=Object.create(null)
          let textures=1
          for(let j=0;j<names.length;j++){
            const name=names[j]
            if(!Object.prototype.propertyIsEnumerable.call(uniforms,name))throw Error('Shader uniform names must match')
            const value=row[name]=input(uniforms[name])
            if(value instanceof Texture)textures++
          }
          if(textures>renderer.capabilities.maxTextures)throw RangeError('Too many shader textures')
          row[sampler]=read(source)
        }
        rows.length=entries.length
        layout=names
        release()
        return rows
      }catch(error){
        // A failed group must leave previous leases intact, even if an
        // earlier entry acquired a valid new image before the bad input.
        rows.length=0
        release(true)
        throw error
      }
    },
    dispose(){rows.length=0;release()}
  }
}
