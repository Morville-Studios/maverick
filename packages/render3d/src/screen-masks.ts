import type {Texture} from 'three'
import type {ScreenMask} from './scene.js'

// WebGL2 guarantees at least 16 fragment samplers. Leave room for the sprite
// and use constant sampler indices for drivers without dynamic indexing.
export const maskDepth=8
const slots=Array.from({length:maskDepth},(_,i)=>i)
export const maskDeclarations=/* glsl */ `
uniform sampler2D maskImages[${maskDepth}];
uniform vec4 maskBounds[${maskDepth}];
uniform vec3 maskModes[${maskDepth}];
uniform int maskCount;
`
export const maskCoverage=slots.map(i=>/* glsl */ `
  if(maskCount>${i}){
    vec4 rect=maskBounds[${i}];
    vec3 mode=maskModes[${i}];
    vec2 p=(point-rect.xy)/rect.zw;
    bool inside=all(greaterThanEqual(p,vec2(0.)))&&all(lessThan(p,vec2(1.)));
    if(mode.y>0.)inside=inside&&distance(p,vec2(.5))<=.5;
    float alpha=inside?1.:0.;
    if(mode.x>0.)alpha*=textureLod(maskImages[${i}],p,0.).a;
    diffuseColor.a*=mode.z>0.?1.-alpha:alpha;
  }
`).join('')

/** One set of uniforms per retained batch. Only masked batches allocate it. */
export class ScreenMaskStack {
  readonly uniforms={
    maskCount:{value:0},
    maskBounds:{value:new Float32Array(maskDepth*4)},
    maskModes:{value:new Float32Array(maskDepth*3)},
    maskImages:{value:slots.map(():Texture|null=>null)}
  }
  set(masks:readonly ScreenMask[],texture:(mask:ScreenMask)=>Texture|null){
    const {maskCount,maskBounds,maskModes,maskImages}=this.uniforms
    maskCount.value=masks.length
    maskImages.value.fill(null)
    for(let i=0;i<masks.length;i++){
      const m=masks[i]
      maskBounds.value.set([m.x,m.y,m.width,m.height],4*i)
      maskModes.value.set([Number(!!m.image),Number(m.shape==='ellipse'),Number(!!m.inverted)],3*i)
      if(m.image)maskImages.value[i]=texture(m)
    }
  }
}
