import {safeShader} from '../shader-graph.js'
import {gatherShader,indirectShader} from './indirect.js'
import {createPaintMask,brushShader} from './paint.js'
import {studio} from './lighting.js'
import {activeAtmosphere,createAtmosphere} from './atmosphere.js'
import {compositeShader} from './density-shader.js'
import {softSmokePass} from './soft-particles.js'
import {kelvin,studioLights} from './finishing.js'
import * as T from 'three'
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js'

// All color operations happen in linear light before the final display conversion.
const fragmentShader=`
varying vec2 uv0;
// Single-level render targets. Explicit LOD keeps sampling defined across
// divergent silhouette and focus branches, including nested loop taps.
uniform sampler2D image,depth;
uniform vec2 clip,pixel;
uniform float exposure,temperature,tint,contrast,saturation,focus,blur,bloom,contacts,vignette,grain,fog,rolloff,seed,outline;
uniform vec3 cameraWorld;
uniform float paintBands,inkAmount,inkWidth,brushAmount;
uniform sampler2D paintMask;
uniform bool maskedPaint,surfacePaint;
uniform vec3 inkColor,shadowTint,rimColor;
uniform float rim,focusGuide;
#include <packing>
precision highp sampler3D;
uniform sampler3D cubeGrade;
uniform sampler2D shadowDepth;
uniform vec3 lutLo,lutHi,lightPos,lightDir,lightTint;
uniform float lutSize,lutMix,distortion,squeeze,halation,volume,cone,useShadow;
uniform mat4 toWorld,worldToShadow;
vec3 scatter(vec2 coord,float z){
  vec4 ray=toWorld*vec4(coord*2.-1.,1.,1.);
  vec3 path=ray.xyz-cameraWorld*ray.w;
  float lengthRay=min(z,40.)*length(path);
  vec3 stepRay=normalize(path)*lengthRay/24.;
  vec3 p=cameraWorld+stepRay*.5;
  float acc=0.;
  for(int j=0;j<24;j++){
    vec3 delta=p-lightPos;
    float beam=smoothstep(cone,min(1.,cone+.12),dot(normalize(delta),lightDir));
    if(useShadow>.5){
      vec4 proj=worldToShadow*vec4(p,1.);
      vec3 q=proj.xyz/proj.w;
      if(q.z>unpackRGBAToDepth(textureLod(shadowDepth,q.xy,0.))+.0005)beam=0.;
    }
    float d=(float(j)+.5)*lengthRay/24.;
    acc+=beam*exp(-volume*d)/max(.1,dot(delta,delta));
    p+=stepRay;
  }
  return lightTint*acc*volume*lengthRay/24.;
}
float metres(vec2 uv){
#ifdef COLOR_ONLY
 return 1.;
#else
 float d=textureLod(depth,uv,0.).r;
 return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
#endif
}
${brushShader}
vec3 paintAnime(vec3 rgb,vec2 uv,float z,vec3 original){
 vec4 style=maskedPaint?textureLod(paintMask,uv,0.):vec4(0.);
 float ink=style.a>0.?style.g:inkAmount;
 float width=style.a>0.?style.b*5.:inkWidth;
 float amount=style.a>0.?style.r:brushAmount;
 float textureMark=0.;
 if(surfacePaint&&style.a>0.)textureMark=(255.*style.r-128.)/127.;
 else if(amount>0.)textureMark=amount*brushMark(uv/pixel);
 // Quantize brightness perceptually, keeping hue intact even for saturated reds.
 float peak=max(max(rgb.r,rgb.g),rgb.b);
 float lightness=sqrt(min(peak,1.));
 float steps=paintBands-1.;
 float band=clamp(lightness*steps+.5+textureMark*.36,0.,steps+.5);
 float level=(floor(band)+smoothstep(.92,1.,fract(band)))/steps;
 float value=mix(.12,1.,level);
 vec3 paint=rgb/max(.04,peak)*value*value;
 paint*=mix(shadowTint,vec3(1.),.48+.52*level);
 paint*=1.+textureMark*.24;
 // Trace the foreground side of the upper edge only, leaving darker ink outside.
 if(rim>0.){
   vec2 reach=pixel*(2.+width);
   float farDepth=max(metres(uv+reach*vec2(.75,1.)),metres(uv+reach*vec2(-.75,1.)));
   float mask=smoothstep(.035,.16,(farDepth-z)/max(.001,z));
   paint=mix(paint,rimColor,rim*mask);
 }
 if(ink>0.&&width>0.){
   float line=0.;
   vec2 reach=pixel*width*(1.+textureMark*.6);
   // Relative depth catches silhouettes. Color boundaries also pick up drawn features.
   for(int i=0;i<4;i++){
     vec2 dir=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);
     vec2 p=uv+reach*dir;
     float other=metres(p);
     float silhouette=smoothstep(.012,.06,abs(z-other)/max(.001,min(z,other)));
     vec3 neighbor=textureLod(image,p,0.).rgb;
     float detail=smoothstep(.16,.6,length(original-neighbor)/(1.+length(original)));
     line=max(line,max(silhouette,detail*.68));
   }
   paint=mix(paint,inkColor,line*ink);
 }
 return paint;
}
void main(){
 vec2 offset=uv0-.5;
 vec2 coord=.5+offset*(1.+distortion*dot(offset,offset));
 if(any(lessThan(coord,vec2(0.)))||any(greaterThan(coord,vec2(1.)))){gl_FragColor=vec4(0.);return;}
 vec4 source=textureLod(image,coord,0.);
 float z=metres(coord);
 float radius=clamp(blur*abs(1.0-focus/z),0.0,15.0);
 vec3 color=source.rgb,light=vec3(0.);
 float occ=0.,weight=1.,edge=0.;
 if(radius>.25||bloom>0.||contacts>0.||outline>0.||halation>0.){
   for(int i=0;i<16;i++){
     float n=float(i)+.5;
     vec2 dir=vec2(cos(n*2.4),sin(n*2.4))*sqrt(n/16.);
     vec2 p=coord+dir*pixel*vec2(squeeze,1.)*max(radius,3.);
     float t=metres(p);
     float delta=z-t;
     float keep=step(.25,radius)*(1.-smoothstep(.015,.12,abs(delta))*step(.01,focus-t)*step(.01,z-focus));
     // The foreground and the wall can both have nonzero blur. Avoid averaging
     // across their silhouette in either direction when edge protection is on.
     vec3 c=textureLod(image,p,0.).rgb;
     #ifdef DEPTH_AWARE_FOCUS
     vec3 defocused=c;
     if(radius>.25){
       // Other effects need a three-pixel kernel. Forcing small blur circles
       // to that radius caused a hard shift from razor sharp to soft at .25.
       float sampleZ=t;
       if(radius<3.){
         vec2 q=coord+dir*pixel*vec2(squeeze,1.)*radius;
         // Match nearest depth taps. A linear fetch here would still mix
         // wall and subject even when rejecting the neighbouring sample.
         q=(floor(q/pixel)+.5)*pixel;
         sampleZ=metres(q);
         defocused=textureLod(image,q,0.).rgb;
       }
       keep=smoothstep(.25,1.,radius)*(1.-smoothstep(.015,.08,abs(z-sampleZ)/min(z,sampleZ)));
     }
     color+=defocused*keep;
     #else
     color+=c*keep;
     #endif
     weight+=keep;
     occ+=smoothstep(.004,.06,delta)*(1.-smoothstep(.08,.28,delta));
     edge=max(edge,smoothstep(.03,.2,abs(delta)));
     light+=max(c-.85,0.);
   }
 }
 color=color/weight*(1.-contacts*occ/16.)*(1.-outline*edge)+light*(bloom/16.);
 color=mix(color,vec3(.32,.39,.51),1.-exp(-fog*z));
 if(volume>0.)color+=scatter(coord,z);
 color+=halation*vec3(1.,.125,.035)*dot(light,vec3(.2126,.7152,.0722))/16.;
 color*=exp2(exposure)*vec3(exp2(temperature),exp2(tint),exp2(-temperature));
 color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,saturation);
 color=max(vec3(0.),(color-.18)*contrast+.18);
 vec3 high=max(vec3(0),color-.65);
 color=mix(color,min(color,vec3(.65))+.35*(1.-exp(-high/.35)),rolloff);
 if(paintBands>0.&&source.a>0.)color=paintAnime(color,coord,z,source.rgb);
 if(lutMix>0.){
   vec3 uvw=(clamp((color-lutLo)/(lutHi-lutLo),0.,1.)*(lutSize-1.)+.5)/lutSize;
   color=mix(color,texture(cubeGrade,uvw).rgb,lutMix);
 }
 color*=1.-vignette*smoothstep(.12,.72,length(uv0-.5));
 color+=grain*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+seed)*43758.5453)-.5);
 if(focusGuide>0.&&source.a>0.){
   float error=z-focus;
   vec3 mark=abs(error)<=focusGuide?vec3(0.,1.,0.):error<0.?vec3(1.,0.,0.):vec3(0.,0.,1.);
   color=mix(clamp(color,0.,1.),mark,.65);
 }
 gl_FragColor=vec4(max(color,vec3(0.)),source.a);
 #include <colorspace_fragment>
}`

