import {type BufferGeometry,type Material,InstancedMesh,Object3D} from 'three'
import {WorldEffect3D,randomStream} from './particles.js'
import type {Vec3} from './scene.js'
import {clamp} from './rig-math.js'

export type TerrainWeights3D=readonly [number,number,number,number]
export class TerrainBlend3D {
  constructor(readonly width:number,readonly height:number,private readonly maps:readonly ArrayLike<number>[]){
    if(![width,height].every(Number.isSafeInteger)||width<1||height<1||maps.length!==4||
      maps.some(m=>m.length!==width*height))throw RangeError('Invalid terrain maps')
  }
  sample(u:number,v:number){
    const x=clamp(u,0,1)*(this.width-1),y=clamp(v,0,1)*(this.height-1)
    const a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b
    const weights=this.maps.map(map=>{
      const row=(j:number)=>map[j*this.width+a]*(1-dx)+map[j*this.width+Math.min(a+1,this.width-1)]*dx
      return row(b)*(1-dy)+row(Math.min(b+1,this.height-1))*dy
    })
    const sum=weights.reduce((total,n)=>total+n,0)
    if(!Number.isFinite(sum)||weights.some(w=>w<0))throw RangeError('Invalid terrain weight')
    return (sum?weights.map(n=>n/sum):[1,0,0,0]) as unknown as TerrainWeights3D
  }
  blend(u:number,v:number,channels:TerrainWeights3D){
    return this.sample(u,v).reduce((sum,w,i)=>sum+w*channels[i],0)
  }
}

export interface RegionInstance3D { id:string;position:Vec3;phase:number;scale:number }

/** Half-open cell bounds, stable candidate IDs and a fixed random draw count
 * keep neighbours unchanged when exclusions or local density change. */
export function scatterRegion3D(options:{
  seed:number;col:number;row:number;size:number;count:number
  density?:(x:number,z:number)=>number;elevation?:(x:number,z:number)=>number
  exclude?:readonly {x:number;z:number;radius:number}[]
}){
  const {seed,col,row,size,count,density,elevation,exclude=[]}=options
  if(![seed,col,row,count].every(Number.isSafeInteger)||count<0||!Number.isFinite(size)||size<=0)throw Error('Invalid region')
  const random=randomStream(seed^Math.imul(col,73856093)^Math.imul(row,19349663))
  const list:RegionInstance3D[]=[]
  for(let i=0;i<count;i++){
    const x=(col+random())*size,z=(row+random())*size,phase=random()*Math.PI*2,scale=.8+.4*random(),chance=random()
    if(chance>=(density?.(x,z)??1)||exclude.some(r=>(x-r.x)**2+(z-r.z)**2<=r.radius**2))continue
    list.push({id:[col,row,i].join('/'),position:[x,elevation?.(x,z)??0,z],phase,scale})
  }
  return list
}

/** One draw per nonempty distance tier. Input geometry and material remain caller-owned. */
export class TerrainCover3D extends WorldEffect3D {
  private batches:InstancedMesh[]
  private pose=new Object3D()
  constructor(private readonly items:readonly RegionInstance3D[],private readonly tiers:readonly {
    distance:number;geometry:{readonly isBufferGeometry:boolean};material:{readonly isMaterial:boolean}
  }[]){
    super()
    if(!tiers.length||tiers.some((t,i)=>!(t.distance>(tiers[i-1]?.distance??0))))throw RangeError('Invalid cover distances')
    this.batches=tiers.map(t=>{
      if(!t.geometry.isBufferGeometry||!t.material.isMaterial)throw Error('Expected Three.js cover geometry and material')
      const mesh=new InstancedMesh(t.geometry as BufferGeometry,t.material as Material,items.length)
      mesh.frustumCulled=false
      mesh.count=0
      this.add(mesh)
      return mesh
    })
  }
  update(eye:Vec3,seconds:number,wind=.07){
    this.live()
    for(const batch of this.batches)batch.count=0
    const pose=this.pose
    for(const item of this.items){
      const [x,y,z]=item.position
      const d=(x-eye[0])**2+(y-eye[1])**2+(z-eye[2])**2
      const tier=this.tiers.findIndex(t=>d<=t.distance*t.distance)
      if(tier<0)continue
      const batch=this.batches[tier]
      pose.position.set(x,y,z)
      pose.scale.setScalar(item.scale)
      pose.rotation.set(wind*Math.sin(seconds+item.phase),item.phase,0)
      pose.updateMatrix()
      batch.setMatrixAt(batch.count++,pose.matrix)
    }
    return this.batches.map(batch=>{batch.instanceMatrix.needsUpdate=true;return batch.count})
  }
  protected release(){for(const batch of this.batches)batch.dispose()}
}
