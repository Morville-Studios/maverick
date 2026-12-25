import {cachedShapes} from './actor-shape-cache.js'
import {ShaderChunk,type DataArrayTexture,type DataTexture,type Material} from 'three'

// A row stores four adjacent weights per texel. Mesh boundaries need not
// align with texels. Constant component indices avoid fetching the same
// texel per weight. Bound the generated program size for large face rigs.
export function morphReads(offset:number,count:number){
  if(!count)return ''
  if(count>16)return `
    for(int i=0;i<MORPHTARGETS_COUNT;i++){
      int k=morphOffset+i;
      morphTargetInfluences[i]=texelFetch(poseTable,poseCoord(k/4,poseRow),0)[k%4];
    }`
  const lines:string[]=[]
  const start=offset%4
  for(let i=0;i<count;i++){
    const texel=Math.floor((start+i)/4),component='xyzw'[(start+i)%4]
    if(!i||component==='x')
      lines.push(`vec4 weights${texel}=texelFetch(poseTable,poseCoord(morphOffset/4+${texel},poseRow),0);`)
    lines.push(`morphTargetInfluences[${i}]=weights${texel}.${component};`)
  }
  return lines.join('\n')
}

/** Keep Three's normal, morph and skin operations intact. Per-actor matrices
 * are evaluated on CPU in double precision before one Float32 conversion. */
