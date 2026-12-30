import {
  AdditiveBlending, Color, InstancedMesh, MeshBasicMaterial,
  NormalBlending, Object3D, RingGeometry, SphereGeometry, Matrix4
} from 'three'
import type {Node3D,Vec3} from './scene.js'
import type {Viewport3D} from './index.js'
import {particleKernel} from './particle-gpu.js'
import {surfaces,worlds} from './passes.js'

export const particlePresets3D = ['fountain','ripple','rain','snow','wind','smoke','fire','magic','explosion','fireworks','sparks','petals'] as const
export type ParticlePreset3D = typeof particlePresets3D[number]
export interface ParticleOptions3D {
  preset:ParticlePreset3D
  /** Emission centre in metres. Weather falls from this height. */
  position?:Vec3
  count?:number
  seed?:number
  /** Seconds per particle. A non-looping emitter releases a simultaneous burst. */
  lifetime?:number
  loop?:boolean
  /** Width in metres. Radius is the horizontal spread. */
  size?:number
  radius?:number
  speed?:number
  wind?:Vec3
  gravity?:number
  color?:number
  endColor?:number
  /** Fountain jets or ripple origins. */
  jets?:number
  /** Fountain outlet elevation above water, or weather fall distance. */
  height?:number
}

type Defaults = [number,number,number,number,number,number,number,number,number]
const defaults:Record<ParticlePreset3D,Defaults>={
  // count, seconds, width, radius, speed, gravity, height, start and end sRGB
  fountain:[128,.9,.056,.78,1,9.81,1.18,0xeeffff,0x29c8ff],
  ripple:[16,.45,.17,.78,1,0,0,0xffffff,0x73efff],
  rain:[960,.85,.017,8,1,0,8,0xf5ffff,0x89caff],
  snow:[720,5,.054,8,1,0,8,0xe0faff,0xffffff],
  wind:[160,2,.026,6,5,0,5,0xffffff,0x76efff],
  smoke:[80,2.4,.42,.2,1.1,0,0,0x545464,0xb2b3c0],
  fire:[135,.85,.24,.32,1.55,0,0,0xfff6a3,0xff3a04],
  magic:[128,1.8,.09,.68,2,0,0,0x7f49ff,0x5bfff4],
  explosion:[180,1.2,.17,.12,4,6,0,0xfff6a8,0xff4219],
  fireworks:[240,1.95,.072,0,2.6,2.3,0,0xfff3ce,0xff4080],
  sparks:[90,.72,.044,.12,2.8,8,0,0xfff8aa,0xff5a10],
  petals:[100,5,.1,4,1,0,4,0xffdfed,0xff689a]
}
export function bounded(n:number,min:number,max:number,name:string,integer=false) {
  if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n)))throw RangeError('Invalid '+name)
  return n
}
export function point(v:Vec3):Vec3 {
  if(!Array.isArray(v)||v.length!==3)throw TypeError('Expected x, y, z')
  const [x,y,z]=v
  for(const n of [x,y,z])bounded(n,-1e6,1e6,'coordinate')
  return [x,y,z]
}
export function particleSettings3D(input:ParticleOptions3D):Required<ParticleOptions3D>{
  const p=input.preset
  if(!particlePresets3D.includes(p))throw RangeError('Unknown particle preset')
  const [count,lifetime,size,radius,speed,gravity,height,color,endColor]=defaults[p]
  const loop=input.loop??!['explosion','fireworks','sparks'].includes(p)
  if(typeof loop!=='boolean')throw TypeError('Invalid loop')
  return {preset:p,loop,position:point(input.position??[0,0,0]),wind:point(input.wind??[0,0,0]),
    count:bounded(input.count??count,1,8192,'particle count',true),
    lifetime:bounded(input.lifetime??lifetime,.01,600,'lifetime'),
    seed:bounded(input.seed??1,0,4294967295,'seed',true),
    size:bounded(input.size??size,.001,100,'size'),
    radius:bounded(input.radius??radius,0,1000,'radius'),
    speed:bounded(input.speed??speed,0,1000,'speed'),
    gravity:bounded(input.gravity??gravity,-100,100,'gravity'),
    height:bounded(input.height??height,0,1000,'height'),
    color:bounded(input.color??color,0,0xffffff,'color',true),
    endColor:bounded(input.endColor??endColor,0,0xffffff,'end color',true),
    jets:bounded(input.jets??8,1,128,'jets',true)}
}

