import {BrowserJobPool} from './BrowserJobs';
import {EntityQueries,type EntityFilter} from './EntityQueries';
import type {GameplayTags,TagCondition} from './GameplayTags';

export type ComponentColumns=Record<string,Float32Array|Float64Array|Int32Array|Uint32Array|Uint8Array>;
export type ComponentValues<C extends ComponentColumns>=Partial<Record<keyof C,number>>;
export type ComponentEdit<C extends ComponentColumns>=
  {remove:string}|{id:string;values:ComponentValues<C>;tags?:readonly string[]};

export interface ComponentBlock<C extends ComponentColumns> {
  readonly system:string;
  readonly dt:number;
  /** Offset within the selection. Partitions keep their original order. */
  readonly first:number;
  readonly count:number;
  readonly columns:C;
  /** Explicit opt-in to avoid cloning IDs in numeric updates. */
  readonly ids?:readonly string[];
  readonly edits:ComponentEdit<C>[];
}
export interface ComponentSystem<C extends ComponentColumns> {
  id:string;
  order:number;
  filter?:EntityFilter;
  condition?:TagCondition;
  includeIds?:boolean;
  mount?:()=>()=>void;
  /** Mutate only this partition's columns. Queue structural changes in edits. */
  run:(block:ComponentBlock<C>)=>void;
}
interface Registered<C extends ComponentColumns>{
  system:ComponentSystem<C>;
  stop?:()=>void;
  rows?:number[];
}
interface Batch<C extends ComponentColumns>{
  entry:Registered<C>;
  rows?:number[];
  parts:ComponentBlock<C>[];
}

function copy<C extends ComponentColumns>(source:C,keys:string[],start:number,end:number){
  const columns:ComponentColumns=Object.create(null);
  for(const key of keys)columns[key]=source[key].slice(start,end);
  return columns as C;
}

/** Use as the transfer list for a worker's postMessage response. */
export function componentTransfers<C extends ComponentColumns>({columns}:ComponentBlock<C>):Transferable[]{
  return Object.keys(columns).map(key=>columns[key].buffer as ArrayBuffer);
}

/** One fixed-capacity homogeneous table. Call from the host's update step.
 * Numeric writes and deferred edits commit only after the complete step. */
