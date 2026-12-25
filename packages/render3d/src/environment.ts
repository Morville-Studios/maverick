import {BoxGeometry, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, RingGeometry} from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {bounded, point, randomStream, WorldEffect3D} from './particles.js'
import type {Vec3} from './scene.js'

export interface WaterOptions3D {
  position?:Vec3
  /** Rectangular width and depth, or radius for a round pool. */
  width?:number
  depth?:number
  radius?:number
  color?:number
  amplitude?:number
  wavelength?:number
  speed?:number
  /** Off by default. Each reflecting surface adds a camera draw. */
  /** Share a world-space wave origin across adjoining surfaces. */
  waveOrigin?:readonly [number,number]
  reflection?:false|128|256|512|1024
}
const waterShader={
  name:'Maverick water',
  uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},
  vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 projected;
    varying vec3 slope;
    void main(){
      projected=textureMatrix*vec4(position,1.);
      slope=normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec3 color;
    varying vec4 projected;
    varying vec3 slope;
    void main(){
      vec2 uv=projected.xy/projected.w+slope.xy*.07;
      vec3 reflection=texture2D(tDiffuse,clamp(uv,0.,1.)).rgb;
      float glint=pow(max(dot(normalize(slope),normalize(vec3(.12,.22,1.))),0.),140.);
      gl_FragColor=vec4(mix(color,reflection,.53)+glint*.38,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}
const reflecting=new WeakSet<object>()
export class WaterSurface3D extends WorldEffect3D {
  #mesh:Mesh
  #mirror?:Reflector
  #last=-1
  #center:Vec3
  #amplitude:number
  #frequency:number
  #offset:readonly [number,number]
  #speed:number
  constructor(input:WaterOptions3D={}){
    super()
    this.#center=point(input.position??[0,0,0])
    this.#offset=input.waveOrigin?[this.#center[0]-input.waveOrigin[0],this.#center[2]-input.waveOrigin[1]]:[0,0]
    if(!this.#offset.every(Number.isFinite))throw RangeError("Invalid wave origin")
    this.#amplitude=bounded(input.amplitude??.07,0,100,'wave amplitude')
    this.#frequency=2*Math.PI/bounded(input.wavelength??1.8,.01,1000,'wavelength')
    this.#speed=bounded(input.speed??1,-100,100,'wave speed')
    const color=bounded(input.color??0x27bfcc,0,0xffffff,'water color',true)
    const res=input.reflection??false
    if(res!==false&&![128,256,512,1024].includes(res))throw RangeError('Invalid reflection resolution')
    const geometry=input.radius!==undefined?
      new RingGeometry(0,bounded(input.radius,.01,10000,'radius'),64,20):
      new PlaneGeometry(bounded(input.width??10,.01,10000,'width'),bounded(input.depth??10,.01,10000,'depth'),64,64)
    const mesh=this.#mesh=new Mesh(geometry,new MeshStandardMaterial({color,roughness:.19,metalness:.25}))
    mesh.rotation.x=-Math.PI/2
    mesh.position.fromArray(this.#center)
    mesh.frustumCulled=false
    this.add(mesh)
    if(res){
      const mirror=this.#mirror=new Reflector(geometry,{color,textureWidth:res,textureHeight:res,
        multisample:0,clipBias:.002,shader:waterShader})
      mirror.rotation.copy(mesh.rotation)
      mirror.position.copy(mesh.position)
      mirror.frustumCulled=false
      const reflect=mirror.onBeforeRender,material=mirror.material
      mirror.onBeforeRender=(renderer,scene,camera,geo,mat,group)=>{
        if(reflecting.has(renderer)||mat!==material)return
        reflecting.add(renderer)
        const target=renderer.getRenderTarget(),xr=renderer.xr.enabled,shadows=renderer.shadowMap.autoUpdate
        try{reflect.call(mirror,renderer,scene,camera,geo,mat,group)}
        finally{
          renderer.xr.enabled=xr
          renderer.shadowMap.autoUpdate=shadows
          if(renderer.getRenderTarget()!==target)renderer.setRenderTarget(target)
          mirror.visible=true
          reflecting.delete(renderer)
        }
      }
      this.add(mirror)
      mesh.visible=false
    }
    this.update(0)
  }
  setReflections(enabled:boolean){
    this.live()
    if(this.#mirror)this.#mirror.visible=enabled
    this.#mesh.visible=!this.#mirror||!enabled
  }
  #wave(x:number,z:number,time:number){
    x+=this.#offset[0];z+=this.#offset[1]
    const k=this.#frequency,t=time*this.#speed
    return this.#amplitude*(.67*Math.sin(k*(x+.36*z-t))+.33*Math.cos(k*(1.4*z-.3*x+t*.7)))
  }
  heightAt(x:number,z:number,time:number){
    this.live()
    return this.#center[1]+this.#wave(bounded(x,-1e6,1e6,'x')-this.#center[0],
      bounded(z,-1e6,1e6,'z')-this.#center[2],bounded(time,0,1e9,'time'))
  }
  update(seconds:number){
    this.live()
    bounded(seconds,0,1e9,'time')
    if(seconds===this.#last)return
    this.#last=seconds
    const geo=this.#mesh.geometry,positions=geo.getAttribute('position')
    for(let i=0;i<positions.count;i++)positions.setZ(i,this.#wave(positions.getX(i),-positions.getY(i),seconds))
    positions.needsUpdate=true
    geo.computeVertexNormals()
  }
  protected release(){
    this.#mirror?.dispose()
    this.#mesh.geometry.dispose()
    if(!Array.isArray(this.#mesh.material))this.#mesh.material.dispose()
  }
}

export interface BreakableOptions3D {
  /** Base centre, also the resting plane of fallen debris. */
  position:Vec3
  size:Vec3
  pieces:Vec3
  color?:number
  seed?:number
  strength?:number
}
export class Breakable3D extends WorldEffect3D {
  #batch:InstancedMesh
  #start=Infinity
  #last=-1
  #pose=new Object3D()
  #parts:{origin:Vec3,velocity:Vec3,landing:number}[]=[]
  constructor(options:BreakableOptions3D){
    super()
    const {position,size,pieces}=options
    const [x,y,z]=point(position),[nx,ny,nz]=point(pieces)
    for(const n of pieces)bounded(n,1,64,'piece axis',true)
    bounded(nx*ny*nz,1,1024,'piece count',true)
    for(const n of point(size))bounded(n,.01,100,'size')
    const random=randomStream(bounded(options.seed??1,0,4294967295,'seed',true))
    const power=bounded(options.strength??3,0,100,'strength')
    const w=size[0]/nx,h=size[1]/ny,d=size[2]/nz
    const color=bounded(options.color??0xc07245,0,0xffffff,'debris color',true)
    const batch=this.#batch=new InstancedMesh(new BoxGeometry(w*.97,h*.97,d*.97),
      new MeshStandardMaterial({color}),nx*ny*nz)
    batch.frustumCulled=false
    batch.castShadow=true
    batch.receiveShadow=true
    this.add(batch)
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){
      const origin:Vec3=[x+(i+.5-nx/2)*w,y+(j+.5)*h,z+(k+.5-nz/2)*d]
      const velocity:Vec3=[(random()-.5)*power,random()*power,(random()-.5)*power]
      const landing=(velocity[1]+Math.sqrt(velocity[1]**2+19.62*j*h))/9.81
      this.#parts.push({origin,velocity,landing})
    }
    this.update(0)
  }
  breakAt(seconds:number){
    this.live()
    this.#start=bounded(seconds,0,1e9,'break time')
    this.#last=-1
    this.update(seconds)
  }
  reset(){
    this.live()
    this.#start=Infinity
    this.#last=-1
    this.update(0)
  }
  get broken(){return this.#last>=this.#start}
  update(seconds:number){
    this.live()
    bounded(seconds,0,1e9,'time')
    if(seconds===this.#last)return
    const settled=this.#last<this.#start&&this.#last>=0&&seconds<this.#start
    this.#last=seconds
    if(settled)return
    const pose=this.#pose
    this.#parts.forEach(({origin,velocity,landing},i)=>{
      const age=Math.min(landing,Math.max(0,seconds-this.#start))
      pose.position.set(origin[0]+velocity[0]*age,origin[1]+velocity[1]*age-4.905*age*age,origin[2]+velocity[2]*age)
      pose.rotation.set(Math.sin(age*6)*Math.min(1,landing-age),age*velocity[0]*3,0)
      pose.updateMatrix()
      this.#batch.setMatrixAt(i,pose.matrix)
    })
    this.#batch.instanceMatrix.needsUpdate=true
  }
  protected release(){
    this.#batch.dispose()
    this.#batch.geometry.dispose()
    if(!Array.isArray(this.#batch.material))this.#batch.material.dispose()
  }
}
