import {BufferAttribute,Camera,DataTexture,FloatType,InstancedBufferAttribute,InstancedBufferGeometry,
  NearestFilter,NoBlending,Points,RGBAFormat,Scene,ShaderMaterial,WebGLRenderTarget,
  type WebGLRenderer} from 'three'
import type {CastBatch,Part} from './actor-cast-batch.js'

export const shapeBudget=48*1024*1024
const reserved=new WeakMap<WebGLRenderer,number>()
export function shapeBytes(renderer:WebGLRenderer){return reserved.get(renderer)??0}

interface Range {mesh:Part;offset:number;vertices:number[]}
function ranges(batch:CastBatch){
  const selected:Range[]=[]
  batch.meshes.forEach((mesh,i)=>{
    if(!mesh)return
    const {attributes,morphAttributes:m}=mesh.geometry
    const targets=m.position
    if(!targets||targets.length<3||targets.length>16||m.normal||m.color||
      targets.some(a=>a.itemSize!==3||a.count!==attributes.position.count))return
    const vertices:number[]=[]
    for(let v=0;v<attributes.position.count;v++){
      if(targets.some(a=>a.getX(v)!==0||a.getY(v)!==0||a.getZ(v)!==0))vertices.push(v)
    }
    if(vertices.length<1024)return
    selected.push({mesh,offset:batch.offsets[i],vertices})
  })
  // Spend space on the three largest sets of moving vertices per asset.
  const hot=selected.sort((a,b)=>b.vertices.length-a.vertices.length).slice(0,3)
  for(const {mesh,vertices} of hot){
    const count=mesh.geometry.attributes.position.count
    // Dense parts can use gl_VertexID directly and avoid a vertex lookup.
    if(vertices.length*2>count)for(let v=0;v<count;v++)vertices[v]=v
  }
  return hot
}

// One point per affected vertex per missing local pose. Store the original
// position plus relative deltas, before any joint or world transformation.
export function createShapePass(renderer:WebGLRenderer,batch:CastBatch,height:number){
  const parts=ranges(batch)
  const width=parts.reduce((n,p)=>n+p.vertices.length,0)
  const channels=Math.max(0,...parts.map(p=>p.mesh.geometry.morphAttributes.position!.length))
  if(!width||Math.max(width,height)>renderer.capabilities.maxTextureSize)return
  const lookup=parts.reduce((n,p)=>n+p.mesh.geometry.attributes.position.count,0)
  // RGBA32F output and deltas, XYZ and two metadata floats, index lookup,
  // source/destination row pairs. No mipmaps, multisampling or depth buffer.
  const bytes=width*(16*(height+channels)+20)+4*lookup+8*batch.count
  if(bytes>shapeBudget-shapeBytes(renderer))return
  const points=new Float32Array(width*3),meta=new Float32Array(width*2)
  const deltas=new Float32Array(width*channels*4)
  const indices=new Map<Part,BufferAttribute|number>()
  let x=0
  for(const {mesh,offset,vertices} of parts){
    const base=mesh.geometry.attributes.position,targets=mesh.geometry.morphAttributes.position!
    const index=vertices.length===base.count?x:new Float32Array(base.count)
    for(const v of vertices){
      if(typeof index!=='number')index[v]=x+1
      points[x*3]=base.getX(v)
      points[x*3+1]=base.getY(v)
      points[x*3+2]=base.getZ(v)
      meta[x*2]=offset
      meta[x*2+1]=targets.length
      targets.forEach((a,j)=>{
        const k=(j*width+x)*4
        deltas[k]=a.getX(v)
        deltas[k+1]=a.getY(v)
        deltas[k+2]=a.getZ(v)
      })
      x++
    }
    indices.set(mesh,typeof index==='number'?index:new BufferAttribute(index,1))
  }
  const source=new DataTexture(deltas,width,channels,RGBAFormat,FloatType)
  source.needsUpdate=true
  const target=new WebGLRenderTarget(width,height,{type:FloatType,depthBuffer:false,stencilBuffer:false,
    generateMipmaps:false,minFilter:NearestFilter,magFilter:NearestFilter})
  const geometry=new InstancedBufferGeometry()
  const jobs=new InstancedBufferAttribute(new Float32Array(batch.count*2),2)
  geometry.setAttribute('position',new BufferAttribute(points,3))
  geometry.setAttribute('shapeInfo',new BufferAttribute(meta,2))
  geometry.setAttribute('job',jobs)
  // These attributes are borrowed by scene meshes. Let the cache geometry
  // release their GPU buffers without disposing shared rig attributes.
  let lookupId=0
  for(const value of indices.values())if(typeof value!=='number')
    geometry.setAttribute('lookup'+lookupId++,value)
  const material=new ShaderMaterial({
    depthTest:false,depthWrite:false,blending:NoBlending,
    uniforms:{delta:{value:source},poses:{value:batch.poses.map}},
    vertexShader:/* glsl */ `
      attribute vec2 shapeInfo,job;
      uniform highp sampler2D delta;
      uniform highp sampler2DArray poses;
      varying vec3 result;
      void main(){
        int row=int(job.x);
        vec3 p=position;
        for(int i=0;i<int(shapeInfo.y);++i){
          int k=int(shapeInfo.x)+i;
          float w=texelFetch(poses,ivec3(k/4,row%${batch.layerHeight},row/${batch.layerHeight}),0)[k%4];
          if(w!=0.)p+=texelFetch(delta,ivec2(gl_VertexID,i),0).xyz*w;
        }
        result=p;
        gl_Position=vec4((vec2(gl_VertexID,job.y)+.5)*2./vec2(${width}.,${height}.)-1.,0.,1.);
        gl_PointSize=1.;
      }`,
    fragmentShader:'varying vec3 result; void main(){gl_FragColor=vec4(result,1.);}'
  })
  const scene=new Scene(),camera=new Camera(),cloud=new Points(geometry,material)
  cloud.frustumCulled=false
  scene.add(cloud)
  reserved.set(renderer,shapeBytes(renderer)+bytes)
  let initialized=false
  return {
    indices,texture:target.texture,jobs,
    draw(count:number){
      if(!count)return
      geometry.instanceCount=count
      jobs.needsUpdate=true
      const previous=renderer.getRenderTarget(),auto=renderer.autoClear
      const face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
      try{
        renderer.autoClear=false
        renderer.setRenderTarget(target)
        if(!initialized){
          const gl=renderer.getContext()
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Float framebuffer unavailable')
          initialized=true
        }
        renderer.render(scene,camera)
      }finally{
        renderer.setRenderTarget(previous,face,level)
        renderer.autoClear=auto
      }
    },
    dispose(){
      reserved.set(renderer,shapeBytes(renderer)-bytes)
      target.dispose()
      source.dispose()
      material.dispose()
      geometry.dispose()
    }
  }
}