export function projection(lens,view,width,height){
  const s=view.settings??{}
  lens.position.fromArray(view.position)
  lens.lookAt(...view.target)
  lens.rotateZ(T.MathUtils.degToRad(s.roll??0))
  lens.aspect=width/height
  const sensor=s.sensorHeight??20.25
  const fit=s.fit==='horizontal'?(s.sensorWidth??36)/lens.aspect:sensor
  const fov=s.focalLength?2*Math.atan(fit/(2*s.focalLength)):view.fov
  lens.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(fov/2)/(1+(s.breathing??0)/Math.max(.2,s.focus??3))))
  lens.updateProjectionMatrix()
  lens.projectionMatrix.elements[8]+=2*((s.shift??0)+(view.jitter?.[0]??0)/width)
  lens.projectionMatrix.elements[9]+=2*((s.rise??0)+(view.jitter?.[1]??0)/height)
  lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
}

export function createOptics(renderer,offline=false){
  let buffer,quad,irradiance,gather,air,smoke
  const materials=[]
  const stage=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const hdr=!!renderer.extensions.has('EXT_color_buffer_float')
  const lighting=studio(renderer)
  const masks=createPaintMask(renderer)
  const lamps=new Map()
  function addLight(spec,i,group){
    const {kind,position,color,intensity,target=[0,1,0]}=spec
    if(spec.normalBias!==undefined&&(!Number.isFinite(spec.normalBias)||spec.normalBias<0||spec.normalBias>.1))
      throw RangeError('Invalid light normalBias')
    if(!intensity)return
    const id=i+':'+kind
    let l=lamps.get(id)
    if(!l){
      if(kind==='area')RectAreaLightUniformsLib.init()
      l=kind==='spot'?new T.SpotLight():kind==='area'?new T.RectAreaLight():
        kind==='sky'?new T.HemisphereLight():new T.PointLight()
      lamps.set(id,l)
    }
    l.intensity=intensity;l.color.set(spec.kelvin?kelvin(spec.kelvin):color)
    l.position.fromArray(position)
    if(kind==='sky')l.groundColor.set(spec.ground??0x825647)
    else if(kind==='area'){
      l.width=spec.width??2;l.height=spec.height??2;l.lookAt(...target)
    }else{
      l.distance=spec.distance??9;l.decay=spec.decay??2
      if(kind==='spot'){
        l.angle=spec.angle??.7;l.penumbra=spec.softness??.65
        l.target.position.fromArray(target);group.add(l.target)
      }
      l.castShadow=!!spec.shadows
      l.shadow.bias=spec.bias??-.00025
      const resolution=spec.shadowSize??512
      if(![256,512,1024,2048].includes(resolution))throw RangeError('Invalid shadow resolution')
      if(l.shadow.mapSize.x!==resolution){
        l.shadow.map?.dispose();l.shadow.map=null;l.shadow.mapSize.set(resolution,resolution)
      }
      l.shadow.normalBias=spec.normalBias??.008
      l.shadow.radius=spec.radius??3
    }
    group.add(l)
  }
  const samples=offline?0:Math.min(4,renderer.capabilities.maxSamples)
  // Three replaces its extension registry when a lost WebGL context returns.
  let floatExtensions,verifiedBuffer
  function allocate(material,precise,colorOnly){
    if(precise&&floatExtensions!==renderer.extensions){
      const gl=renderer.getContext()
      if(!renderer.extensions.has('EXT_color_buffer_float')||!renderer.extensions.has('EXT_float_blend')||
         !renderer.extensions.has('OES_texture_float_linear')||renderer.capabilities.maxSamples<samples||
         (samples&&!gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA32F,gl.SAMPLES)?.includes(samples)))
        throw Error('float32Blend unavailable at the requested sample count')
      floatExtensions=renderer.extensions
      verifiedBuffer=undefined
    }
    const type=precise?T.FloatType:hdr?T.HalfFloatType:T.UnsignedByteType
    if(buffer?.texture.type!==type){
      verifiedBuffer=undefined
      buffer?.dispose()
      buffer=new T.WebGLRenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1),samples})
    }
    // Depth testing stays active. Only skip the copy into the lens texture.
    buffer.resolveDepthBuffer=!colorOnly
    if(!quad){
      quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
      stage.add(quad)
    }
  }
  // Keep optional taps out of the default GPU program. Even an inactive
  // uniform branch can change sampling at the edges of existing shots.
  function lensMaterial(protectedEdges,indirect,post,denoise,local,colorOnly){
    const index=(protectedEdges?1:0)+(indirect?2:0)+(post?4:0)+(indirect&&denoise?8:0)+(local?16:0)+(colorOnly?32:0)
    const cached=materials[index]
    if(cached&&cached.userData.postKey===post?.key)return cached
    cached?.dispose()
    let shader=indirect?fragmentShader.replace('void main(){',indirectShader+'\nvoid main(){')
      .replace(' color=mix(color,vec3(.32', ' color+=bounce(coord);\n color=mix(color,vec3(.32'):fragmentShader
    if(local)shader=shader.replace('void main(){',compositeShader+'\nvoid main(){')
      .replace(' color+=halation', ' vec4 air=sampleAir(coord,z); color=color*air.a+air.rgb; source.a=1.-(1.-source.a)*air.a;\n color+=halation')
    if(post)shader=post.header+shader.replace(' gl_FragColor=vec4(max(color',' color='+post.rgb+';\n gl_FragColor=vec4(max(color')
    const material=materials[index]=new T.ShaderMaterial({
      defines:{...(indirect&&denoise&&{BOUNCE_DENOISE:1}),...(protectedEdges&&{DEPTH_AWARE_FOCUS:1}),...(indirect&&hdr&&{BOUNCE_VIEW_DEPTH:1})},
      vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:shader,depthWrite:false,depthTest:false
    })
    if(colorOnly)material.defines.COLOR_ONLY=1
    material.userData.postKey=post?.key
    return material
  }
  const group=new T.Group()
  function apply(scene,lens,view,width,height,paint,draw){
    const s=view.settings??{}
    const anime=view.look==='anime'
    if(!anime&&!view.settings&&!view.lights&&!view.lut&&!view.environment&&!view.surfaces&&!view.flags)return paint()
    const old=renderer.getRenderTarget()
    try{
      const lights=view.lightMode==='append'?[...studioLights(s),...(view.lights??[])]:view.lights??studioLights(s)
      lights.forEach((l,i)=>addLight(l,i,group))
      scene.add(group)
      if(!anime&&!view.settings&&!view.lut)return lighting.apply(scene,lens,view,paint)
      const post=safeShader(s.postShader,true)
      const particles=s.atmosphere?.softParticles?(smoke??=softSmokePass()).collect(scene):null
      const local=particles?.length||activeAtmosphere(s.atmosphere)
      const colorOnly=s.float32Blend&&!anime&&!local&&!post&&!s.indirect&&!s.outline&&!s.focusGuide&&
        !s.fog&&!s.volume&&!s.contacts&&!s.aperture
      const material=lensMaterial(s.depthAwareFocus,s.indirect&&(s.indirect.strength??1)>0,post,s.indirect?.denoise,local,colorOnly)
      if(post)for(const [name,v] of Object.entries(post.values))(material.uniforms[name]??={}).value=v.value
      allocate(material,s.float32Blend,colorOnly)
      quad.material=material
      if(buffer.width!==width||buffer.height!==height)verifiedBuffer=undefined
      buffer.setSize(width,height)
      renderer.setRenderTarget(buffer)
      if(s.float32Blend&&verifiedBuffer!==buffer){
        const gl=renderer.getContext()
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
          throw Error('float32Blend unavailable at the requested size')
        verifiedBuffer=buffer
      }
      if(particles?.length){
        for(const mesh of particles)mesh.visible=false
        try{lighting.apply(scene,lens,view,paint)}
        finally{for(const mesh of particles)mesh.visible=true}
      }else lighting.apply(scene,lens,view,paint)
      renderer.setRenderTarget(old)
      const sensor=s.sensorHeight??20.25
      const focal=.001*sensor/(2*Math.tan(T.MathUtils.degToRad(lens.fov)*.5))
      const focus=Math.max(focal+.001,s.focus??3)
      const spot=group.children.find(o=>o.isSpotLight)
      const lut=view.lut
      const mask=anime?masks.draw(scene,lens,view,width,height,draw):null
      const values={
        maskedPaint:!!mask,surfacePaint:s.brushSpace==='surface',paintMask:mask,
        rim:anime?s.rim??0:0,rimColor:new T.Color(anime?s.rimColor??0xffd994:0),
        paintBands:anime?s.bands??4:0,inkAmount:anime?s.ink??.85:0,inkWidth:anime?s.inkWidth??1.5:0,
        brushAmount:anime?s.brush??.35:0,inkColor:new T.Color(anime?s.inkColor??0x19152c:0),
        shadowTint:new T.Color(anime?s.shadowTint??0x8785d9:0),
        cameraWorld:lens.position,toWorld:new T.Matrix4().multiplyMatrices(lens.matrixWorld,lens.projectionMatrixInverse),
        lightPos:spot?.position??new T.Vector3(),lightTint:spot?.color.clone().multiplyScalar(spot.intensity)??new T.Color(0),
        lightDir:spot?spot.target.position.clone().sub(spot.position).normalize():new T.Vector3(0,-1,0),
        cone:spot?Math.cos(spot.angle):0,volume:spot?s.volume??0:0,
        worldToShadow:spot?.shadow.matrix??new T.Matrix4(),shadowDepth:spot?.shadow.map?.texture??null,
        useShadow:spot?.castShadow&&spot.shadow.map?1:0,
        cubeGrade:lut?.texture??null,lutMix:lut?s.lutMix??1:0,lutSize:lut?.size??2,
        lutLo:lut?.lo??[0,0,0],lutHi:lut?.hi??[1,1,1],
        distortion:s.distortion??0,squeeze:s.squeeze??1,halation:s.halation??0,
        image:buffer.texture,depth:buffer.depthTexture,clip:[lens.near,lens.far],pixel:[1/width,1/height],
        focusGuide:s.focusGuide??0,
        focus,blur:s.aperture?height*500*focal*focal/(sensor*s.aperture*(focus-focal)):0,
        exposure:s.exposure??0,temperature:((s.temperature??6500)-6500)/6000,tint:s.tint??0,
        contrast:s.contrast??1,saturation:s.saturation??1,bloom:s.bloom??0,contacts:s.contacts??0,
        vignette:s.vignette??0,grain:s.grain??0,fog:s.fog??0,rolloff:s.rolloff??0,seed:view.seed??0,outline:s.outline??0}
      if(local){
        air??=createAtmosphere(hdr,material.vertexShader)
        air.configure(s.atmosphere,group.children,width,height,values)
        quad.material=air.material
        renderer.setRenderTarget(air.buffer)
        draw(screen,stage)
        if(particles?.length)smoke.render(renderer,lens,particles,draw,air.buffer,values,s.atmosphere.softness??.08)
        renderer.setRenderTarget(old)
        quad.material=material
        values.localAir=air.buffer.texture
      }
      if(s.indirect&&(s.indirect.strength??1)>0){
        // Only diffuse irradiance is low frequency. Preserve full-resolution
        // MSAA color and depth through every direct, material and lens pass.
        irradiance??=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false})
        irradiance.setSize(Math.ceil(width/6),Math.ceil(height/6))
        gather??=new T.ShaderMaterial({
          defines:hdr?{BOUNCE_VIEW_DEPTH:1}:{},vertexShader:material.vertexShader,
          fragmentShader:gatherShader,depthWrite:false,depthTest:false
        })
        const gatherValues={image:values.image,depth:values.depth,clip:values.clip,pixel:values.pixel,
          bounceInverse:lens.projectionMatrixInverse,bounceProjection:lens.projectionMatrix.elements[5]*.5,
          bounceRadius:s.indirect.radius??2,bounceSamples:s.indirect.samples??24,bounceBias:s.indirect.bias??.02}
        for(const [k,value] of Object.entries(gatherValues))(gather.uniforms[k]??={}).value=value
        gather.uniformsNeedUpdate=true
        quad.material=gather
        renderer.setRenderTarget(irradiance)
        draw(screen,stage)
        renderer.setRenderTarget(old)
        quad.material=material
        Object.assign(values,{irradiance:irradiance.texture,bounceStrength:s.indirect.strength??1,
          bounceBias:gatherValues.bounceBias})
      }
      for(const [k,value] of Object.entries(values))(material.uniforms[k]??={}).value=value
      material.uniformsNeedUpdate=true
      try{draw(screen,stage)}finally{
        if(post)for(const name of Object.keys(post.values))material.uniforms[name].value=null
      }
    }finally{
      renderer.setRenderTarget(old)
      group.removeFromParent();group.clear()
    }
  }
  return {apply,hdr,dispose(){
    for(const l of lamps.values())l.shadow?.dispose()
    for(const material of materials)material?.dispose()
    irradiance?.dispose();gather?.dispose();air?.dispose();smoke?.dispose()
    masks.dispose();lighting.dispose();lamps.clear();quad?.geometry.dispose();buffer?.dispose()
  }}
}
