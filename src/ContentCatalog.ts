import {dependencyOrder} from './DependencyOrder';

export async function contentDigest(data:Uint8Array){
  const digest=await crypto.subtle.digest('SHA-256',new Uint8Array(data));
  return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
}
export interface CatalogAsset {
  id:string;
  url:string;
  sha256:string;
  labels?:readonly string[];
  dependencies?:readonly string[];
}
export interface ContentPack {
  /** Stable pack ID. Reinstalling the same ID replaces the previous pack atomically. */
  id:string;
  compatibility:string;
  assets:readonly CatalogAsset[];
}
type FetchBytes=(asset:CatalogAsset,signal?:AbortSignal)=>Promise<Uint8Array>;
const fetchBytes:FetchBytes=async(entry,signal)=>{
  const response=await fetch(entry.url,{signal});
  if(!response.ok)throw Error('Download failed for '+entry.id);
  return new Uint8Array(await response.arrayBuffer());
};
interface SharedBytes {data:Uint8Array;leases:number}
export interface ContentLease {
  /** Root and dependencies. Data returned as a copy for safe transfer to workers. */
  readonly ids:readonly string[];
  bytes(id:string):Uint8Array;
  release():void;
}

/** Atomic catalog and optional pack updates. Releases never invalidate a live reader. */
export class ContentCatalog {
  private pools=new Map<string,SharedBytes>();
  private packs=new Map<string,ContentPack>();
  private assets=new Map<string,CatalogAsset>();
  private revision=0;
  private base?:string;
  constructor(readonly compatibility:string,private readonly load:FetchBytes=fetchBytes){}
  get residentBytes(){
    let count=0;
    this.pools.forEach(slot=>{count+=slot.data.byteLength;});
    return count;
  }
  private sweep(){
    const used=new Set<string>();
    this.assets.forEach(a=>used.add(a.sha256));
    this.pools.forEach((slot,key)=>{if(!slot.leases&&!used.has(key))this.pools.delete(key);});
  }
  resolve(label:string){
    return Array.from(this.assets.values()).filter(a=>a.labels?.includes(label)).map(a=>a.id);
  }
  acquire(...ids:string[]):ContentLease{
    const todo=[...ids],leased=new Map<string,SharedBytes>();
    while(todo.length){
      const id=todo.pop()!;
      if(leased.has(id))continue;
      const a=this.assets.get(id);
      if(!a)throw Error('Unknown asset '+id);
      leased.set(id,this.pools.get(a.sha256)!);
      todo.push(...a.dependencies??[]);
    }
    leased.forEach(slot=>slot.leases++);
    return {ids:Array.from(leased.keys()),bytes:(id)=>{
      const slot=leased.get(id);
      if(!slot)throw Error('Unleased content '+id);
      return slot.data.slice();
    },release:()=>{
      leased.forEach(slot=>slot.leases--);
      leased.clear();this.sweep();
    }};
  }
  async installBase(pack:ContentPack,signal?:AbortSignal){
    if(this.base&&pack.id!==this.base)throw Error('Base ID changed');
    await this.update(pack.id,pack,signal,true);
  }
  async install(pack:ContentPack,signal?:AbortSignal){
    if(!this.base||pack.id===this.base)throw Error('Expected optional pack');
    await this.update(pack.id,pack,signal);
  }
  async unload(id:string){
    if(!this.packs.has(id)||this.base===id)throw Error('Expected installed optional pack');
    await this.update(id);
  }
  private async update(id:string,pack?:ContentPack,signal?:AbortSignal,base=false){
    if(!id||pack&&pack.compatibility!==this.compatibility)throw Error('Incompatible pack '+id);
    const revision=this.revision,packs=new Map(this.packs);
    if(pack)packs.set(id,structuredClone(pack));
    else packs.delete(id);
    const assets=new Map<string,CatalogAsset>();
    packs.forEach(p=>p.assets.forEach(entry=>{
      if(!/^[a-f0-9]{64}$/.test(entry.sha256)||!entry.url)throw Error('Invalid catalog asset '+entry.id);
      const previous=assets.get(entry.id);
      if(previous&&JSON.stringify(previous)!==JSON.stringify(entry))throw Error('Conflicting asset '+entry.id);
      assets.set(entry.id,entry);
    }));
    const {order}=dependencyOrder(Array.from(assets.values()),a=>a.id,a=>a.dependencies??[]);
    const pending=new Map<string,SharedBytes>();
    for(const a of order){
      if(pending.has(a.sha256))continue;
      const existing=this.pools.get(a.sha256);
      // Hold references through the transaction, even if the last lease of
      // a retired revision is released while a later download is pending.
      if(existing){pending.set(a.sha256,existing);continue;}
      signal?.throwIfAborted();
      const bytes=new Uint8Array(await this.load(structuredClone(a),signal));
      if(await contentDigest(bytes)!==a.sha256)throw Error('Content mismatch '+a.id);
      pending.set(a.sha256,{data:bytes,leases:0});
    }
    signal?.throwIfAborted();
    if(this.revision!==revision)throw Error('Catalog changed during download');
    pending.forEach((value,key)=>this.pools.set(key,value));
    this.assets=assets;this.packs=packs;this.revision++;
    if(base)this.base=id;
    this.sweep();
  }
}