export function batchShader(source:Material,target:Material,poses:DataArrayTexture,instances:DataTexture,offset:number,lanes:number,count:number,slot?:number|Int32Array,sparse=false,rigid=false,packed=false){
  const ordered=slot instanceof Int32Array
  let shifted=ordered
  const layout=count&&count<=16?count+'-'+offset%4:'generic'
  const key=poses.image.height+'-'+source.customProgramCacheKey()+'-'+layout+(sparse?'-sparse':'')+(packed?'-affine':'')
  target.customProgramCacheKey=()=>key+'-actor-batch-'+(cachedShapes(target)?.start??(cachedShapes(target)?'s':'n'))+'-'+Number(shifted)+Number(rigid)+'-'+lanes+'-'+(ordered?'ordered':slot===undefined?'solid':'single')
  target.onBeforeCompile=(shader,renderer)=>{
    source.onBeforeCompile.call(source,shader,renderer)
    Object.assign(shader.uniforms,{
      poseTable:{value:poses},actorTable:{value:instances},morphOffset:{value:offset}
    })
    const shapes=shifted&&cachedShapes(target)
    const morph=ShaderChunk.morphtarget_pars_vertex
      .replace('uniform float morphTargetBaseInfluence;','')
      .replace('uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];','')
    shader.vertexShader=shader.vertexShader
      .replace('#include <morphtarget_pars_vertex>',morph)
      // Many rigid parts use only one joint. Ignore any unused joint indices.
      .replace('#include <skinbase_vertex>',ShaderChunk.skinbase_vertex.replace(
        /getBoneMatrix\( skinIndex\.([xyzw]) \)/g,(read,axis:string)=>lanes&(1<<'xyzw'.indexOf(axis))?read:'mat4(0.)'))
      .replace('#include <skinning_pars_vertex>',`
        uniform highp sampler2D actorTable;
        uniform highp sampler2DArray poseTable;
        ivec3 poseCoord(int x,int row){
          return ivec3(x,row%${poses.image.height},row/${poses.image.height});
        }
        uniform mat4 bindMatrix;
        uniform int morphOffset;
        attribute vec3 batchTint;
        ${shifted?'attribute vec4 shiftBind,shiftView;':slot===undefined?`
        attribute vec4 cast0,cast1,cast2,cast3,cast4,cast5,cast6,cast7,cast8;
        mat4 affineCast(vec4 a,vec4 b,vec4 c){
          return mat4(vec4(a.xyz,0.),vec4(a.w,b.xy,0.),vec4(b.zw,c.x,0.),vec4(c.yzw,1.));
        }`:'uniform mat4 bindMatrixInverse;'}
        varying vec3 actorTint;
        int poseRow;
        vec4 actorVec(int x){return texelFetch(actorTable,ivec2(x,gl_InstanceID),0);}
        mat4 actorMatrix(int x){return mat4(actorVec(x),actorVec(x+1),actorVec(x+2),actorVec(x+3));}
        mat4 getBoneMatrix(float joint){
          int start=int(joint)*3;
          ${packed?`
          vec4 a=texelFetch(poseTable,poseCoord(start,poseRow),0);
          vec4 b=texelFetch(poseTable,poseCoord(start+1,poseRow),0);
          vec4 c=texelFetch(poseTable,poseCoord(start+2,poseRow),0);
          return mat4(vec4(a.xyz,0.),vec4(b.xyz,0.),vec4(c.xyz,0.),vec4(a.w,b.w,c.w,1.));`:`
          vec3 translation=actorVec(5+int(joint)).xyz;
          return mat4(texelFetch(poseTable,poseCoord(start,poseRow),0),
              texelFetch(poseTable,poseCoord(start+1,poseRow),0),
              texelFetch(poseTable,poseCoord(start+2,poseRow),0),vec4(translation,1.));`}
        }
      `)
      .replace('void main() {',`void main() {
        actorTint=batchTint;
        ${shifted?`
        poseRow=int(shiftBind.x);
        mat4 castWorld=mat4(1.);
        castWorld[3].xyz=-shiftBind.yzw;
        mat4 castView=modelViewMatrix;
        castView[3].xyz=shiftView.yzw;
        #define modelMatrix castWorld
        #define modelViewMatrix castView
        `:slot===undefined?`
        poseRow=int(cast8.y);
        mat4 castWorld=actorMatrix(0);
        mat4 castInverse=affineCast(cast0,cast1,cast2);
        mat4 castView=affineCast(cast3,cast4,cast5);
        mat3 castNormal=mat3(cast6.xyz,vec3(cast6.w,cast7.xy),vec3(cast7.zw,cast8.x));
        #define bindMatrixInverse castInverse
        #define modelMatrix castWorld
        #define modelViewMatrix castView
        #define normalMatrix castNormal
        `:'poseRow=int(actorVec(4).x);'}
        #ifdef USE_MORPHTARGETS
          float morphTargetBaseInfluence=1.;
          float morphTargetInfluences[MORPHTARGETS_COUNT];
          ${shapes?'':morphReads(offset,count)}
        #endif
      `)
    if(shifted){
      // A translation leaves the normal basis unchanged. The vertex still
      // receives the exact CPU-rounded view and inverse-bind translations.
      let position=ShaderChunk.skinning_vertex.replace('bindMatrix * vec4','vec4')
        .replace('( bindMatrixInverse * skinned ).xyz','skinned.xyz + shiftBind.yzw * skinned.w')
      let normal=ShaderChunk.skinnormal_vertex.replace('skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;','')
      if(rigid){
        const unit=(text:string)=>text.replaceAll('skinWeight.x','1.').replace(/skinWeight\.[yzw]/g,'0.')
        position=unit(position)
        normal=unit(normal)
      }
      shader.vertexShader=shader.vertexShader
        .replace('#include <skinning_vertex>',position)
        .replace('#include <skinnormal_vertex>',normal)
    }
    if(shapes){
      shader.uniforms.localShapes={value:shapes.texture}
      if(shapes.start!==undefined){
        shader.vertexShader='uniform highp sampler2D localShapes;\n'+
          shader.vertexShader.replace('#include <morphtarget_vertex>',
            'transformed=texelFetch(localShapes,ivec2(gl_VertexID+'+shapes.start+',int(shiftView.x)),0).xyz;')
      }else{
        shader.vertexShader='attribute float shapeIndex; uniform highp sampler2D localShapes;\n'+
          shader.vertexShader.replace('#include <morphtarget_vertex>',
            'if(shapeIndex>0.) transformed=texelFetch(localShapes,ivec2(int(shapeIndex)-1,int(shiftView.x)),0).xyz;')
      }
    }else if(sparse){
      shader.vertexShader='attribute float hasMorph;\n'+shader.vertexShader
      for(const chunk of ['morphtarget_vertex','morphnormal_vertex','morphcolor_vertex']){
        const inc='#include <'+chunk+'>'
        shader.vertexShader=shader.vertexShader.replace(inc,'if(hasMorph>0.){\n'+inc+'\n}')
      }
    }
    if(ordered){
      // Each run lists actor slots in Three's transparent submission order.
      // The instance table holds the original world and camera translations.
      shader.uniforms.actorSlots={value:slot}
      shader.vertexShader=shader.vertexShader
        .replace('attribute vec3 batchTint;', 'uniform int actorSlots[64];')
        .replace('attribute vec4 shiftBind,shiftView;', '')
        .replace('actorTint=batchTint;', 'actorTint=vec3(1.); vec4 shiftView=actorVec(4); vec4 shiftBind=vec4(shiftView.x,-actorVec(3).xyz);')
        .replace('ivec2(x,gl_InstanceID)','ivec2(x,actorSlots[gl_InstanceID])')
      return
    }
    if(slot!==undefined){
      shader.uniforms.actorSlot={value:slot}
      shader.vertexShader=shader.vertexShader.replaceAll('gl_InstanceID','actorSlot')
        .replace('attribute vec3 batchTint;', 'uniform int actorSlot;')
        .replace('actorTint=batchTint;', 'actorTint=vec3(1.);')
      return
    }
    // Every vertex in a primitive carries the same instance tint. A flat
    // qualifier adds substantial cost on the reference WebGL2 driver.
    shader.fragmentShader='varying vec3 actorTint;\n'+shader.fragmentShader.replace(
      'vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( actorTint, opacity );')
  }
  return (translate:boolean)=>{
    if(translate===shifted)return
    shifted=translate
    target.needsUpdate=true
  }
}