export function randomStream(seed:number){
  let state=seed>>>0
  return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
}

// Internal base keeps Three types off the public constructors. View disposal
// releases all attached effects, while detached effects can be sampled offline.
export abstract class WorldEffect3D {
  #root=new Object3D()
  #view?:Viewport3D
  #disposed=false
  // Detached effects may be pooled across a context loss. Release GPU handles
  // while the old context is lost, retaining transforms, seeds and clock state.
  #canvas?:WeakRef<HTMLCanvasElement>
  #invalidate=WorldEffect3D.#listener(new WeakRef(this))
  static #listener(effect:WeakRef<WorldEffect3D>){return ()=>effect.deref()?.invalidate()}
  protected invalidate(){}
  protected add(child:unknown){
    if(!(child instanceof Object3D))throw TypeError('Expected scene object')
    this.#root.add(child)
  }
  protected live(){if(this.#disposed)throw Error('Effect disposed')}
  protected abstract release():void
  attach(view:Viewport3D){
    this.live()
    const world=worlds.get(view)
    if(!world)throw Error('Expected a live Maverick viewport')
    this.detach()
    const canvas=surfaces.get(view)?.domElement
    if(canvas&&canvas!==this.#canvas?.deref()){
      if(this.#canvas){
        this.#canvas.deref()?.removeEventListener('webglcontextlost',this.#invalidate)
        this.invalidate()
      }
      this.#canvas=new WeakRef(canvas)
      canvas.addEventListener('webglcontextlost',this.#invalidate)
    }
    world.scene.add(this.#root)
    world.leases.add(this)
    this.#view=view
    return this
  }
  detach(){
    if(this.#view)worlds.get(this.#view)?.leases.delete(this)
    this.#root.removeFromParent()
    this.#view=undefined
  }
  dispose(){
    if(this.#disposed)return
    this.#disposed=true
    this.detach()
    this.#canvas?.deref()?.removeEventListener('webglcontextlost',this.#invalidate)
    this.release()
    this.#root.clear()
  }
}

const tau=2*Math.PI
export class ParticleEmitter3D extends WorldEffect3D {
  #gpu?:ReturnType<typeof particleKernel>
  #reference?:ParticleEmitter3D
  get simulation(){return this.#gpu?'gpu':'cpu'}
  #sample(){
    const ref=this.#reference??=new ParticleEmitter3D(this.#config)
    if(ref.#start!==this.#start)ref.restart(this.#start)
    ref.update(this.#last,this.#origin)
    return ref
  }
  #batch:InstancedMesh
  #pose=new Object3D()
  #ages:Float64Array
  #start=0
  #last=-1
  #config:Required<ParticleOptions3D>
  #random:Float32Array
  #from:Color
  #to:Color
  #paint=new Color()
  /** Supply a stable unique capture ID to distinguish individual particles in object passes. */
  constructor(input:ParticleOptions3D, captureId?:string, simulation:'gpu'|'cpu'='cpu'){
    super()
    const o=this.#config=particleSettings3D(input)
    const glow=['magic','explosion','fireworks','sparks','fire'].includes(o.preset)
    const geometry=o.preset==='ripple'?new RingGeometry(.82,1,24):new SphereGeometry(.5,7,5)
    const material=new MeshBasicMaterial({transparent:true,depthWrite:false,
      opacity:o.preset==='smoke'?.23:glow?.86:.92,blending:glow?AdditiveBlending:NormalBlending})
    const mesh=this.#batch=new InstancedMesh(geometry,material,o.count)
    if(o.preset==='smoke')mesh.userData.softSmoke=true
    if(captureId!==undefined){
      if(!captureId.trim())throw RangeError('Invalid particle capture ID')
      mesh.userData.particleId=captureId
    }
    mesh.userData.particleCycle=new Float64Array(o.count)
    this.#ages=new Float64Array(o.count)
    mesh.frustumCulled=false
    mesh.raycast=()=>{}
    this.#from=new Color(o.color)
    this.#to=new Color(o.endColor)
    this.#random=Float32Array.from({length:o.count*4},randomStream(o.seed))
    if(simulation==='gpu' && captureId===undefined)this.#gpu=particleKernel(mesh,material,o,this.#random)
    // Non-beauty camera passes substitute materials, so provide the identical CPU transforms on demand.
    if(this.#gpu)mesh.userData.particleReference=()=>{
      const ref=this.#sample()
      mesh.userData.particleCycle=ref.#batch.userData.particleCycle
      return ref.#batch
    }
    this.add(mesh)
    this.update(0)
  }
  get preset(){return this.#config.preset}
  get settings(){return structuredClone(this.#config)}
  get activeCount(){return this.#batch.count}
  restart(seconds:number){
    this.live()
    this.#start=bounded(seconds,0,1e9,'start')
    this.#batch.userData.particleStart=seconds
    this.#last=-1
    this.update(seconds)
  }
  /** Sample an absolute time. Work is bounded by count, including after a seek. */
  update(seconds:number, origin:Vec3=this.#config.position){
    this.live()
    bounded(seconds,0,1e9,'time')
    if(this.#last===seconds&&this.#origin.every((v,i)=>v===origin[i]))return
    this.#origin=point(origin)
    this.#last=seconds
    const o=this.#config,p=o.preset,m=this.#batch,pose=this.#pose,random=this.#random
    const elapsed=seconds-this.#start
    if(elapsed<0||(!o.loop&&elapsed>=o.lifetime)){m.count=0;if(!this.#gpu)m.computeBoundingSphere();return}
    m.count=o.count
    if(this.#gpu)return this.#gpu(elapsed,origin)
    for(let i=0;i<o.count;i++){
      const a=random[4*i],b=random[4*i+1],c=random[4*i+2],d=random[4*i+3]
      const jet=i%o.jets,water=p==='fountain'||p==='ripple'
      const phase=water?(jet*.37+Math.floor(i/o.jets)/Math.ceil(o.count/o.jets)):a
      const life=elapsed/o.lifetime+(o.loop?phase:0)
      m.userData.particleCycle[i]=Math.floor(life)
      const t=o.loop?life%1:life
      const age=this.#ages[i]=t*o.lifetime
      const angle=tau*(water?jet/o.jets:b),cos=Math.cos(angle),sin=Math.sin(angle)
      let x=cos*c*o.radius,z=sin*c*o.radius,y=0,w=o.size,h=w,l=w
      pose.rotation.set(0,0,0)
      if(p==='fountain'){
        const lift=.5*o.gravity*o.lifetime**2
        const distance=o.radius*(.13+.87*t)
        x=cos*distance;z=sin*distance
        y=(1-t)*(o.height+lift*t)
        const slope=lift*(1-2*t)-o.height
        pose.rotation.set(0,-angle,Math.atan2(slope,.87*o.radius),'YXZ')
        w*=1+Math.abs(slope)*.65
        h=l=o.size*(1-.34*t)
      }else if(p==='ripple'){
        x=cos*o.radius;z=sin*o.radius
        pose.rotation.x=-Math.PI/2
        w=h=o.size*(.1+t)
      }else if(p==='rain'||p==='snow'||p==='petals'||p==='wind'){
        x=(2*b-1)*o.radius;z=(2*c-1)*o.radius
        y=-t*o.height
        w=h=l=o.size*(.55+.65*d)*Math.min(1,12*t,12*(1-t))
        if(p==='rain'){
          h*=14
          pose.rotation.z=Math.atan2(o.wind[0]*o.lifetime,o.height)
        }else if(p==='wind'){
          x+=age*o.speed-o.speed*o.lifetime/2;w*=18;y+=.18*Math.sin(age*3+angle)
        }else{
          x+=.25*o.speed*Math.sin(age*2+angle)
          z+=.17*o.speed*Math.cos(age*3+angle)
          if(p==='petals'){pose.rotation.set(age*3,angle+age,age*2);h*=.2;l*=.56}
        }
      }else if(p==='smoke'||p==='fire'){
        const smoke=p==='smoke'
        x=x*(smoke?1+t:1-t)+.09*Math.sin(age*6+angle)
        y=age*o.speed*(.7+d*.48)
        w=l=o.size*(smoke?.5+1.4*t:1-.7*t)*Math.min(1,4*(1-t))
        h=w*(smoke?1:2)
      }else if(p==='magic'){
        x=o.radius*Math.cos(angle+age*o.speed)
        z=o.radius*Math.sin(angle+age*o.speed)
        y=age*o.speed*.52
        w=h=l=o.size*Math.sin(Math.PI*t)*(.5+d)
      }else{
        const vy=p==='sparks'?c:2*c-1
        const travel=o.speed*age*(p==='fireworks'?1:.44+.75*d)
        const r=travel*Math.sqrt(1-vy*vy)
        x+=cos*r;z+=sin*r;y=travel*vy-.5*o.gravity*age*age
        w=h=l=o.size*(1-t*t)*(.65+.7*a)
      }
      pose.position.set(origin[0]+x+age*o.wind[0],origin[1]+y+age*o.wind[1],origin[2]+z+age*o.wind[2])
      pose.scale.set(w,h,l)
      pose.updateMatrix()
      m.setMatrixAt(i,pose.matrix)
      m.setColorAt(i,this.#paint.copy(this.#from).lerp(this.#to,t))
    }
    // Three sorts transparent batches by sphere centre even without culling.
    // Reuse its storage and keep the sort key specific to this sample.
    m.computeBoundingSphere()
    m.instanceMatrix.needsUpdate=true
    if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
  #origin:Vec3=[0,0,0]
  /** Alternative for a small shot needing individual object IDs and motion vectors.
   * Use a detached emitter. Do not also attach the batch to the same shot. */
  nodes(prefix:string,seconds:number,origin?:Vec3):Node3D[]{
    if(!prefix.trim()||this.preset==='ripple')throw RangeError('Expected named solid particles')
    this.update(seconds,origin)
    if(this.#gpu)return this.#sample().nodes(prefix,seconds,origin)
    const matrix=new Matrix4(),pose=this.#pose,color=this.#paint
    const nodes:Node3D[]=[]
    for(let i=0;i<this.activeCount;i++){
      this.#batch.getMatrixAt(i,matrix)
      if(matrix.determinant()===0)continue
      matrix.decompose(pose.position,pose.quaternion,pose.scale)
      this.#batch.getColorAt(i,color)
      nodes.push({id:prefix+'-'+i,shape:'sphere',castShadow:false,position:pose.position.toArray(),
        scale:pose.scale.toArray(),rotation:[pose.rotation.x,pose.rotation.y,pose.rotation.z],color:color.getHex()})
    }
    return nodes
  }
  /** Active slot, elapsed seconds since birth and generation at the last sample.
   * A different start or cycle identifies a different particle in the same slot. */
  sampleAt(index:number):{position:Vec3;age:number;cycle:number;start:number}{
    this.live()
    if(this.#gpu)return this.#sample().sampleAt(index)
    const position=this.positionAt(index)
    return {position,age:this.#ages[index],cycle:this.#batch.userData.particleCycle[index] as number,start:this.#start}
  }
  positionAt(index:number):Vec3{
    this.live()
    bounded(index,0,this.activeCount-1,'active particle',true)
    if(this.#gpu)return this.#sample().positionAt(index)
    const data=this.#batch.instanceMatrix.array,offset=index*16+12
    return [data[offset],data[offset+1],data[offset+2]]
  }
  protected release(){
    this.#reference?.dispose()
    this.#batch.count=0
    this.invalidate()
  }
  protected invalidate(){
    this.#reference?.invalidate()
    const mesh=this.#batch
    mesh.dispose()
    mesh.geometry.dispose()
    if(!Array.isArray(mesh.material))mesh.material.dispose()
  }
}
