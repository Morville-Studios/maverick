import {DataTexture,DataUtils,HalfFloatType,LinearFilter,RGBAFormat} from 'three'
import type {ClusterGeometry3D} from './mesh-clusters.js'
import {validateLighting,type ReceiverLighting3D} from './receiver-light.js'
import {cross,dot,length,mul,sub,zero} from './rig-math.js'
import type {Vec3} from './scene.js'
import {sampleGrid3D} from './vector-grid.js'

type Blocker=NonNullable<ReceiverLighting3D['blockers']>[number]

// Same segment interval and partial transmission as receiverHeader in receiver-light.
function blocks(p:Vec3,delta:Vec3,box:Blocker){
  let first=1e-6,last=1
  for(let axis=0;axis<3;axis++){
    const d=Math.abs(delta[axis])<1e-10?1e-10:delta[axis]
    const a=(box.min[axis]-p[axis])/d,b=(box.max[axis]-p[axis])/d
    first=Math.max(first,Math.min(a,b))
    last=Math.min(last,Math.max(a,b))
    if(first>=last)return false
  }
  return true
}

function diffuse({lights=[],blockers=[],probes}:ReceiverLighting3D){
  const base=probes?sampleGrid3D(probes.grid,probes.anchor,probes.region):zero
  return (p:Vec3,n:Vec3,data:Uint16Array,offset:number)=>{
    const rgb=[...base]
    for(const light of lights){
      const delta=sub(light.position,p),d=length(delta)
      if(d>=light.radius||d<1e-6)continue
      let gain=(1-d/light.radius)**2*Math.max(0,dot(n,delta)/d)
      if(!gain)continue
      for(const box of blockers)if(blocks(p,delta,box))gain*=box.transmission??0
      for(let i=0;i<3;i++)rgb[i]+=light.color[i]*gain
    }
    // Three applies the Lambert 1/pi factor to lightMap irradiance. The
    // receiver shader adds diffuse radiance directly, before material albedo.
    for(let i=0;i<3;i++){
      const value=rgb[i]*Math.PI
      if(!(value>=0&&value<=65504))throw RangeError('Lightmap outside half-float range')
      data[offset+i]=DataUtils.toHalfFloat(value)
    }
    data[offset+3]=0x3c00
  }
}

function unit(v:Vec3){
  const size=length(v)
  if(!(size>0))throw RangeError('Degenerate lightmap geometry')
  return mul(v,1/size)
}

function raster(mesh:ClusterGeometry3D,lighting:ReceiverLighting3D,width:number,height:number){
  const {indices,positions,uvs,normals}=mesh,count=positions.length/3
  if(!(positions instanceof Float32Array)||!count||!Number.isInteger(count)||count>1_000_000||
    !(indices instanceof Uint16Array||indices instanceof Uint32Array)||!indices.length||indices.length%3||
    indices.length>3_000_000||!(uvs instanceof Float32Array)||uvs.length!==2*count||
    !uvs.every(u=>u>=0&&u<=1)||!positions.every(Number.isFinite)||
    normals&&(!(normals instanceof Float32Array)||normals.length!==positions.length||!normals.every(Number.isFinite)))
    throw RangeError('Invalid lightmap mesh')
  const data=new Uint16Array(width*height*4),shade=diffuse(lighting)
  const point=(v:Float32Array,i:number):Vec3=>[v[3*i],v[3*i+1],v[3*i+2]]
  let work=0,covered=0
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    if(Math.max(a,b,c)>=count)throw RangeError('Invalid lightmap index')
    const ax=uvs[2*a]*width,ay=uvs[2*a+1]*height
    const bx=uvs[2*b]*width,by=uvs[2*b+1]*height
    const cx=uvs[2*c]*width,cy=uvs[2*c+1]*height
    const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
    if(!area)throw RangeError('Degenerate lightmap UV')
    const left=Math.floor(Math.min(ax,bx,cx)),right=Math.ceil(Math.max(ax,bx,cx))
    const bottom=Math.floor(Math.min(ay,by,cy)),top=Math.ceil(Math.max(ay,by,cy))
    work+=(right-left)*(top-bottom)
    if(work>16_777_216)throw RangeError('Lightmap raster budget exceeded')
    const face=unit(cross(sub(point(positions,b),point(positions,a)),sub(point(positions,c),point(positions,a))))
    for(let y=bottom;y<top;y++)for(let x=left;x<right;x++){
      const u=x+.5-ax,v=y+.5-ay
      const wb=(u*(cy-ay)-v*(cx-ax))/area,wc=((bx-ax)*v-(by-ay)*u)/area,wa=1-wb-wc
      const edge=Math.min(wa,wb,wc)
      if(edge< -1e-10)continue
      const offset=4*(x+y*width)
      if(data[offset+3]){
        if(edge>1e-10)throw RangeError('Overlapping lightmap UVs')
        continue
      }
      const interpolate=(values:Float32Array):Vec3=>{
        const channel=(k:number)=>wa*values[3*a+k]+wb*values[3*b+k]+wc*values[3*c+k]
        return [channel(0),channel(1),channel(2)]
      }
      shade(interpolate(positions),normals?unit(interpolate(normals)):face,data,offset)
      covered++
    }
  }
  if(!covered)throw RangeError('No lightmap texels covered')
  return data
}

/** Borrowed material input. The baker owns its storage and GPU lifetime. */
export interface BakedLightmap3D {
  readonly isTexture:boolean
  readonly channel:number
  readonly version:number
}

/** Bake a static world-space UV chart for camera panel surfaces. Reuse the
 * returned texture until dispose. Re-bake explicitly after scene changes. */
export class StaticLightmap3D {
  private texture?:DataTexture
  private closed=false
  constructor(readonly width:number,readonly height:number,readonly channel=0){
    if(![width,height].every(n=>Number.isInteger(n)&&n>0&&n<=1024)||
      !Number.isInteger(channel)||channel<0||channel>3)throw RangeError('Invalid lightmap dimensions or channel')
  }

  bake(mesh:ClusterGeometry3D,lighting:ReceiverLighting3D):BakedLightmap3D{
    if(this.closed)throw Error('Lightmap disposed')
    validateLighting(lighting)
    if(lighting.cloud)throw RangeError('Cloud shadows require live direct lighting')
    const data=raster(mesh,lighting,this.width,this.height)
    if(!this.texture){
      this.texture=new DataTexture(data,this.width,this.height,RGBAFormat,HalfFloatType)
      this.texture.channel=this.channel
      this.texture.minFilter=this.texture.magFilter=LinearFilter
    }else this.texture.image.data=data
    this.texture.needsUpdate=true
    return this.texture
  }

  dispose(){
    this.closed=true
    this.texture?.dispose()
    this.texture=undefined
  }
}
