import {DataTexture,FloatType,RGBAFormat} from 'three'
import type {ScreenEffects} from './scene.js'

type Map2D=NonNullable<ScreenEffects['shadows']>
type Field={texture:DataTexture,data:Float32Array}
function field(previous:Field|undefined,width:number,height:number){
  if(previous&&previous.texture.image.width===width&&previous.texture.image.height===height)return previous
  previous?.texture.dispose()
  const data=new Float32Array(4*width*height)
  const texture=new DataTexture(data,width,height,RGBAFormat,FloatType)
  return {data,texture}
}

/** The blocker list and optional normal field are geometry inputs, never a rendered frame. */
export class ScreenShadowFields {
  #edges?:Field
  #normals?:Field
  readonly uniforms={
    shadowed:{value:false},hasNormals:{value:false},edgeCount:{value:0},
    blockers:{value:null as DataTexture|null},normals:{value:null as DataTexture|null}
  }
  set(shadows:Map2D|undefined,width:number,height:number,limit:number){
    const u=this.uniforms
    u.shadowed.value=!!shadows
    u.hasNormals.value=!!shadows?.normalAt
    const count=shadows?.blockers.reduce((sum,ring)=>sum+ring.length,0)??0
    if(count>limit*limit)throw RangeError('Too many shadow edges')
    u.edgeCount.value=count
    if(count&&shadows){
      const columns=Math.min(limit,count)
      const edges=this.#edges=field(this.#edges,columns,Math.ceil(count/columns))
      let offset=0
      for(const ring of shadows.blockers){
        for(let j=0;j<ring.length;j++){
          const p=ring[j],q=ring[(j+1)%ring.length]
          edges.data[offset++]=p.x
          edges.data[offset++]=p.y
          edges.data[offset++]=q.x-p.x
          edges.data[offset++]=q.y-p.y
        }
      }
      edges.texture.needsUpdate=true
      u.blockers.value=edges.texture
    }
    if(shadows?.normalAt){
      const normals=this.#normals=field(this.#normals,Math.ceil(width),Math.ceil(height))
      let i=0
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const [a,b,c]=shadows.normalAt(x+.5,y+.5)
        normals.data[i++]=a
        normals.data[i++]=b
        normals.data[i++]=c
        i++
      }
      normals.texture.needsUpdate=true
      u.normals.value=normals.texture
    }
  }
  dispose(){
    this.#edges?.texture.dispose()
    this.#normals?.texture.dispose()
    this.#edges=this.#normals=undefined
    this.uniforms.blockers.value=this.uniforms.normals.value=null
  }
}

// Same finite segment intersection and tangent-space dot product as lightAt2D.
export const shadowCoverage=/* glsl */ `
uniform bool shadowed,hasNormals;
uniform int edgeCount;
uniform sampler2D blockers,normals;
float cross2(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
float visibility(vec2 p,vec2 light,float z){
  vec2 ray=p-light;
  int cols=textureSize(blockers,0).x;
  for(int i=0;i<edgeCount;i++){
    vec4 edge=texelFetch(blockers,ivec2(i%cols,i/cols),0);
    float det=cross2(ray,edge.zw);
    if(abs(det)<1e-9) continue;
    vec2 q=edge.xy-light;
    vec2 ts=vec2(cross2(q,edge.zw),cross2(q,ray))/det;
    if(all(greaterThanEqual(ts,vec2(0.)))&&all(lessThanEqual(ts,vec2(1.))))return 0.;
  }
  if(!hasNormals)return 1.;
  vec3 n=texelFetch(normals,ivec2(p),0).xyz;
  vec3 v=vec3(-ray,z);
  return clamp(dot(n,v)/max(length(n)*length(v),1e-9),0.,1.);
}
`
