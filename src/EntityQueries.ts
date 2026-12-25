import type { ComponentRegistry, ComponentSpec } from './ComponentRegistry';

export interface EntityFilter { all?:readonly string[]; any?:readonly string[]; none?:readonly string[] }

/** Index live component attachments by type. IDs are sorted for deterministic replay. */
export class EntityQueries {
  private entities = new Map<string,Set<string>>();
  private index = new Map<string,Set<string>>();
  private systems = new Map<string,{order:number;filter:EntityFilter;run:(ids:readonly string[])=>void}>();

  set(id:string, types:readonly string[]) {
    if (!id || types.some(t=>!t)) throw Error('Expected entity and component IDs');
    this.remove(id);
    const keys = new Set(types);
    this.entities.set(id,keys);
    keys.forEach(type=>{
      const members = this.index.get(type) ?? new Set<string>();
      members.add(id);
      this.index.set(type,members);
    });
  }

  mount<T>(registry:ComponentRegistry<T>, owner:T, id:string, specs:readonly ComponentSpec[]) {
    if(!id || this.entities.has(id)) throw Error('Invalid or duplicate entity');
    const stop = registry.mount(owner,specs);
    this.set(id,specs.map(s=>s.type));
    let live = true;
    return ()=>{
      if(!live) return;
      live = false;
      this.remove(id);
      stop();
    };
  }

  remove(id:string) {
    this.entities.get(id)?.forEach(type=>{
      const members = this.index.get(type)!;
      members.delete(id);
      if(!members.size) this.index.delete(type);
    });
    return this.entities.delete(id);
  }

  query({all=[],any,none=[]}:EntityFilter={}) {
    let source:Iterable<string> = this.entities.keys(), count = this.entities.size;
    for (const type of all) {
      const members = this.index.get(type);
      if (!members) return [];
      if (members.size<count) { source=members; count=members.size; }
    }
    return Array.from(source).filter(id=>{
      const has = (type:string)=>this.entities.get(id)!.has(type);
      return all.every(has) && (!any || any.some(has)) && !none.some(has);
    }).sort();
  }

  register(id:string,order:number,filter:EntityFilter,run:(ids:readonly string[])=>void) {
    if (!id || this.systems.has(id) || !Number.isFinite(order)) throw Error('Invalid or duplicate system');
    const system={order,filter,run};
    this.systems.set(id,system);
    return ()=>this.systems.get(id)===system && this.systems.delete(id);
  }

  update() {
    const ordered = Array.from(this.systems).sort(([a,x],[b,y])=>x.order-y.order || (a<b?-1:a>b?1:0));
    for (const [,system] of ordered) system.run(this.query(system.filter));
  }

  snapshot() {
    return this.query().map(id=>({id,types:Array.from(this.entities.get(id)!).sort()}));
  }
}
