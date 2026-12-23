import {Vector3,Triangle} from 'three'
import type {Face} from './garment-bounds.js'

/** Work on welded vertices. Only extend the smoothing patch if a crease persists. */
export class FoldPatch {
  readonly moved:Uint8Array
  private readonly neighbors:number[][]
  private readonly active=new Set<number>()
  private readonly direction=new Vector3()
  private readonly mean=new Vector3()
  private readonly pairs:Face[]=[]

  constructor(indices:Uint32Array,private readonly groups:number[][],private readonly pins:Set<number>){
    this.moved=new Uint8Array(groups.length)
    this.neighbors=groups.map(()=>[])
    for(let i=0;i<indices.length;i+=3){
      for(let j=0;j<3;j++){
        const a=groups[indices[i+j]][0],b=groups[indices[i+(j+1)%3]][0]
        if(a===b)continue
        if(!this.neighbors[a].includes(b))this.neighbors[a].push(b)
        if(!this.neighbors[b].includes(a))this.neighbors[b].push(a)
      }
    }
  }

  mark(a:Face,b:Face){
    this.pairs.push(a,b)
    for(const f of [a,b])this.active.add(this.groups[f.a][0]).add(this.groups[f.b][0]).add(this.groups[f.c][0])
  }

  relax(points:Vector3[],out:Float32Array,pass:number,limit:number,gap:number,local:boolean){
    let changed=false
    const move=(i:number,d:Vector3,scale:number)=>{
      if(this.pins.has(i)||!scale)return
      for(const id of this.groups[i]){
        this.moved[id]=1
        const p=points[id].addScaledVector(d,scale)
        p.toArray(out,id*3)
        p.fromArray(out,id*3)
      }
      changed=true
    }
    // Separate disconnected facets without shrinking small, isolated triangles.
    for(let i=0;i<this.pairs.length;i+=2){
      const f=this.pairs[i],g=this.pairs[i+1]
      for(const side of [0,1]){
        const a=side?f:g,b=side?g:f
        if(this.neighbors[this.groups[a.a][0]].length>2)continue
        const n=Triangle.getNormal(points[b.a],points[b.b],points[b.c],this.direction)
        const origin=n.dot(points[b.a])
        const x=n.dot(points[a.a])-origin,y=n.dot(points[a.b])-origin,z=n.dot(points[a.c])-origin
        const push=x+y+z>=0?Math.max(0,gap-Math.min(x,y,z)):Math.min(0,-gap-Math.max(x,y,z))
        for(const k of [a.a,a.b,a.c])move(k,n,Math.max(-limit,Math.min(limit,push)))
      }
    }
    this.pairs.length=0
    const queue=Array.from(this.active),core=queue.length
    // Local relaxation spends more sweeps on the crease before widening
    // the patch, reducing repeated searches over the entire garment.
    const rings=Math.min(10,local?Math.floor(pass/2):pass)
    const sweeps=local?8:pass>2?4:2
    const centerWeight=local?1:.68,neighborWeight=local?.68:.32
    let start=0
    for(let ring=0;ring<=rings;ring++){
      const end=queue.length
      for(;start<end;start++)for(const j of this.neighbors[queue[start]]){
        if(!this.active.has(j)){this.active.add(j);queue.push(j)}
      }
    }
    for(let sweep=0;sweep<sweeps;sweep++)for(let k=0;k<queue.length;k++){
      const i=queue[k],adj=this.neighbors[i]
      if(adj.length<=2||this.pins.has(i))continue
      const d=this.mean.set(0,0,0)
      for(const j of adj)d.add(points[j])
      d.multiplyScalar(1/adj.length).sub(points[i])
      move(i,d,Math.min(k<core?centerWeight:neighborWeight,limit/d.length()))
    }
    this.active.clear()
    return changed
  }
}
