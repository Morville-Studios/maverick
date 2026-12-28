import { openBrowserStore } from './BrowserStore'
import { contentDigest } from './ContentCatalog'

export interface GameRevision {
  readonly version:string
  readonly compatibility:string
  /** One isolated launch snapshot, indexed by relative startup URL. */
  readonly files:ReadonlyMap<string,Uint8Array>
}

export interface GameRevisionChange {
  /** Stable save compatibility marker declared in version.json. */
  compatibility:string
  /** Confirm progress is secure and compatible with the target. */
  checkpoint:(version:string)=>boolean|Promise<boolean>
  signal?:AbortSignal
}

type File = {url:string,sha256:string}
type Snapshot = GameRevision & {startup:File[],gameId:string}
type History = {sequence:number,current:Snapshot,previous?:Snapshot}

export function checkStartup(startup:unknown):asserts startup is File[] {
  if (!Array.isArray(startup) || !startup.length || startup.length > 128 ||
    startup.some(file=>!file || typeof file.url !== 'string' ||
      !/^[\w.-]+(?:\/[\w.-]+)*$/.test(file.url) ||
      file.url.split('/').some((part:string)=>part==='.' || part==='..') ||
      typeof file.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(file.sha256)) ||
    !startup.some(file=>file.url==='index.html'))
    throw Error('Invalid startup manifest')
}

async function verified(item:Snapshot,game:string,compatibility:string):Promise<GameRevision>{
  if(item.gameId!==game || !compatibility.trim() || item.compatibility!==compatibility || !item.version.trim())
    throw Error('Incompatible game revision')
  checkStartup(item.startup)
  if(item.startup.length!==item.files.size)throw Error('Incomplete game revision')
  for(const file of item.startup){
    const bytes=item.files.get(file.url)
    if(!bytes || await contentDigest(bytes)!==file.sha256)throw Error('Invalid revision file '+file.url)
  }
  return {version:item.version,compatibility,files:item.files}
}

async function history(game:string,commit?:History,signal?:AbortSignal):Promise<History|undefined>{
  const db=await openBrowserStore('maverick.revisions','games')
  try {
    signal?.throwIfAborted()
    return await new Promise<History|undefined>((resolve,reject)=>{
      const tx=db.transaction('games',commit?'readwrite':'readonly')
      const abort=()=>{try{tx.abort()}catch{ /* Commit has already finished. */ }}
      signal?.addEventListener('abort',abort,{once:true})
      const store=tx.objectStore('games')
      const read=store.get(game)
      let error:unknown
      read.onsuccess=()=>{
        if(!commit)return
        if((read.result?.sequence ?? 0)!==commit.sequence-1){
          error=Error('Game revision changed during update')
          tx.abort()
          return
        }
        try{store.put(commit,game)}
        catch(cause){error=cause;tx.abort()}
      }
      tx.onabort=()=>{
        signal?.removeEventListener('abort',abort)
        reject(error ?? signal?.reason ?? tx.error ?? Error('Revision activation aborted'))
      }
      tx.oncomplete=()=>{
        signal?.removeEventListener('abort',abort)
        resolve(commit ?? read.result)
      }
    })
  } finally {db.close()}
}

export async function currentRevision(game:string,compatibility:string){
  const state=await history(game)
  return state && verified(state.current,game,compatibility)
}

type Deployment = {
  gameId:unknown
  compatibility:unknown
  version:string
  startup:unknown
  read:(file:File)=>Promise<Uint8Array>
}

export async function changeRevision(game:string,options:GameRevisionChange,discover?:()=>Promise<Deployment>){
  const {compatibility,checkpoint,signal}=options
  const state=await history(game,undefined,signal)
  const active=state && await verified(state.current,game,compatibility)
  let next:Snapshot
  if(discover){
    signal?.throwIfAborted()
    const deploy=await discover()
    const {gameId,version,startup}=deploy
    if(gameId!==game || !version.trim() || !compatibility.trim() || deploy.compatibility!==compatibility)
      throw Error('Incompatible game revision')
    checkStartup(startup)
    if(new Set(startup.map(file=>file.url)).size!==startup.length)throw Error('Duplicate startup file')
    if(state?.current.version===version){
      if(startup.length!==state.current.startup.length ||
        startup.some(file=>!state.current.startup.some(old=>old.url===file.url && old.sha256===file.sha256)))
        throw Error('Different manifest for installed version')
      return active
    }
    const files=new Map<string,Uint8Array>()
    for(const file of startup){
      signal?.throwIfAborted()
      const same=state?.current.startup.find(old=>old.sha256===file.sha256)
      const cached=same && active?.files.get(same.url)
      files.set(file.url,cached ?? await deploy.read(file))
    }
    next={gameId:game,version,compatibility,startup,files}
  }else{
    if(!state?.previous)throw Error('No previous game revision')
    next=state.previous
  }
  const result=await verified(next,game,compatibility)
  signal?.throwIfAborted()
  if(!await checkpoint(next.version))return
  signal?.throwIfAborted()
  await history(game,{sequence:(state?.sequence ?? 0)+1,current:next,previous:state?.current},signal)
  return result
}
