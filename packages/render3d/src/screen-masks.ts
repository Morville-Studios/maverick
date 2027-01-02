import type {Texture} from 'three'
import type {ScreenMask} from './scene.js'

// WebGL2 guarantees at least 16 fragment samplers. Leave room for the sprite
// and use constant sampler indices for drivers without dynamic indexing.
export const maskDepth=8
/** Both sprite geometry and nested clip masks use the same winding-independent
 * half-plane test. Repeating the last corner encodes a triangle. */
export const quadCoverage=/* glsl */`
bool insideScreenQuad(vec2 p,vec4 first,vec4 second){
  vec2 corners[4]=vec2[4](first.xy,first.zw,second.xy,second.zw);
  bool pos=false,neg=false;
  for(int i=0;i<4;i++){
    vec2 a=corners[i],b=corners[(i+1)%4];
    float crossZ=(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
    pos=pos||crossZ>0.;neg=neg||crossZ<0.;
  }
  return !(pos&&neg);
}
`
const slots=Array.from({length:maskDepth},(_,i)=>i)
export const maskDeclarations=/* glsl */ `
uniform sampler2D maskImages[${maskDepth}];
uniform vec4 maskBounds[${maskDepth}];
uniform vec4 maskModes[${maskDepth}];
uniform vec4 maskQuadA[${maskDepth}],maskQuadB[${maskDepth}];
uniform vec3 maskX[${maskDepth}],maskY[${maskDepth}];
uniform int maskCount;
`
export const maskCoverage=slots.map(i=>/* glsl */ `
  if(maskCount>${i}){
    vec4 rect=maskBounds[${i}];
    vec4 mode=maskModes[${i}];
    vec3 pos=vec3(point,1.);
    vec2 local=vec2(dot(maskX[${i}],pos),dot(maskY[${i}],pos))-rect.xy;
    vec2 p=local/rect.zw;
    bool inside=all(greaterThanEqual(p,vec2(0.)))&&all(lessThan(p,vec2(1.)));
    float alpha=inside?1.:0.;
    if(mode.y>1.){
      if(!insideScreenQuad(local+rect.xy,maskQuadA[${i}],maskQuadB[${i}]))alpha=0.;
    }else if(mode.y>0.){
      float r=distance(p,vec2(.5));
      alpha=clamp(.5+(.5-r)/max(fwidth(r),.0001),0.,1.);
    }else if(mode.w>0.){
      vec2 corner=abs(local-.5*rect.zw)-.5*rect.zw+mode.w;
      float d=mode.w-length(max(corner,0.))-min(max(corner.x,corner.y),0.);
      alpha=clamp(.5+d/max(fwidth(d),.0001),0.,1.);
    }
    if(mode.x>0.)alpha*=textureLod(maskImages[${i}],mode.x>1.?vec2(p.x,1.-p.y):p,0.).a;
    diffuseColor.a*=mode.z>0.?1.-alpha:alpha;
  }
`).join('')

/** One set of uniforms per retained batch. Only masked batches allocate it. */
export class ScreenMaskStack {
  readonly uniforms={
    maskCount:{value:0},
    maskBounds:{value:new Float32Array(maskDepth*4)},
    maskModes:{value:new Float32Array(maskDepth*4)},
    maskQuadA:{value:new Float32Array(maskDepth*4)},
    maskQuadB:{value:new Float32Array(maskDepth*4)},
    maskX:{value:new Float32Array(maskDepth*3)},
    maskY:{value:new Float32Array(maskDepth*3)},
    maskImages:{value:slots.map(():Texture|null=>null)}
  }
  set(masks:readonly ScreenMask[],texture:(mask:ScreenMask)=>Texture|null){
    const {maskCount,maskBounds,maskModes,maskImages,maskX,maskY}=this.uniforms
    maskCount.value=masks.length
    maskImages.value.fill(null)
    for(let i=0;i<masks.length;i++){
      const m=masks[i]
      maskBounds.value.set([m.x,m.y,m.width,m.height],4*i)
      const imageMode=!m.image?0:'kind' in m.image&&m.image.kind==='gpu-image'?2:1
      maskModes.value.set([imageMode,m.polygon?2:Number(m.shape==='ellipse'),Number(!!m.inverted),m.radius??0],4*i)
      if(m.polygon){
        this.uniforms.maskQuadA.value.set(m.polygon.slice(0,4),4*i)
        this.uniforms.maskQuadB.value.set(m.polygon.slice(4),4*i)
      }
      const [a,b,c,d,e,f]=m.inverse??[1,0,0,1,0,0]
      maskX.value.set([a,c,e],3*i)
      maskY.value.set([b,d,f],3*i)
      if(m.image)maskImages.value[i]=texture(m)
    }
  }
}
