import { validateLayers } from './clip-ownership.js'
import type {Viewport3D} from './index.js'
import type {Actor3D, AssetInfo, Vec3} from './scene.js'

export type Detail3D = 'cinematic'|'gameplay'|'crowd'|'rts'
export interface CastEntry3D {
  id:string
  file:string
  lod:Detail3D
  bytes:number
  sha256:string
  rigProfile:string
  rigVersion:number|string
  clips:readonly {name:string,duration:number}[]
}
export interface CastBuild3D {
  format:'avatarium.glb-build'
  formatVersion:1
  projectId:string
  revision:string
  entries:readonly CastEntry3D[]
}

/** Select an Avatarium batch build by immutable project, member and tier. */
export function castEntry(build:CastBuild3D, member:string, lod:Detail3D):CastEntry3D {
  if(build.format!=='avatarium.glb-build'||build.formatVersion!==1||!build.projectId||!build.revision||
    !Array.isArray(build.entries))throw Error('Invalid Avatarium build')
  const matches=build.entries.filter(e=>e.id===member&&e.lod===lod)
  const e:CastEntry3D=matches[0]
  if(!member || !['cinematic','gameplay','crowd','rts'].includes(lod)||matches.length!==1||
    !/^[\w-]+(?:\.[\w-]+)?\.glb$/.test(e.file)||!Number.isSafeInteger(e.bytes)||e.bytes<=0||
    !/^[a-f0-9]{64}$/.test(e.sha256)||!e.rigProfile||!e.rigVersion||!Array.isArray(e.clips)||
    e.clips.some(c=>!c.name||!Number.isFinite(c.duration)||c.duration<=0))throw Error('Invalid cast member '+member+'/'+lod)
  return structuredClone(e)
}

export async function assetHash(bytes:ArrayBuffer) {
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
}

export interface AssetLease3D { readonly active:boolean; asset:AssetInfo; release():void }
export interface CharacterLease3D extends AssetLease3D { readonly entry:CastEntry3D }
interface Slot {
  id:string
  controller:AbortController
  pending:Promise<AssetInfo>
  references:number
  bytes:number
  loaded:boolean
}

let nextLibrary=0

/** Viewport-local content cache. A pending load survives until its last borrower cancels. */
export class CastLibrary3D {
  private readonly slots=new Map<string,Slot>()
  private closed=false
  private readonly prefix=++nextLibrary
  private serial=0
  constructor(private readonly view:Viewport3D,private readonly idleBytes=0) {
    if(!Number.isSafeInteger(idleBytes)||idleBytes<0)throw RangeError('Invalid idle byte budget')
  }
  /** Encoded payload reservations, separate from GPU allocations reported by FrameProfiler3D. */
  get residency(){
    let pendingBytes=0, activeBytes=0, idleBytes=0, references=0
    for(const slot of this.slots.values()){
      references+=slot.references
      if(!slot.loaded)pendingBytes+=slot.bytes
      else if(slot.references)activeBytes+=slot.bytes
      else idleBytes+=slot.bytes
    }
    return {entries:this.slots.size,references,pendingBytes,activeBytes,idleBytes}
  }
  private remove(key:string,slot:Slot) {
    if(this.slots.get(key)!==slot)return
    this.slots.delete(key)
    slot.controller.abort()
    if(slot.loaded&&this.view.status!=='disposed')this.view.unloadGLB(slot.id)
  }
  private trim(){
    let bytes=0
    for(const item of this.slots.values())if(!item.references)bytes+=item.bytes
    for(const [key,item] of this.slots){
      if(bytes<=this.idleBytes)break
      if(!item.references){bytes-=item.bytes;this.remove(key,item)}
    }
  }
  async acquire(entry:CastEntry3D,read:(file:string,signal:AbortSignal)=>Promise<ArrayBuffer>,signal?:AbortSignal):Promise<CharacterLease3D> {
    signal?.throwIfAborted()
    if(this.closed)throw Error('Cast library disposed')
    entry=structuredClone(entry)
    const {file,bytes,sha256}=entry
    if(!/^[\w-]+(?:\.[\w-]+)?\.glb$/.test(file)||!/^[a-f0-9]{64}$/.test(sha256)||!Number.isSafeInteger(bytes)||bytes<1)
      throw Error('Invalid GLB reference')
    const lease=await this.borrow(sha256,bytes,signal=>read(file,signal),signal,file,true)
    try{
      signal?.throwIfAborted()
      if(!lease.active)throw Error('Cast library disposed')
      for(const clip of entry.clips)if(!lease.asset.clips.some(c=>c.name===clip.name&&Math.abs(c.duration-clip.duration)<.0001))
        throw Error('Missing or mismatched clip '+clip.name)
      return Object.assign(lease,{entry:Object.freeze(entry)})
    }catch(error){lease.release();throw error}
  }

