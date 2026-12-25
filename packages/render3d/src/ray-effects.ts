import type {Viewport3D} from './index.js'
import type {Vec3} from './scene.js'
import {worlds} from './passes.js'
import {bounded,point} from './particles.js'
import {GridPass,gridRenderer,gridTexture} from './runtime-grid.js'
import {length,mul} from './rig-math.js'

export type RaySurface3D={id:string,mirror?:boolean}&(
  | {kind:'plane',normal:Vec3,offset:number}
  | {kind:'sphere',center:Vec3,radius:number}
)
export interface EffectRay3D {origin:Vec3,direction:Vec3,range:number}
export interface EffectHit3D {
  /** First opaque hit, possibly after one specular bounce. */
  id?:string
  mirror?:string
  /** Path length in metres, clamped to the supplied range on a miss. */
  distance:number
}

const trace=`
uniform highp sampler2D shapes;
uniform highp sampler2D directions;
uniform int count;
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);
  vec4 o=texelFetch(source,px,0);
  vec3 p=o.xyz,d=texelFetch(directions,px,0).xyz;
  float travel=0.,mirror=0.;
  for(int bounce=0;bounce<2;bounce++){
    float nearest=o.w-travel;
    vec3 normal=vec3(0.);
    int selected=-1;
    bool reflectHit=false;
    for(int i=0;i<count;i++){
      vec4 a=texelFetch(shapes,ivec2(i,0),0);
      vec2 flags=texelFetch(shapes,ivec2(i,1),0).xy;
      float t;
      vec3 n;
      if(flags.x==1.){
        vec3 q=p-a.xyz;
        float b=dot(q,d),discriminant=b*b-dot(q,q)+a.w*a.w;
        if(discriminant<0.)continue;
        t=-b-sqrt(discriminant);
        if(t<=.00001)t=-b+sqrt(discriminant);
        n=normalize(q+t*d);
      }else{
        n=a.xyz;
        float denom=dot(n,d);
        if(abs(denom)<.000001)continue;
        t=(a.w-dot(n,p))/denom;
      }
      if(t<=.00001||t>nearest||(t==nearest&&selected!=-1))continue;
      nearest=t;normal=n;selected=i;reflectHit=flags.y==1.;
    }
    travel+=nearest;
    if(bounce==0&&reflectHit){
      mirror=float(selected+1);
      p+=nearest*d;
      d=reflect(d,normal);
    }else{
      gl_FragColor=vec4(float(selected+1),travel,mirror,1.);
      return;
    }
  }
}`

function createCache(view:Viewport3D,w:number,h:number,count:number){
  const renderer=gridRenderer(view)!
  const origins=new Float32Array(w*h*4),directions=origins.slice(),table=new Float32Array(count*8)
  const shapes=gridTexture(table,count,2),dirs=gridTexture(directions,w,h)
  const pass=new GridPass(renderer,w,h,origins,trace,{shapes:{value:shapes},directions:{value:dirs},count:{value:count}})
  const cache={revision:0,pass,w,h,count,origins,directions,table,shapes,dirs,dispose(){
    pass.dispose();shapes.dispose();dirs.dispose()
    renderer.domElement.removeEventListener('webglcontextlost',cache.dispose)
    worlds.get(view)?.leases.delete(cache)
    active.delete(view)
  }}
  renderer.domElement.addEventListener('webglcontextlost',cache.dispose)
  worlds.get(view)!.leases.add(cache)
  active.set(view,cache)
  return cache
}
const active=new WeakMap<Viewport3D,ReturnType<typeof createCache>>()

/** WebGL2 single-bounce visibility queries for analytic effect proxies.
 * Returns undefined without float targets. Use physics queries for gameplay. */
export function submitEffectRays3D(view:Viewport3D,rays:readonly EffectRay3D[],surfaces:readonly RaySurface3D[]){
  const renderer=gridRenderer(view)
  if(!renderer)return
  const n=bounded(rays.length,1,65536,'ray count',true),w=Math.min(n,256),h=Math.ceil(n/w)
  const count=bounded(surfaces.length,1,256,'surface count',true)
  if(new Set(surfaces.map(s=>s.id)).size!==count)throw RangeError('Duplicate ray surface')
  let cache=active.get(view)
  if(!cache||cache.count!==count||cache.w!==w||cache.h!==h){
    cache?.dispose()
    cache=createCache(view,w,h,count)
  }
  const {origins,directions,table,shapes,dirs,pass}=cache
  table.fill(0)
  for(const [i,s] of surfaces.entries()){
    if(!s.id)throw RangeError('Missing ray surface ID')
    if(s.kind==='plane'){
      if(Math.abs(length(point(s.normal))-1)>1e-6)throw RangeError('Expected unit plane normal')
      table.set([...s.normal,bounded(s.offset,-1e6,1e6,'plane offset')],i*4)
    }else{
      table.set([...point(s.center),bounded(s.radius,1e-5,1e6,'radius')],i*4)
      table[count*4+i*4]=1
    }
    table[count*4+i*4+1]=s.mirror?1:0
  }
  for(const [i,r] of rays.entries()){
    const size=length(point(r.direction))
    if(!size)throw RangeError('Empty ray direction')
    origins.set([...point(r.origin),bounded(r.range,1e-5,1e6,'ray length')],i*4)
    directions.set(mul(r.direction,1/size),i*4)
  }
  shapes.needsUpdate=dirs.needsUpdate=true
  pass.reset(origins)
  pass.step()
  const batch=cache,revision=++batch.revision
  // Defer the GPU fence until the host actually needs the results.
  return ():EffectHit3D[]|undefined=>{
    if(pass.disposed||revision!==batch.revision||renderer.getContext().isContextLost())return
    const result=pass.read()
    if(renderer.getContext().isContextLost())return
    return rays.map((_,i)=>({id:surfaces[result[i*4]-1]?.id,mirror:surfaces[result[i*4+2]-1]?.id,distance:result[i*4+1]}))
  }
}
