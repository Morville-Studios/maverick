// Diagnostic only. Never use this frozen unlit frame as a P16 result.
// Isolate the cost of the submitted topology on the existing WebGL2 viewport.
export async function check(){
  const T=await import('three')
  const {mergeGeometries}=await import('/addons/utils/BufferGeometryUtils.js')
  const {createViewport}=await import('/dist/index.js')
  const {FrameProfiler3D}=await import('/dist/production.js')
  const {surfaces,worlds}=await import('/dist/passes.js')
  const view=createViewport(document.querySelector('canvas'),{studio:true})
  const renderer=surfaces.get(view),scene=worlds.get(view).scene
  const report=[],meter=new FrameProfiler3D(view,360)
  const material=new T.MeshBasicMaterial()
  // Reuse exactly the same meshes and render order across the per-part trials.
  // Keep the material objects (including their sort keys and sidedness). Only
  // replace the shader after Three has selected its original program settings.
  const modes=['position','interpolated','original']
  const hooks=new Map()
  function selectProgram(m,mode){
    if(!hooks.has(m))hooks.set(m,[m.onBeforeCompile,m.customProgramCacheKey])
    const [compile,key]=hooks.get(m)
    m.onBeforeCompile=compile
    m.customProgramCacheKey=key
    if(mode!=='original'){
      const variant=key.call(m)+'-geometry-cost-'+mode
      m.customProgramCacheKey=()=>variant
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer)
        const painted=mode==='interpolated'
        const vary=painted?'varying vec3 surfaceNormal; varying vec2 surfaceUV;':''
        shader.vertexShader=vary+`void main(){
          gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.0));
          ${painted?'surfaceNormal=normalMatrix*normal; surfaceUV=uv;':''}
        }`
        shader.fragmentShader=vary+`void main(){
          gl_FragColor=${painted?'vec4(surfaceNormal.xy,surfaceUV)':'vec4(1.0)'};
        }`
      }
    }
    m.needsUpdate=true
  }
  const tick=()=>new Promise(done=>requestAnimationFrame(done))
  try{
    view.resize(1920,1080,1)
    for(const name of ['rowan','amara']){
      const response=await fetch('/'+name+'.glb')
      await view.loadGLB(name,await response.arrayBuffer())
    }
    for(const repeated of [false,true]){
      const shaded=new T.Scene(),stage=new T.Scene(),indices=new Map(),p=new T.Vector3()
      const grouped=new T.Scene(),opaque=new Map()
      let camera
      scene.onBeforeRender=(_,__,lens)=>{camera=lens.clone()}
      const actors=Array.from({length:200},(_,i)=>({id:'p'+i,asset:repeated||i%2===0?'rowan':'amara',
        position:[(i%15-7)*2,0,(Math.floor(i/15)-6.5)*2],motion:{clip:'idle',seconds:i/24}}))
      const stats=view.render({actors,nodes:[],camera:{kind:'perspective',position:[0,15.95,29],target:[0,1,0],fov:1}})
      if(!camera)throw Error('Missing camera')
      for(const o of scene.children)if(o.isLight)shaded.add(o.clone())
      grouped.environment=shaded.environment=scene.environment
      for(const light of shaded.children)grouped.add(light.clone())
      for(const root of scene.children){
        if(!root.userData.actorId)continue
        const parts=[]
        root.traverseVisible(o=>{if(o.isSkinnedMesh)parts.push(o)})
        const asset=actors[stage.children.length].asset
        const geometry=new T.BufferGeometry()
        const positions=new Float32Array(3*parts.reduce((n,o)=>n+o.geometry.attributes.position.count,0))
        const order=[]
        let base=0
        for(const [part,mesh] of parts.entries()){
          const {index,attributes}=mesh.geometry
          const count=attributes.position.count
          if(!indices.has(asset)){
            // Three submits both faces separately for double-sided transparency.
            const twice=mesh.material.transparent&&mesh.material.side===T.DoubleSide&&!mesh.material.forceSinglePass
            for(let j=0;j<(twice?2:1);j++)for(let i=0;i<(index?.count??count);i++)
              order.push(base+(index?index.getX(i):i))
          }
          for(let i=0;i<count;i++)
            mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).toArray(positions,3*(base+i))
          // Retain the original surface program, maps and per-part calls. Normals
          // stay at rest. This isolates cost and cannot validate appearance.
          const frozen=new T.BufferGeometry()
          frozen.setIndex(index)
          for(const key of ['uv','uv1','color','normal','tangent'])
            if(attributes[key])frozen.setAttribute(key,attributes[key])
          frozen.setAttribute('position',new T.BufferAttribute(positions.subarray(3*base,3*(base+count)),3))
          const fixed=new T.Mesh(frozen,mesh.material)
          fixed.frustumCulled=false
          shaded.add(fixed)
          // Group only matching opaque parts. The sorted transparent draws
          // remain independent just as in the animated batch renderer.
          if(mesh.material.transparent)grouped.add(fixed.clone())
          else{
            const key=asset+'/'+part
            if(!opaque.has(key))opaque.set(key,[])
            opaque.get(key).push(fixed)
          }
          base+=count
        }
        if(!indices.has(asset))indices.set(asset,new T.Uint16BufferAttribute(order,1))
        if(base>=65535)throw Error('Index overflow')
        geometry.setIndex(indices.get(asset))
        geometry.setAttribute('position',new T.BufferAttribute(positions,3))
        const item=new T.Mesh(geometry,material)
        item.frustumCulled=false
        stage.add(item)
      }
      if(stage.children.length!==200)throw Error('Missing actors')
      for(const meshes of opaque.values()){
        const geometry=mergeGeometries(meshes.map(m=>m.geometry))
        if(!geometry)throw Error('Cannot group matching parts')
        const item=new T.Mesh(geometry,meshes[0].material)
        item.frustumCulled=false
        grouped.add(item)
      }
      const materials=new Set(shaded.children.filter(o=>o.isMesh).map(o=>o.material))
      for(const [variant,draws] of [[stage,200],[shaded,stats.draws],[grouped,repeated?424:448]])
      for(const mode of variant===stage?['merged']:modes){
        if(variant!==stage)for(const m of materials)selectProgram(m,mode)
        for(let i=0;i<360;i++){
          meter.measure(i,()=>{
            renderer.render(variant,camera)
            const {calls,triangles}=renderer.info.render
            if(triangles!==stats.triangles||calls!==draws)throw Error('Topology changed '+triangles+' / '+stats.triangles)
            return {...stats,draws:calls}
          })
          await tick()
        }
        for(let i=0;i<4;i++)await tick()
        const samples=meter.report().samples.slice(-300)
        const gpu=samples.flatMap(r=>r.gpuMs===null?[]:[r.gpuMs]).sort((a,b)=>a-b)
        if(gpu.length<285)throw Error('Insufficient GPU timing coverage')
        report.push({mode,repeated,triangles:stats.triangles,draws,samples:gpu.length,
          median:gpu[Math.ceil(gpu.length*.5)-1],p95:gpu[Math.ceil(gpu.length*.95)-1]})
      }
      for(const mesh of [...stage.children,...shaded.children,...grouped.children.filter(o=>!o.material?.transparent)])if(mesh.isMesh)mesh.geometry.dispose()
    }
    return report
  }finally{
    for(const [m,[compile,key]] of hooks){
      m.onBeforeCompile=compile
      m.customProgramCacheKey=key
      m.needsUpdate=true
    }
    material.dispose()
    meter.dispose()
    view.dispose()
  }
}
