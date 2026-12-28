import {DataTexture,LinearFilter,SRGBColorSpace} from 'three'
import {textureHandles,type TextureHandle3D} from './material-program.js'
import {bounded} from './particles.js'

export interface TextureTile3D {level:number,x:number,y:number}
type Page={texture:DataTexture,key:string,level:number,handles:Map<string,TextureHandle3D>,owners:number}
const keyOf=({level,x,y}:TextureTile3D)=>level+'/'+x+'/'+y

/** RGBA8 sRGB pages. Level zero is the pinned coarse root.
 * Resolve handles after streaming and before constructing each frame. A handle
 * is borrowed until page eviction, unload, or its own explicit disposal. */
export class TexturePages3D {
  #pages=new Map<string,Page>()
  #pending=new Map<string,AbortController>()
  #bytes:number
  #limit:number
  #size:number
  #levels:number
  #disposed=false
  constructor(options:{tileSize:number,size:number,availableBytes:number,root:Uint8Array}){
    this.#size=bounded(options.tileSize,1,8192,'tile size',true)
    this.#levels=bounded(Math.log2(options.size/options.tileSize),0,24,'levels',true)
    this.#bytes=this.#size**2*4
    this.#limit=Math.floor(bounded(options.availableBytes,this.#bytes,Number.MAX_SAFE_INTEGER,'page budget',true)/this.#bytes)
    this.#insert({level:0,x:0,y:0},options.root)
  }
  get residentBytes(){return this.#bytes*this.#pages.size}
  get pending(){return this.#pending.size}
  #validate(tile:TextureTile3D){
    if(this.#disposed)throw Error('Texture unloaded')
    bounded(tile.level,0,this.#levels,'tile level',true)
    for(const n of [tile.x,tile.y])bounded(n,0,2**tile.level-1,'tile index',true)
    return keyOf(tile)
  }
  #insert(tile:TextureTile3D,rgba:Uint8Array){
    if(rgba.byteLength!==this.#bytes)throw RangeError('Invalid page length')
    if(this.#pages.size>=this.#limit){
      const oldest=Array.from(this.#pages.values()).find(p=>p.level&&!p.owners)
      if(!oldest)return false
      this.#release(oldest)
    }
    const key=keyOf(tile)
    const texture=new DataTexture(rgba.slice(),this.#size,this.#size)
    texture.colorSpace=SRGBColorSpace
    texture.minFilter=texture.magFilter=LinearFilter
    texture.needsUpdate=true
    this.#pages.set(key,{texture,key,level:tile.level,handles:new Map(),owners:0})
    return true
  }
  async request(tile:TextureTile3D,load:(tile:TextureTile3D,signal:AbortSignal)=>Promise<Uint8Array>,signal?:AbortSignal){
    const key=this.#validate(tile)
    signal?.throwIfAborted()
    if(this.#pages.has(key))return true
    const page={...tile},job=new AbortController(),abort=()=>job.abort()
    this.#pending.get(key)?.abort()
    this.#pending.set(key,job)
    signal?.addEventListener('abort',abort,{once:true})
    try{
      const bytes=await load({...page},job.signal)
      job.signal.throwIfAborted()
      return this.#insert(page,bytes)
    }finally{
      signal?.removeEventListener('abort',abort)
      if(this.#pending.get(key)===job)this.#pending.delete(key)
    }
  }
  resolve(tile:TextureTile3D){
    const {texture,level}=this.#lookup(tile)
    return {texture,level}
  }
  /** Hold the actual resolved level, including a fallback, across ordinary eviction.
   * Release the lease instead of disposing the shared texture handle. */
  retain(tile:TextureTile3D){
    const {texture,level,page}=this.#lookup(tile)
    page.owners++
    let held=true
    return {texture,level,release(){
      if(!held)return
      held=false
      page.owners--
    }}
  }
  /** Discard optional pages, oldest first. The coarse root always stays loaded. */
  trim(targetBytes:number){
    if(!Number.isSafeInteger(targetBytes)||targetBytes<0)throw RangeError('Invalid page target')
    for(const job of this.#pending.values())job.abort()
    for(const page of this.#pages.values()){
      if(this.residentBytes<=targetBytes)break
      if(page.level&&!page.owners)this.#release(page)
    }
    return {bytes:this.residentBytes,unmetBytes:Math.max(0,this.residentBytes-targetBytes)}
  }
  #lookup(tile:TextureTile3D){
    const key=this.#validate(tile)
    for(let level=tile.level;level>=0;level--){
      const scale=2**(tile.level-level)
      const page=this.#pages.get(keyOf({level,x:Math.floor(tile.x/scale),y:Math.floor(tile.y/scale)}))
      if(!page)continue
      this.#pages.delete(page.key)
      this.#pages.set(page.key,page)
      let handle=page.handles.get(key)
      if(!handle){
        // Three shares the pixel source. Only the per-tile UV transform differs.
        const crop=page.texture.clone()
        crop.repeat.set(1/scale,1/scale)
        crop.offset.set((tile.x%scale)/scale,(tile.y%scale)/scale)
        const created:TextureHandle3D={width:this.#size,height:this.#size,bytes:this.#bytes,dispose(){
          if(!textureHandles.delete(created))return
          page.handles.delete(key)
          crop.dispose()
        }}
        textureHandles.set(created,crop)
        page.handles.set(key,created)
        handle=created
      }
      return {texture:handle,level,page}
    }
    throw Error('Missing root page')
  }
  #release(page:Page){
    for(const handle of page.handles.values())handle.dispose()
    page.texture.dispose()
    this.#pages.delete(page.key)
  }
  dispose(){
    this.#disposed=true
    for(const job of this.#pending.values())job.abort()
    this.#pending.clear()
    for(const page of this.#pages.values())this.#release(page)
  }
}
