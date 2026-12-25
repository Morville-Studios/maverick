import {Color,InstancedBufferAttribute,Sphere,Vector3,type InstancedMesh,type MeshBasicMaterial} from 'three'
import type {ParticleOptions3D} from './particles.js'
import type {Vec3} from './scene.js'

/** Stateless WebGL2 preview. Only the seed buffer crosses the bus on first draw. */
export function particleKernel(mesh:InstancedMesh, material:MeshBasicMaterial,
    o:Required<ParticleOptions3D>,random:Float32Array){
  const p=o.preset
  if(p==='fountain'||p==='ripple'){
    // Store normalized emission phase and jet azimuth once. Leave CPU seeds untouched.
    random=random.slice()
    for(let i=0;i<o.count;i++){
      const jet=i%o.jets
      random[4*i]=(jet*.37+Math.floor(i/o.jets)/Math.ceil(o.count/o.jets))%1
      random[4*i+1]=jet/o.jets
    }
  }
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
    const weather=`
      pos=vec3((2.*s.y-1.)*pxShape.x,-t*pxShape.y,(2.*s.z-1.)*pxShape.x);
      scale*=(.55+.65*s.w)*min(1.,min(12.*t,12.*(1.-t)));`
    const motion=p==='fountain'?`
      float lift=.5*pxTime.y*pxTime.z*pxTime.z;
      float radius=pxShape.x*(.13+.87*t);
      pos=vec3(radius*cos(angle),(1.-t)*(pxShape.y+lift*t),radius*sin(angle));
      float slope=lift*(1.-2.*t)-pxShape.y;
      v*=vec3(1.+abs(slope)*.65,1.-.34*t,1.-.34*t);
      v.xy=pxRotate(v.xy,pxAtan(slope,.87*pxShape.x));
      v.zx=pxRotate(v.zx,-angle);`:p==='ripple'?`
      pos=vec3(pxShape.x*cos(angle),0.,pxShape.x*sin(angle));
      v=vec3(v.x*(.1+t),v.z,-v.y*(.1+t));`:p==='wind'?weather+`
      pos.x+=speed*(age-.5*pxTime.z);
      pos.y+=.18*sin(3.*age+angle);
      v.x*=18.;`:p==='rain'?weather+`
      v.y*=14.;
      v.xy=pxRotate(v.xy,pxAtan(pxWind.x*pxTime.z,pxShape.y));`:p==='petals'||p==='snow'?weather+`
      pos.x+=.25*speed*sin(age*2.+angle);
      pos.z+=.17*speed*cos(age*3.+angle);`+(p==='snow'?'':`
      v.yz*=vec2(.2,.56);
      v.xy=pxRotate(v.xy,age*2.);
      v.zx=pxRotate(v.zx,angle+age);
      v.yz=pxRotate(v.yz,age*3.);`):p==='smoke'||p==='fire'?`
      bool smoke=${p==='smoke'};
      float radius=pxShape.x*s.z;
      pos=vec3(cos(angle)*radius*(smoke?1.+t:1.-t)+.09*sin(6.*age+angle),
        age*speed*(.7+.48*s.w),sin(angle)*radius);
      scale*=(smoke?.5+1.4*t:1.-.7*t)*min(1.,4.*(1.-t));
      if(!smoke)v.y*=2.;`:p==='magic'?`
      pos=vec3(pxShape.x*cos(angle+age*speed),age*speed*.52,pxShape.x*sin(angle+age*speed));
      scale*=sin(3.14159265*t)*(.5+s.w);`:`
      float vy=${o.preset==='sparks'?'s.z':'2.*s.z-1.'};
      float travel=speed*age*${o.preset==='fireworks'?'1.':'(.44+.75*s.w)'};
      float r=s.z*pxShape.x+travel*sqrt(max(0.,1.-vy*vy));
      pos=vec3(cos(angle)*r,travel*vy-.5*pxTime.y*age*age,sin(angle)*r);
      scale*=(1.-t*t)*(.65+.7*s.x);`
    shader.vertexShader=`
      attribute vec4 particleSeed;
      uniform vec3 pxShape,pxTime,pxWind,pxOrigin,pxFrom,pxTo;
      uniform float pxPhase;
      vec2 pxRotate(vec2 v, float a){
        return cos(a)*v+sin(a)*vec2(-v.y,v.x);
      }
      float pxAtan(float y, float x){
        return (x==0.&&y==0.)?0.:atan(y,x);
      }
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec4 s=particleSeed;
      float t=${o.loop?'fract(pxPhase+s.x)':'pxPhase'};
      float age=t*pxTime.z, speed=pxTime.x, angle=6.283185307*s.y, scale=pxShape.z;
      vec3 pos,v=position;
      ${motion}
      vec3 transformed=v*scale+pxOrigin+pos+age*pxWind;
      vColor.xyz=mix(pxFrom,pxTo,t);
    `)
  }
  return (elapsed:number,point:Vec3)=>{
    origin.set(...point)
    phase.value=(elapsed/o.lifetime)%1
  }
}