  /** Share one parsed standalone GLB between scenes without inventing a rig or cast manifest. */
  async acquireGLB(input:ArrayBuffer,signal?:AbortSignal):Promise<AssetLease3D>{
    signal?.throwIfAborted()
    if(this.closed)throw Error('Cast library disposed')
    const data=input.slice(0)
    const sha256=await assetHash(data)
    return this.borrow(sha256,data.byteLength,async()=>data,signal,'standalone',false)
  }

  private async borrow(sha256:string,bytes:number,read:(signal:AbortSignal)=>Promise<ArrayBuffer>,
    signal:AbortSignal|undefined,file:string,verify:boolean):Promise<AssetLease3D> {
    signal?.throwIfAborted()
    if(this.closed)throw Error('Cast library disposed')
    let slot=this.slots.get(sha256)
    if(!slot){
      const controller=new AbortController(),id='cast-'+this.prefix+'-'+(++this.serial)+'-'+sha256
      const pending=Promise.resolve().then(async()=>{
        controller.signal.throwIfAborted()
        const data=await read(controller.signal)
        if(data==null)throw Error('Missing GLB '+file)
        if(data.byteLength!==bytes||(verify&&await assetHash(data)!==sha256))throw Error('GLB hash mismatch for '+file)
        controller.signal.throwIfAborted()
        const asset=await this.view.loadGLB(id,data,controller.signal)
        if(controller.signal.aborted){
          if(this.view.status!=='disposed')this.view.unloadGLB(id)
          controller.signal.throwIfAborted()
        }
        item.loaded=true
        return asset
      })
      const item:Slot={id,controller,pending,references:0,bytes,loaded:false}
      slot=item
    }
    if(slot.bytes!==bytes)throw Error('Inconsistent asset size')
    this.slots.delete(sha256)
    this.slots.set(sha256,slot)
    const current=slot
    current.references++
    let released=false
    const release=()=>{
      if(released)return
      released=true
      if(!--current.references&&!current.loaded)this.remove(sha256,current)
      this.trim()
    }
    let abort:()=>void=()=>{}
    try {
      const cancelled=new Promise<never>((_,reject)=>{
        abort=()=>reject(signal?.reason??new DOMException('Cancelled','AbortError'))
        signal?.addEventListener('abort',abort,{once:true})
        current.controller.signal.addEventListener('abort',abort,{once:true})
      })
      const asset=await Promise.race([current.pending,cancelled])
      signal?.throwIfAborted()
      current.controller.signal.throwIfAborted()
      return {asset,release,get active(){return !released&&!current.controller.signal.aborted}}
    }catch(error){release();throw error}
    finally{
      signal?.removeEventListener('abort',abort)
      current.controller.signal.removeEventListener('abort',abort)
    }
  }
  dispose(){
    this.closed=true
    for(const [key,slot] of this.slots)this.remove(key,slot)
  }
}

/** Swap pre-fitted Avatarium variants without touching the host's playback clock. */
export function swapVariant(actor:Actor3D,source:CharacterLease3D,target:CharacterLease3D):Actor3D {
  if(!source.active||!target.active||source.asset.id!==actor.asset)throw Error('Unbound cast variant')
  const {entry:from}=source,{entry:to,asset:next}=target
  if(!from.rigProfile||from.rigProfile!==to.rigProfile||from.rigVersion!==to.rigVersion)
    throw Error('Incompatible rig')
  validateLayers(actor,next)
  for(const motion of [...actor.clipLayers??[],...(actor.motions??[]),actor.motion,actor.blend]){
    if(!motion)continue
    const clip=from.clips.find(c=>c.name===motion.clip)
    if(!clip||!next.clips.some(c=>c.name===clip.name&&Math.abs(c.duration-clip.duration)<.0001))
      throw Error('Incompatible motion '+motion.clip)
  }
  for(const name of actor.localPose?.joints??[])if(!next.joints.includes(name))throw Error('Missing joint '+name)
  for(const name of Object.keys(actor.morphOffsets??{}))if(!next.morphs?.includes(name))throw Error('Missing morph '+name)
  for(const name of Object.keys(actor.jointOffsets??{}))if(!next.joints.includes(name))throw Error('Missing joint '+name)
  for(const name of Object.keys(actor.morphs??{}))if(!next.morphs?.includes(name))throw Error('Missing morph '+name)
  for(const name of Object.keys(actor.colors??{}))if(!next.materials.includes(name))throw Error('Missing material '+name)
  return {...actor,asset:next.id}
}

