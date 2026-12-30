import {validateActorPose} from './actor-validation.js'
import {assetHash,castEntry,type CastLibrary3D,type Detail3D} from './cast-library.js'
import {CharacterQuality3D,type CharacterBudget3D} from './character-quality.js'
import {CharacterStream3D} from './character-stream.js'
import {detailIndex,projectedDetail3D,type DetailView3D} from './detail.js'
import {resolvePortrait3D,type PortraitMap3D} from './portrait.js'
import {validateRoom,type Room3D} from './room.js'
import type {Actor3D,AssetInfo,Frame3D,Vec3} from './scene.js'
import type {Collider3D} from './world-query.js'

interface Resident {lod?:Detail3D;asset:AssetInfo;release():void}

/** One presenter per Room and view family. Supply simulation frames, never feed the
 * resulting display frame back into gameplay. The caller owns the library and maps. */
export function createRoomCharacters3D(source:Room3D,library:CastLibrary3D,
  read:(sha256:string,signal:AbortSignal)=>Promise<ArrayBuffer>,
  textures:Readonly<Record<string,PortraitMap3D>>={}){
  const room=structuredClone(source)
  validateRoom(room)
  const quality=new CharacterQuality3D()
  const active=new Map<string,Resident>()
  const actors=room.actors.map(actor=>{
    const {character}=actor
    const asset=room.assets.find(a=>a.id===actor.asset)!
    const binding=asset.tiers
    const tiers=binding?.manifest.variants.find(v=>v.member===binding.member)!.tiers
    const files=new Map(tiers?.map(({lod})=>{
      const e=castEntry(binding!.build,binding!.member,lod)
      return [e.file,e.sha256]
    }))
    const portrait=character?.portrait&&resolvePortrait3D(character.portrait,textures)
    const {radius=.25,height=1.8}=character?.bounds??{}
    async function load(pose:Actor3D,signal:AbortSignal,lod?:Detail3D):Promise<Resident>{
      if(!binding||!lod){
        const bytes=await read(asset.sha256,signal)
        if(bytes.byteLength!==asset.bytes||await assetHash(bytes)!==asset.sha256)
          throw Error('Asset mismatch '+asset.id)
        const lease=await library.acquireGLB(bytes,signal)
        return {asset:lease.asset,release:lease.release}
      }
      const stream=new CharacterStream3D(library,binding.manifest,binding.build,
        (file,cancel)=>read(files.get(file)!,cancel),actor.id)
      try{
        await stream.switchTo(binding.member,lod,()=>pose,signal)
        return {asset:stream.asset!,lod,release:()=>stream.dispose()}
      }catch(error){stream.dispose();throw error}
    }
    return {actor,load,binding,tiers,portrait,radius,height}
  })
  let pending:AbortController|undefined,disposed=false
  return {
    /** Stage the entire cast before releasing any active model. Supply all visible
     * cameras, including both eyes. Hidden actors keep their last valid tier. */
    async present(frame:Frame3D,views:readonly DetailView3D[],seconds:number,
      budget:CharacterBudget3D,signal?:AbortSignal){
      if(disposed||pending)throw Error('Room character presenter disposed or busy')
      if((frame.actors?.length??0)!==actors.length)throw Error('Wrong Room cast')
      signal?.throwIfAborted()
      const request=pending=new AbortController()
      const cancel=()=>request.abort(signal?.reason)
      signal?.addEventListener('abort',cancel,{once:true})
      const staged=new Map<string,Resident>()
      try{
        const targets:Collider3D[]=[],poses:Actor3D[]=[]
        const candidates=actors.map(({actor,radius,height,portrait,tiers,binding},i)=>{
          const pose=frame.actors![i]
          const {id}=actor
          if(pose.id!==id||pose.asset!==actor.asset||!pose.position)
            throw Error('Wrong Room actor '+id)
          const [x,y,z]=pose.position
          const center:Vec3=[x,y+height/2,z]
          targets.push({id,position:center,rotation:[0,0,0,1],geometry:{
            kind:'box',halfExtents:[radius,height/2,radius]}})
          const screen=projectedDetail3D(center,Math.hypot(radius,radius,height/2),views)
          let lod=active.get(id)?.lod
          if(tiers&&binding){
            if(screen){
              const index=detailIndex(screen.distance,screen.size,tiers.slice(1).map(t=>t.from),
                tiers.findIndex(t=>t.lod===lod),binding.hysteresis??0,binding.pixels)
              lod=tiers[index].lod
            }else lod??=tiers.at(-1)!.lod
          }
          poses.push(portrait?{...pose,portrait}:{...pose})
          return {id,screen,lod,interactive:actor.character?.priority==='interactive',
            material:portrait?.quality,castShadow:pose.castShadow}
        })
        for(const [i,{id,lod}] of candidates.entries()){
          let resident=active.get(id)
          const {load,actor}=actors[i]
          if(!resident||resident.lod!==lod){
            resident=await load(poses[i],request.signal,lod)
            staged.set(id,resident)
            request.signal.throwIfAborted()
            for(const name of [actor.idle,actor.walk,actor.run,actor.jump])
              if(name&&!resident.asset.clips.some(c=>c.name===name))throw Error('Missing Room clip '+name)
          }
          poses[i].asset=resident.asset.id
          validateActorPose(poses[i],resident.asset)
        }
        const decisions=quality.plan(seconds,candidates,budget)
        for(const [i,pose] of poses.entries()){
          pose.castShadow=decisions[i].castShadow
          if(pose.portrait)pose.portrait={...pose.portrait,quality:decisions[i].material}
        }
        for(const [id,resident] of staged){
          active.get(id)?.release()
          active.set(id,resident)
        }
        staged.clear()
        return {frame:{...frame,actors:poses},targets,decisions,
          tiers:candidates.map(({id,lod})=>({id,lod}))}
      }finally{
        for(const resident of staged.values())resident.release()
        signal?.removeEventListener('abort',cancel)
        pending=undefined
      }
    },
    dispose(){
      disposed=true
      pending?.abort()
      for(const resident of active.values())resident.release()
      active.clear()
      quality.reset()
    }
  }
}
