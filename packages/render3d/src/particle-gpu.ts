import {Color,InstancedBufferAttribute,Sphere,Vector3,type InstancedMesh,type MeshBasicMaterial} from 'three'
import type {ParticleOptions3D} from './particles.js'
import type {Vec3} from './scene.js'

/** Stateless WebGL2 preview. Only the seed buffer crosses the bus on first draw. */
export function particleKernel(mesh:InstancedMesh, material:MeshBasicMaterial,
    o:Required<ParticleOptions3D>,random:Float32Array){
  if(!['sparks','explosion','fireworks','magic','snow'].includes(o.preset))return
  const origin=new Vector3(),phase={value:0}
  mesh.geometry.setAttribute('particleSeed',new InstancedBufferAttribute(random,4))
  mesh.boundingSphere=new Sphere(origin,0)
  mesh.setColorAt(0,new Color())
  material.customProgramCacheKey=()=> 'particles-v1-'+o.preset+'-'+o.loop
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      pxPhase:phase, pxOrigin:{value:origin}, pxWind:{value:new Vector3(...o.wind)},
      pxFrom:{value:new Color(o.color)},pxTo:{value:new Color(o.endColor)},
      pxShape:{value:[o.radius,o.height,o.size]},pxTime:{value:[o.speed,o.gravity,o.lifetime]}
    })
    const motion=o.preset==='magic'?`
      pos=vec3(pxShape.x*cos(angle+age*speed),age*speed*.52,pxShape.x*sin(angle+age*speed));
      scale*=sin(3.14159265*t)*(.5+s.w);`:o.preset==='snow'?`
      pos=vec3((2.*s.y-1.)*pxShape.x+.25*speed*sin(age*2.+angle),-t*pxShape.y,
        (2.*s.z-1.)*pxShape.x+.17*speed*cos(age*3.+angle));
      scale*=(.55+.65*s.w)*min(1.,min(12.*t,12.*(1.-t)));`:`
      float vy=${o.preset==='sparks'?'s.z':'2.*s.z-1.'};
      float travel=speed*age*${o.preset==='fireworks'?'1.':'(.44+.75*s.w)'};
      float r=s.z*pxShape.x+travel*sqrt(max(0.,1.-vy*vy));
      pos=vec3(cos(angle)*r,travel*vy-.5*pxTime.y*age*age,sin(angle)*r);
      scale*=(1.-t*t)*(.65+.7*s.x);`
    shader.vertexShader=`
      attribute vec4 particleSeed;
      uniform vec3 pxShape,pxTime,pxWind,pxOrigin,pxFrom,pxTo;
      uniform float pxPhase;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec4 s=particleSeed;
      float t=${o.loop?'fract(pxPhase+s.x)':'pxPhase'};
      float age=t*pxTime.z, speed=pxTime.x, angle=6.283185307*s.y, scale=pxShape.z;
      vec3 pos;
      ${motion}
      vec3 transformed=position*scale+pxOrigin+pos+age*pxWind;
      vColor.xyz=mix(pxFrom,pxTo,t);
    `)
  }
  return (elapsed:number,point:Vec3)=>{
    origin.set(...point)
    phase.value=(elapsed/o.lifetime)%1
  }
}
