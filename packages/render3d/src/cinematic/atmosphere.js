import * as T from 'three'
import {densityShader} from './density-shader.js'

function range(value,min,max,label){
  if(!Number.isFinite(value)||value<min||value>max)throw RangeError('Invalid atmosphere '+label)
}
function vector(v,positive=false){
  if(!Array.isArray(v)||v.length!==3)throw TypeError('Expected atmosphere vector')
  for(const n of v)range(n,positive ? .001 : -1e6,1e6,'vector')
}
export function validateAtmosphere(field){
  if(field===undefined)return
  if(!Array.isArray(field?.volumes)||field.volumes.length>4)throw RangeError('Expected up to four atmosphere volumes')
  range(field.seconds,-1e7,1e7,'time')
  if(![undefined,1,.5].includes(field.resolution))throw RangeError('Invalid atmosphere resolution')
  if(field.softParticles!==undefined&&typeof field.softParticles!=='boolean')throw TypeError('Invalid soft particles')
  if(field.samples!==undefined){
    range(field.samples,4,32,'samples')
    if(!Number.isInteger(field.samples))throw RangeError('Expected integral atmosphere samples')
  }
  range(field.ambient??.25,0,100,'ambient')
  range(field.softness??.08,0,100,'softness')
  for(const volume of field.volumes){
    vector(volume.center)
    vector(volume.radii,true)
    if(volume.wind!==undefined)vector(volume.wind)
    range(volume.density,0,1e3,'density')
    range(volume.turbulence??.65,0,1,'turbulence')
    range(volume.cellSize??.5,.001,1e5,'cell size')
    if(volume.start!==undefined)range(volume.start,-1e7,1e7,'start')
    if(volume.lifetime!==undefined)range(volume.lifetime,.000001,1e7,'lifetime')
    range(volume.color??0xffffff,0,0xffffff,'color')
    if(!Number.isInteger(volume.color??0)||!Number.isSafeInteger(volume.seed??0))
      throw RangeError('Expected integral atmosphere color and seed')
  }
}

export function activeAtmosphere(field){
  return field?.volumes.some(v=>{
    const age=field.seconds-(v.start??0)
    return v.density>0&&age>=0&&(v.lifetime===undefined||age<v.lifetime)
  })
}

// One scratch surface per bank. Integrate and consume it before the next panel.
export function createAtmosphere(hdr,vertexShader){
  const buffer=new T.WebGLRenderTarget(1,1,{depthBuffer:false,
    type:hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const material=new T.ShaderMaterial({vertexShader,fragmentShader:densityShader,depthTest:false,depthWrite:false})
  const regions=Array.from({length:4},()=>({
    origin:new T.Vector3(),inverseRadius:new T.Vector3(),tint:new T.Color(),drift:new T.Vector3(),
    strength:0,scale:1,turbulence:0,phase:0
  }))
  const beams=Array.from({length:2},()=>({
    origin:new T.Vector3(),axis:new T.Vector3(),tint:new T.Color(),falloff:new T.Vector4(),
    projection:new T.Matrix4(),shadow:false
  }))
  function configure(field,lights,width,height,{toWorld,clip,depth,cameraWorld}){
    const scale=field.resolution??1
    buffer.setSize(Math.ceil(width*scale),Math.ceil(height*scale))
    let count=0
    for(const v of field.volumes){
      const age=field.seconds-(v.start??0)
      if(!v.density||age<0||age>=v.lifetime)continue
      const r=regions[count++]
      r.origin.fromArray(v.center)
      r.inverseRadius.set(1/v.radii[0],1/v.radii[1],1/v.radii[2])
      r.strength=v.density*(v.lifetime===undefined?1:1-age/v.lifetime)
      r.tint.setHex(v.color??0xffffff)
      r.scale=1/(v.cellSize??.5)
      r.turbulence=v.turbulence??.65
      r.phase=age*.19
      r.drift.fromArray(v.wind??[0,0,0]).multiplyScalar(-age*r.scale)
        .addScalar(((v.seed??0)%65536)*.137)
    }
    const values={depth,toWorld,clip,cameraWorld,regions,beams,regionCount:count,
      steps:field.samples??16,ambientAir:field.ambient??.25,softness:field.softness??.08,
      firstShadow:null,secondShadow:null}
    let n=0
    for(const light of lights){
      if(!light.isSpotLight)continue
      const b=beams[n]
      b.origin.copy(light.position)
      b.axis.copy(light.target.position).sub(light.position).normalize()
      b.tint.copy(light.color).multiplyScalar(light.intensity)
      b.falloff.set(Math.cos(light.angle),Math.cos(light.angle*(1-light.penumbra)),light.distance,light.decay)
      b.shadow=!!(light.castShadow&&light.shadow.map)
      if(b.shadow){
        b.projection.copy(light.shadow.matrix)
        values[n?'secondShadow':'firstShadow']=light.shadow.map.texture
      }
      if(++n===2)break
    }
    values.beamCount=n
    for(const [key,value] of Object.entries(values))(material.uniforms[key]??={}).value=value
    material.uniformsNeedUpdate=true
  }
  return {material,buffer,configure,dispose(){buffer.dispose();material.dispose()}}
}