export class ComponentTable<C extends ComponentColumns> {
  private readonly keys:string[];
  private readonly systems:Registered<C>[]=[];
  private readonly index=new EntityQueries();
  private readonly ids:string[]=[];
  private readonly rows=new Map<string,number>();
  private readonly tags=new Map<string,readonly string[]>();
  private readonly pool?:BrowserJobPool;
  private readonly partitions:number;
  private readonly graph?:GameplayTags;
  private running=false;
  private disposed=false;
  private columns:C;
  private readonly capacity:number;
  private readonly stride:number;
  private highWater=0;
  private transferred=0;
  constructor(layout:C,options:{partitions?:number;worker?:()=>Worker;tags?:GameplayTags}={}){
    this.keys=Object.keys(layout);
    this.capacity=layout[this.keys[0]]?.length;
    this.partitions=options.partitions??2;
    if(!this.capacity||this.keys.some(k=>!k||!ArrayBuffer.isView(layout[k])||layout[k].length!==this.capacity))
      throw RangeError('Expected equal nonempty typed columns');
    if(!Number.isSafeInteger(this.partitions)||this.partitions<1)throw RangeError('Invalid partition count');
    this.columns=copy(layout,this.keys,0,this.capacity);
    this.stride=this.keys.reduce((sum,key)=>sum+layout[key].BYTES_PER_ELEMENT,0);
    this.highWater=this.stride*this.capacity;
    this.graph=options.tags;
    if(options.worker)this.pool=new BrowserJobPool(options.worker,this.partitions);
  }
  get size(){return this.ids.length;}
  /** Typed column payload only. Worker responses must transfer buffers back. */
  get stats(){
    return {workers:this.pool?.size??0,bytes:this.disposed?0:this.stride*this.capacity,
      peakBytes:this.highWater,transferBytes:this.transferred};
  }
  private ready(){
    if(this.running||this.disposed)throw Error('Component table unavailable');
  }
  private validate(edit:ComponentEdit<C>){
    if('remove' in edit){
      if(typeof edit.remove!=='string'||!edit.remove)throw Error('Missing entity ID');
      return;
    }
    if(typeof edit.id!=='string'||!edit.id||(edit.tags!==undefined&&(!Array.isArray(edit.tags)||edit.tags.some(tag=>typeof tag!=='string'||!tag))))throw Error('Invalid entity or tag');
    for(const key of Object.keys(edit.values)){
      if(!this.keys.includes(key)||!Number.isFinite(edit.values[key]))throw Error('Invalid component '+key);
    }
    if(edit.tags)this.graph?.matches(edit.tags,{all:[]});
  }
  private apply(edit:ComponentEdit<C>){
    if('remove' in edit){
      const i=this.rows.get(edit.remove);
      if(i===undefined)return;
      const last=this.ids.pop()!;
      if(i<this.size){
        this.ids[i]=last;
        this.rows.set(last,i);
        for(const key of this.keys)this.columns[key][i]=this.columns[key][this.size];
      }
      this.rows.delete(edit.remove);
      this.tags.delete(edit.remove);
      this.index.remove(edit.remove);
    }else{
      const {id,values,tags}=edit;
      let i=this.rows.get(id);
      if(i===undefined){
        if(this.size===this.capacity)throw RangeError('Component table full');
        i=this.size;
        this.rows.set(id,i);
        this.ids.push(id);
        for(const key of this.keys)this.columns[key][i]=0;
        this.index.set(id,this.keys);
      }
      for(const key of Object.keys(values))this.columns[key][i]=values[key]!;
      if(tags)this.tags.set(id,tags.slice());
    }
    for(const entry of this.systems)entry.rows=undefined;
  }
  set(id:string,values:ComponentValues<C>,tags?:readonly string[]){
    this.ready();
    const edit={id,values,tags};
    this.validate(edit);
    this.apply(edit);
  }
  remove(id:string){
    this.ready();
    this.apply({remove:id});
  }
  get(id:string):ComponentValues<C>|undefined{
    const i=this.rows.get(id);
    if(i===undefined)return;
    return Object.fromEntries(this.keys.map(k=>[k,this.columns[k][i]])) as ComponentValues<C>;
  }
  register(system:ComponentSystem<C>){
    this.ready();
    if(!system.id||!Number.isFinite(system.order)||this.systems.some(s=>s.system.id===system.id))
      throw Error('Invalid or duplicate system');
    if(system.condition!==undefined&&!this.graph)throw Error('Expected gameplay tags');
    const entry:Registered<C>={system:{...system},stop:system.mount?.()};
    this.systems.push(entry);
    this.systems.sort(({system:a},{system:b})=>a.order-b.order||(a.id<b.id?-1:1));
    return ()=>{
      const i=this.systems.indexOf(entry);
      if(i<0)return;
      this.ready();
      this.systems.splice(i,1);
      entry.stop?.();
    };
  }
  private batch(entry:Registered<C>,source:C,dt:number):Batch<C>{
    const {system:s}=entry;
    if((s.filter||s.condition!==undefined)&&!entry.rows){
      const selected=this.index.query(s.filter);
      entry.rows=selected.filter(id=>s.condition===undefined||
        this.graph!.matches(this.tags.get(id)??[],s.condition)).map(id=>this.rows.get(id)!);
    }
    const rows=entry.rows,n=rows?.length??this.size;
    const parts:ComponentBlock<C>[]=[];
    const count=Math.min(n,this.partitions);
    this.highWater=Math.max(this.highWater,this.stride*(this.capacity+this.size+n));
    for(let p=0;p<count;p++){
      const first=Math.floor(p*n/count);
      const end=Math.floor((p+1)*n/count);
      const columns=copy(source,this.keys,first,end);
      if(rows)for(const k of this.keys)for(let j=first;j<end;j++)columns[k][j-first]=source[k][rows[j]];
      const ids=s.includeIds?(rows?rows.slice(first,end).map(i=>this.ids[i]):this.ids.slice(first,end)):undefined;
      parts.push({system:s.id,first,count:end-first,dt,columns,ids,edits:[]});
    }
    return {entry,rows,parts};
  }
  private merge(batch:Batch<C>,target:C,edits:ComponentEdit<C>[],results:ComponentBlock<C>[]){
    results.forEach((part,i)=>{
      const {first,count,system}=batch.parts[i];
      if(part.first!==first||part.count!==count||part.system!==system||!Array.isArray(part.edits))
        throw Error('Wrong component partition');
      for(const k of this.keys){
        const column=part.columns[k];
        if(column?.constructor!==target[k].constructor||column.length!==count)
          throw Error('Invalid worker column '+k);
        if(batch.rows)for(let j=0;j<count;j++)target[k][batch.rows[first+j]]=column[j];
        else target[k].set(column,first);
      }
      for(const edit of part.edits)edits.push(edit);
    });
  }
  private begin(dt:number){
    this.ready();
    if(!Number.isFinite(dt)||dt<0)throw RangeError('Invalid step');
    const source=copy(this.columns,this.keys,0,this.size);
    this.highWater=Math.max(this.highWater,this.stride*(this.capacity+this.size));
    this.running=true;
    this.transferred=0;
    return source;
  }
  private commit(source:C,edits:ComponentEdit<C>[]){
    if(this.disposed)throw new DOMException('Disposed','AbortError');
    if(edits.length){
      const ids=new Set(this.ids);
      for(const edit of edits){
        this.validate(edit);
        if('remove' in edit)ids.delete(edit.remove);
        else ids.add(edit.id);
        if(ids.size>this.capacity)throw RangeError('Component table full');
      }
    }
    for(const key of this.keys)this.columns[key].set(source[key]);
    for(const edit of edits)this.apply(edit);
  }
  update(dt:number){
    const source=this.begin(dt),edits:ComponentEdit<C>[]=[];
    try{
      for(const entry of this.systems){
        const batch=this.batch(entry,source,dt);
        for(const part of batch.parts)entry.system.run(part);
        this.merge(batch,source,edits,batch.parts);
      }
      this.commit(source,edits);
    }finally{this.running=false;}
  }
  async updateAsync(dt:number,signal?:AbortSignal){
    signal?.throwIfAborted();
    if(!this.pool)return this.update(dt);
    const source=this.begin(dt),edits:ComponentEdit<C>[]=[];
    try{
      for(const entry of this.systems){
        const batch=this.batch(entry,source,dt);
        const jobs=batch.parts.map(input=>({id:String(input.first),input}));
        const results=await this.pool.run<ComponentBlock<C>,ComponentBlock<C>>(jobs,
          ({input})=>{entry.system.run(input);return input;},signal,componentTransfers);
        signal?.throwIfAborted();
        if(this.pool.size)this.transferred+=batch.parts.reduce((sum,p)=>sum+p.count*this.stride*2,0);
        this.merge(batch,source,edits,Array.from(results.values()));
      }
      this.commit(source,edits);
    }finally{this.running=false;}
  }
  dispose(){
    if(this.disposed)return;
    this.disposed=true;
    this.pool?.dispose();
    for(const id of this.ids)this.index.remove(id);
    this.ids.length=0;
    this.rows.clear();
    this.tags.clear();
    this.columns=copy(this.columns,this.keys,0,0);
    const errors:unknown[]=[];
    for(const entry of this.systems.splice(0).reverse()){
      try{entry.stop?.();}catch(e){errors.push(e);}
    }
    if(errors.length)throw errors[0];
  }
}
