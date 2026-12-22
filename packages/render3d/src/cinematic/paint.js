import * as T from 'three'

// Both paint spaces sample the same deterministic bristles.
export const brushShader=`
float pigment(vec2 p){
 vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float bristles(vec2 p){
 vec2 cell=floor(p),t=smoothstep(vec2(0.),vec2(1.),fract(p));
 return mix(mix(pigment(cell),pigment(cell+vec2(1.,0.)),t.x),
            mix(pigment(cell+vec2(0.,1.)),pigment(cell+vec2(1.)),t.x),t.y)-.5;
}
float brushMark(vec2 xy){
 vec2 stroke=mat2(.8,.6,-.6,.8)*xy;
 stroke.y+=2.*sin(stroke.x*.035);
 return bristles(stroke/vec2(34.,2.))+.5*bristles(stroke/vec2(85.,11.));
}`

// Keep the source vertex transforms, including morphs, skeletal animation
// and instancing. Sample UVs (or rest positions) before those transforms.
function styleMaterial(source){
  const mat=source.clone()
  const params=new T.Vector4()
  mat.customProgramCacheKey=()=>source.customProgramCacheKey()+'-brush'
  mat.onBeforeCompile=(shader,renderer)=>{
    source.onBeforeCompile(shader,renderer)
    shader.uniforms.inkParams={value:params}
    shader.vertexShader='varying vec2 strokeUV;uniform vec4 inkParams;\n'+shader.vertexShader.replace(
      '#include <uv_vertex>',`#include <uv_vertex>
      strokeUV=inkParams.w>0.?uv*512.:(position.xy+vec2(.6,.8)*position.z)*128.;`)
    const marker='#include <alphatest_fragment>'
    const start=shader.fragmentShader.indexOf(marker)
    if(start<0)throw Error('Missing paint alpha hook')
    shader.fragmentShader='varying vec2 strokeUV;uniform vec4 inkParams;\n'+brushShader+'\n'+
      shader.fragmentShader.slice(0,start+marker.length)+`
      // R holds either a signed surface mark or a screen brush amount.
      // G and B hold ink strength and width. A preserves lens translucency.
      float red=inkParams.w==0.?inkParams.x:(128.+127.*inkParams.x*brushMark(strokeUV))/255.;
      gl_FragColor=vec4(red,inkParams.yz,diffuseColor.a);
    }`
  }
  return {mat,params}
}

export function createPaintMask(renderer){
  let buffer
  const byUV=[new Map(),new Map()]
  function forSource(source,surface,s,hasUV){
    const materials=byUV[hasUV?1:0]
    let entry=materials.get(source)
    if(!entry){
      entry=styleMaterial(source)
      entry.release=()=>{
        source.removeEventListener('dispose',entry.release)
        entry.mat.dispose()
        materials.delete(source)
      }
      source.addEventListener('dispose',entry.release)
      materials.set(source,entry)
    }
    entry.params.set(surface?.brush??s.brush??.35,surface?.ink??s.ink??.85,(surface?.inkWidth??s.inkWidth??1.5)/5,
      s.brushSpace==='surface'?(hasUV?1:-1):0)
    entry.mat.opacity=source.opacity
    entry.mat.alphaTest=source.alphaTest
    return entry.mat
  }
  function draw(scene,lens,view,width,height){
    const s=view.settings??{}
    if(s.brushSpace!=='surface'&&!Object.values(view.surfaces??{}).some(m=>m.brush!=null||m.ink!=null||m.inkWidth!=null))
      return null
    buffer??=new T.WebGLRenderTarget(width,height,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    buffer.setSize(width,height)
    const saved=[],background=scene.background,alpha=renderer.getClearAlpha()
    const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap.enabled
    try{
      scene.background=null
      renderer.setClearAlpha(0)
      renderer.shadowMap.enabled=false
      scene.traverseVisible(obj=>{
        if(!obj.material)return
        const source=obj.material
        const supported=m=>m.isMeshStandardMaterial||m.isMeshBasicMaterial
        if(!obj.isMesh||!(Array.isArray(source)?source.every(supported):supported(source))){
          saved.push([obj,null])
          obj.visible=false
          return
        }
        saved.push([obj,source])
        const paint=m=>forSource(m,view.surfaces?.[m.name],s,!!obj.geometry.attributes.uv)
        obj.material=Array.isArray(source)?source.map(paint):paint(source)
      })
      renderer.setRenderTarget(buffer)
      renderer.render(scene,lens)
      return buffer.texture
    } finally {
      renderer.setRenderTarget(previous)
      for(const [obj,source] of saved)if(source)obj.material=source;else obj.visible=true
      scene.background=background
      renderer.setClearAlpha(alpha)
      renderer.shadowMap.enabled=shadow
    }
  }
  return {draw,dispose(){
    for(const materials of byUV)for(const entry of materials.values())entry.release()
    buffer?.dispose()
  }}
}
