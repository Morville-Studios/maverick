import type {Vec3} from './scene.js'
import {add,dot,length,mul,sub} from './rig-math.js'
import {bounded,point} from './particles.js'
import {acceleration,firstContact,type ParticleContact3D,type ParticleField3D} from './particle-fields.js'

export interface ParticleSeed3D {
  position:Vec3
  velocity:Vec3
  /** Linear RGB. */
  color:Vec3
  lifetime:number
}
export interface ParticleState3D extends ParticleSeed3D {
  readonly emitter:string
  readonly serial:number
  age:number
}
export interface ParticleEvent3D {
  kind:'birth'|'collision'|'death'
  tick:number
  particle:Readonly<ParticleState3D>
  surface?:string
}
export interface ParticleModule3D {
  id:string
  after?:readonly string[]
  /** Executed once per living particle before integration. Use tick for deterministic noise. */
  update(particle:ParticleState3D,tick:number,dt:number):void
}
export interface ParticleGroup3D {
  id:string
  seeds?:readonly ParticleSeed3D[]
  modules?:readonly ParticleModule3D[]
  fields?:readonly ParticleField3D[]
  contacts?:readonly ParticleContact3D[]
  children?:readonly {when:ParticleEvent3D['kind'],emitter:string,count:number,lifetime:number}[]
}

function ordered<T extends {id:string}>(items:readonly T[],edges:(item:T)=>readonly string[]){
  const byId=new Map(items.map(item=>[item.id,item]))
  if(byId.size!==items.length)throw RangeError('Duplicate particle dependency')
  const visiting=new Set<string>(),done=new Set<string>(),result:T[]=[]
  function visit(id:string){
    if(done.has(id))return
    if(visiting.has(id))throw RangeError('Cyclic particle dependency')
    const item=byId.get(id)
    if(!item||!id)throw RangeError('Unknown particle dependency '+id)
    visiting.add(id)
    for(const key of edges(item))visit(key)
    visiting.delete(id)
    done.add(id)
    result.push(item)
  }
  for(const id of byId.keys())visit(id)
  return result
}

/** Bounded point particles, with the same collider queries as the rigid-body runtime.
 * Children inherit the parent state at the event and begin integrating on the next tick.
 * Keep modules pure and field inputs unchanged across seeks for reproducibility. */
export class ParticleSystem3D {
  readonly #groups=new Map<string,ParticleGroup3D>()
  readonly #dt:number
  readonly #capacity:number
  readonly #onEvent?:(event:ParticleEvent3D)=>void
  #states:ParticleState3D[]=[]
  #tick=0
  #next=0
  #delivered=0
  #dropped=0
  constructor(groups:readonly ParticleGroup3D[],options:{
    hz?:number,capacity?:number,onEvent?:(event:ParticleEvent3D)=>void
  }={}){
    this.#dt=1/bounded(options.hz??60,1,1000,'particle frequency')
    this.#capacity=bounded(options.capacity??8192,1,65536,'particle capacity',true)
    this.#onEvent=options.onEvent
    ordered(groups,g=>g.children?.map(link=>link.emitter)??[])
    for(const g of groups){
      for(const c of g.contacts??[]){
        if(c.kind==='plane'&&Math.abs(length(point(c.normal))-1)>1e-6)throw RangeError('Expected unit plane normal')
        if(c.response!=='kill')bounded(c.response,0,1,'restitution')
      }
      const seeds=g.seeds?.map(s=>({position:point(s.position),velocity:point(s.velocity),color:point(s.color),
        lifetime:bounded(s.lifetime,1e-6,1e6,'particle lifetime')}))
      for(const link of g.children??[]){
        bounded(link.count,1,this.#capacity,'child count',true)
        bounded(link.lifetime,1e-6,1e6,'child lifetime')
      }
      this.#groups.set(g.id,{...g,seeds,children:structuredClone(g.children),
        modules:ordered(g.modules??[],m=>m.after??[])})
    }
    this.reset()
  }
  get states():readonly Readonly<ParticleState3D>[]{return this.#states}
  get tick(){return this.#tick}
  get dropped(){return this.#dropped}
  #spawn(emitter:string,s:ParticleSeed3D){
    if(this.#states.length===this.#capacity){this.#dropped++;return}
    this.#states.push({emitter,serial:this.#next++,position:[...s.position],velocity:[...s.velocity],
      color:[...s.color],lifetime:s.lifetime,age:0})
  }
  reset(){
    this.#delivered=0
    this.#rewind()
  }
  #rewind(){
    this.#tick=this.#next=this.#dropped=0
    this.#states=[]
    for(const [id,g] of this.#groups)for(const s of g.seeds??[])this.#spawn(id,s)
  }
  /** Rebuild simulation state without replaying external side effects. */
  seek(tick:number){
    bounded(tick,0,1e7,'particle tick',true)
    if(tick<this.#tick)this.#rewind()
    while(this.#tick<tick)this.#advance(false)
  }
  step(){this.#advance(true)}
  #advance(deliver:boolean){
    const events:ParticleEvent3D[]=[]
    const initial=this.#states
    this.#states=[]
    const tick=++this.#tick
    for(const p of initial){
      const g=this.#groups.get(p.emitter)!
      const emit=(kind:ParticleEvent3D['kind'],surface?:string)=>{
        if(deliver&&tick>this.#delivered&&this.#onEvent)
          events.push({kind,surface,tick,particle:structuredClone(p)})
        for(const child of g.children??[])if(child.when===kind)
          for(let i=0;i<child.count;i++)this.#spawn(child.emitter,{...p,lifetime:child.lifetime})
      }
      if(!p.age)emit('birth')
      for(const m of g.modules??[])m.update(p,tick,this.#dt)
      let left=Math.min(this.#dt,p.lifetime-p.age)
      if(g.fields?.length)p.velocity=add(p.velocity,mul(acceleration(g.fields,p.position),left))
      let killed=false
      // At the contact budget freeze the remaining travel, never cross a solid unchecked.
      for(let i=0;left>0&&i<16;i++){
        const hit=g.contacts?.length?firstContact(g.contacts,p.position,p.velocity,left):undefined
        const dt=hit?.time??left
        p.position=add(p.position,mul(p.velocity,dt))
        p.age+=dt
        left-=dt
        if(!hit)break
        emit('collision',hit.surface.id)
        if(hit.surface.response==='kill'){killed=true;break}
        p.velocity=sub(p.velocity,mul(hit.normal,(1+hit.surface.response)*dot(p.velocity,hit.normal)))
        p.position=add(p.position,mul(hit.normal,1e-9))
      }
      p.age+=Math.max(0,left)*(killed?0:1)
      if(killed||p.age>=p.lifetime-1e-12)emit('death')
      else if(this.#states.length<this.#capacity)this.#states.push(p)
      else this.#dropped++
    }
    this.#delivered=Math.max(this.#delivered,tick)
    for(const event of events)this.#onEvent?.(event)
  }
}
