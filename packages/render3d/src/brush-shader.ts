import type {BufferGeometry} from 'three'
import type {ScreenItem} from './scene.js'

// Stable local coordinates before the sprite's affine transform. A gradient
// uses a one-row cached ramp even when it covers a whole scrolling world.
export function writeBrush(geometry:BufferGeometry,i:number,item:ScreenItem){
  const {position,uv,brushBox,brushShape,brushFx}=geometry.attributes
  const box=item.box,g=item.gradient
  const radial=g?.length===6
  for(let k=i;k<i+4;k++){
    const x=position.getX(k),y=position.getY(k)
    if(box){
      brushBox.setXYZW(k,x-box[0],y-box[1],box[2],box[3])
      brushShape.setXYZW(k,box[4],box[5],item.blur??-1,1)
    }else{
      brushBox.setXYZW(k,0,0,0,0)
      brushShape.setXYZW(k,0,0,-1,0)
    }
    brushFx.setXYZW(k,item.adjust?.[0]??0,item.adjust?.[1]??1,radial?g[2]:0,radial?g[5]-g[2]:0)
    if(item.image&&item.blur!==undefined&&box){
      const u=(uv.getX(i)+uv.getX(i+2))/2,v=(uv.getY(i)+uv.getY(i+2))/2
      const du=(uv.getX(i+2)-uv.getX(i))/(2*box[2]),dv=(uv.getY(i+2)-uv.getY(i))/(2*box[3])
      brushShape.setXYZW(k,u,v,item.blur,1)
      brushFx.setXYZW(k,0,1,du,dv)
    }
    if(!g)continue
    const px=x-g[0],py=y-g[1]
    if(radial)uv.setXY(k,px,py)
    else{
      const dx=g[2]-g[0],dy=g[3]-g[1]
      uv.setXY(k,(px*dx+py*dy)/(dx*dx+dy*dy),.5)
    }
  }
}

export const brushVertex=/* glsl */`
attribute vec4 brushBox,brushShape,brushFx;
varying vec4 boxCoords;
flat out vec4 shapeParams,displayParams;
`
export const brushFragment=/* glsl */`
varying vec4 boxCoords;
flat in vec4 shapeParams,displayParams;

// Signed distance to an axis-aligned rounded rectangle in local space.
// A blurred rectangle integrates a separable Gaussian over its support.
// This keeps even particle-sized highlights energy bounded.
float normalCdf(float x){
  return .5+.5*tanh(.79788456*(x+.044715*x*x*x));
}
float boxAlpha(){
  vec2 h=boxCoords.zw;
  vec2 p=abs(boxCoords.xy);
  float radius=shapeParams.x;
  float line=shapeParams.y;
  float blur=shapeParams.z;
  vec2 q=p-h+radius;
  float d=radius-length(max(q,0.))-min(max(q.x,q.y),0.);
  if(radius<0.)d=min(d,((h.x-p.x)+(h.y-p.y)+radius)*.70710678);
  if(blur>0.){
    float s=2./blur;
    // Integrate a stroke as the difference between outer and inner fills.
    // A nearest-edge test gives even a hairline the glow of a solid shape.
    // One branch avoids a failed ANGLE link on Windows with separate returns.
    if(radius!=0.||line>0.)return normalCdf(d*s)-normalCdf((d-(line>0.?line:2.*min(h.x,h.y)))*s);
    return (normalCdf((h.x-p.x)*s)-normalCdf((-h.x-p.x)*s))*
           (normalCdf((h.y-p.y)*s)-normalCdf((-h.y-p.y)*s));
  }
  float pixelWidth=max(fwidth(d),.0001);
  float edgeOpacity=clamp(.5+d/pixelWidth,0.,1.);
  return line>0.?edgeOpacity-clamp(.5+(d-line)/pixelWidth,0.,1.):edgeOpacity;
}
#ifdef USE_MAP
float alphaShadow(sampler2D tex){
  vec2 h=boxCoords.zw;
  float blur=shapeParams.z;
  float weight=0.,sum=0.;
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
    vec2 delta=vec2(i,j);
    float w=exp(-.5*dot(delta,delta));
    vec2 samplePoint=boxCoords.xy+delta*(.5*blur);
    if(all(lessThanEqual(abs(samplePoint),h))){
      vec2 tc=shapeParams.xy+samplePoint*displayParams.zw;
      sum+=textureLod(tex,tc,0.).a*w;
    }
    weight+=w;
  }
  return sum/weight;
}
#endif
`
export const brushSample=/* glsl */`
#ifdef USE_MAP
  if(shapeParams.z>=0.){
    diffuseColor.a*=alphaShadow(map);
  }else if(displayParams.w!=0.){
    float offset=(length(vMapUv)-displayParams.z)/displayParams.w;
    diffuseColor*=texture2D(map,vec2(offset,.5));
  }else
#endif
`
export const brushCoverage=/* glsl */`
  if(shapeParams.w>0.){
    #ifdef USE_MAP
      if(shapeParams.z<0.)
    #endif
      diffuseColor.a*=boxAlpha();
  }
`
export const brushColor=/* glsl */`
  if(displayParams.x>0.||displayParams.y!=1.){
    float luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(luma),displayParams.x)*displayParams.y;
  }
`