export interface PerformanceKey3D {
  frame:number
  position?:Vec3
  joints?:Readonly<Record<string,Vec3>>
  morphs?:Readonly<Record<string,number>>
}
export interface PerformanceTrack3D {
  actor:Actor3D
  keys:readonly PerformanceKey3D[]
  clips:readonly {frame:number;clip:string;loop?:boolean;fadeFrames?:number}[]
}

/** Compile once. Seeking and sampling have no side effects or hidden clock. */
export function performanceTrack(track:PerformanceTrack3D,info:AssetInfo,rate:number){
  const {actor,keys,clips}=structuredClone(track)
  if(!Number.isFinite(rate)||rate<=0||actor.asset!==info.id||!keys.length||keys[0].frame!==0)
    throw RangeError('Invalid performance')
  for(const list of [keys,clips])list.forEach(({frame},i)=>{
    if(!Number.isSafeInteger(frame)||frame<0||i&&list[i-1].frame>=frame)throw RangeError('Unordered performance frames')
  })
  for(const key of keys){
    for(const [name,value] of Object.entries(key.morphs??{}))
      if(!info.morphs?.includes(name)||!Number.isFinite(value)||Math.abs(value)>1)throw Error('Invalid morph '+name)
    for(const [name,value] of Object.entries(key.joints??{}))
      if(!info.joints.includes(name)||value.length!==3||!value.every(Number.isFinite))throw Error('Invalid joint '+name)
    if(key.position&&(key.position.length!==3||!key.position.every(Number.isFinite)))throw RangeError('Invalid position')
  }
  clips.forEach(({clip,fadeFrames=0},i)=>{
    if(!info.clips.some(c=>c.name===clip)||!Number.isSafeInteger(fadeFrames)||fadeFrames<0||
      (fadeFrames&&(!i||clips[i-1].clip===clip)))throw Error('Invalid motion '+clip)
  })
  return (frame:number):Actor3D=>{
    if(!Number.isFinite(frame)||frame<0)throw RangeError('Invalid sample')
    let k=0
    while(keys[k+1]?.frame<=frame)k++
    const a=keys[k],b=keys[k+1]??a,u=a===b?0:(frame-a.frame)/(b.frame-a.frame)
    const mix=(x:number,y:number)=>x+(y-x)*u
    const vector=(x:Vec3,y:Vec3):Vec3=>[mix(x[0],y[0]),mix(x[1],y[1]),mix(x[2],y[2])]
    const zero:Vec3=[0,0,0]
    const result:Actor3D={...structuredClone(actor),position:vector(a.position??actor.position??zero,b.position??actor.position??zero),
      morphs:Object.fromEntries([...new Set([...Object.keys(actor.morphs??{}),...Object.keys(a.morphs??{}),...Object.keys(b.morphs??{})])]
        .map(n=>[n,mix(a.morphs?.[n]??actor.morphs?.[n]??0,b.morphs?.[n]??actor.morphs?.[n]??0)])),
      jointOffsets:Object.fromEntries([...new Set([...Object.keys(actor.jointOffsets??{}),...Object.keys(a.joints??{}),...Object.keys(b.joints??{})])]
        .map(n=>[n,vector(a.joints?.[n]??actor.jointOffsets?.[n]??zero,b.joints?.[n]??actor.jointOffsets?.[n]??zero)]))}
    let i=clips.length-1
    while(i>=0&&clips[i].frame>frame)i--
    if(i>=0){
      const motion=(j:number)=>({clip:clips[j].clip,seconds:(frame-clips[j].frame)/rate,loop:clips[j].loop})
      const age=frame-clips[i].frame,fade=clips[i].fadeFrames??0
      result.motions=undefined
      result.motion=motion(age<fade?i-1:i)
      result.blend=age<fade?{...motion(i),weight:age/fade}:undefined
    }
    return result
  }
}
