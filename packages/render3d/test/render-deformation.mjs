export async function check(encoded){
  const {createViewport}=await import('/dist/index.js')
  const {pickVisual3D,diagnoseShader3D}=await import('/dist/production.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const {worlds}=await import('/dist/passes.js')
  const sources=new Map()
  function reference(view,t){
    const x=.15*Math.sin(t*.03),scale=1+.1*Math.cos(t*.04)
    worlds.get(view).scene.traverse(mesh=>{
      if(!mesh.isMesh||mesh.userData.frameNodeId==='wall')return
      if(!sources.has(mesh)){
        sources.set(mesh,mesh.geometry)
        mesh.geometry=mesh.geometry.clone()
      }
      const attr=sources.get(mesh).attributes.position,dest=mesh.geometry.attributes.position
      for(let i=0;i<attr.count;i++)dest.setXYZ(i,attr.getX(i)*scale+x,attr.getY(i)*scale,attr.getZ(i)*scale)
      dest.needsUpdate=true
      if(!mesh.geometry.attributes.normal)mesh.geometry.computeVertexNormals()
      mesh.geometry.computeBoundingSphere()
    })
  }
  const camera={kind:'perspective',fov:2*Math.atan(.4),position:[0,0,5],target:[0,0,0],id:'cam',rect:[0,0,1,1]}
  const sessions=[]
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const rig=Uint8Array.from(atob(encoded),v=>v.charCodeAt(0)).buffer
  function frame(t,evaluate){
    const x=.15*Math.sin(t*.03),scale=1+.1*Math.cos(t*.04)
    const shader=evaluate?{deformation:'geometry',parameters:{x,s:scale-1},
      offset:[['+',{parameter:'x'},['*','x',{parameter:'s'}]],['*','y',{parameter:'s'}],['*','z',{parameter:'s'}]]}:undefined
    const dx=0,k=1
    return {camera,ambient:1,sun:{position:[1,1,5],intensity:1,shadows:true},
      nodes:[{id:'box',shape:'box',position:[-1+dx,0,0],scale:[k,k,k],materialProgram:{layers:[],shader}},
        {id:'wall',shape:'box',position:[0,0,-1],scale:[4,4,.05],castShadow:false}],
      actors:[{asset:'rig',id:'hero',position:[.3+dx,-.5,0],scale:k,shader}]}
  }
  try{
    for(const evaluate of [false,true]){
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=128
      const view=createViewport(canvas,{studio:true})
      await view.loadGLB('rig',rig.slice(0))
      view.render(frame(0,evaluate))
      sessions.push({view,bank:createCameraBank(view),evaluate})
    }
    let rays=0,angle=0,motion=0,maxEdge=0
    for(let tick=0;tick<240;tick++){
      const captures=sessions.map(({view,bank,evaluate})=>{
        const current=frame(tick,evaluate)
        if(!evaluate)reference(view,tick-1)
        const previous=bank.reference(frame(tick-1,evaluate),[camera])
        if(!evaluate)reference(view,tick)
        const get=pass=>bank.capture(current,[camera],pass,{previous}).rgba
        const result={motion:get('motion'),normal:get('normal'),shadow:get('shadow'),depth:get('depth'),id:get('id')}
        view.render(current)
        return result
      })
      const [ref,actual]=captures
      for(let i=0;i<ref.motion.length;i+=4){
        if(ref.id[i]!==actual.id[i]||ref.id[i+1]!==actual.id[i+1]||ref.id[i+2]!==actual.id[i+2]){
          const matches=[i-4,i+4,i-512,i+512].some(j=>[0,1,2].every(k=>actual.id[j+k]===ref.id[i+k]))
          assert(matches,'Silhouette '+tick)
          maxEdge=1
          continue
        }
        for(let c=0;c<2;c++)motion=Math.max(motion,Math.abs(ref.motion[i+c]-actual.motion[i+c])*256/255)
        for(let c=0;c<3;c++)assert(Math.abs(ref.normal[i+c]-actual.normal[i+c])<=2,'Normal '+[tick,i,c,ref.normal[i+c],actual.normal[i+c],ref.id.slice(i,i+3)])
        for(const pass of ['shadow','depth'])if(Math.abs(ref[pass][i]-actual[pass][i])>1)
          assert([i-4,i+4,i-512,i+512].some(j=>Math.abs(actual[pass][j]-ref[pass][i])<=1),pass+' silhouette '+tick)
      }
      for(let i=0;i<(tick<40?5:4);i++){
        const origin=[i===0?-1:i===1?.5:((tick*13+i*7)%97)/25-1.95,i===1?-.3:((tick*37+i*11)%51)/50-.5,5]
        const [a,b]=sessions.map(s=>pickVisual3D(s.view,origin,[0,0,-1]))
        assert(a&&a.id===b?.id&&Math.abs(a.distance-b.distance)<1e-5,'Ray mismatch '+tick+' '+i)
        angle=Math.max(angle,Math.acos(Math.min(1,a.normal.reduce((v,n,j)=>v+n*b.normal[j],0)))*180/Math.PI)
        rays++
      }
      if(tick%20===0)await new Promise(done=>setTimeout(done,1))
    }
    const bad=frame(0,true)
    bad.actors[0].shader.offset[0]={parameter:'missing'}
    assert(diagnoseShader3D(bad.actors[0].shader).length,'Expected diagnostic')
    const {view}=sessions[1]
    view.render(bad)
    view.render(frame(0,true))
    assert(pickVisual3D(view,[.5,-.3,5],[0,0,-1]).id==='hero','Recovery')
    assert(rays===1000&&angle<=2&&motion<=1,'Alignment '+[rays,angle,motion])
    return {rays,angle,motion,maxEdge,frames:240}
  }finally{sources.forEach((g,m)=>{m.geometry.dispose();m.geometry=g});for(const {view,bank} of sessions){bank.dispose();view.dispose()}}
}
