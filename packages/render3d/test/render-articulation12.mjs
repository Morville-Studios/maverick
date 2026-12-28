// Optional CF12-01 fixture. Use MAVERICK_SPEECH_FIXTURE with an authorized
// Drape-compatible bind pose. No actor edits, clip playback or generated files.
export async function check(){
  const {createGraphicsSession3D,facialTrack3D}=await import('@morvillestudios/maverick/production')
  const response=await fetch('/speech.glb')
  if(!response.ok)throw Error('Set MAVERICK_SPEECH_FIXTURE to the reference GLB')
  const bytes=await response.arrayBuffer()
  const size=new DataView(bytes).getUint32(12,true)
  const source=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)))
  const require=(ok,msg)=>{if(!ok)throw Error(msg)}
  // Independent reference for the fixture's packed float and sparse VEC3 data.
  function array(ref,Type,count){
    const view=source.bufferViews[ref.bufferView]
    require(!view.byteStride&&!view.buffer,'Unsupported fixture buffer')
    return new Type(bytes,28+size+(view.byteOffset??0)+(ref.byteOffset??0),count)
  }
  function vectors(index){
    const a=source.accessors[index],s=a.sparse
    require(a.componentType===5126&&a.type==='VEC3','Expected float VEC3')
    const out=a.bufferView===undefined?new Float32Array(a.count*3):array(a,Float32Array,a.count*3).slice()
    if(s){
      const Type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array}[s.indices.componentType]
      const ids=array(s.indices,Type,s.count),values=array(s.values,Float32Array,s.count*3)
      ids.forEach((id,i)=>out.set(values.subarray(i*3,i*3+3),id*3))
    }
    return out
  }
  const session=await createGraphicsSession3D(document.createElement('div'),{backend:'webgl2'})
  try{
    session.resize(360,360)
    const info=await session.loadGLB('speaker',bytes)
    const frame={camera:{kind:'orthographic',position:[0,1.55,1],target:[0,1.55,0],height:.65},
      nodes:[],ambient:1.4}
    const base={id:'face',asset:info.id,inspectMorphs:true}
    const roles=[['seal','smile','jawOpen','mouth_U','mouth_O'],['jawOpen'],['jawOpen','tongueDental']]
    const parts=roles.map((names,i)=>{
      const eligible=source.meshes.filter(m=>names.every(n=>m.extras?.targetNames?.includes(n))&&
        (i!==1||m.extras.targetNames.length===1))
      require(eligible.length===1,'Ambiguous or missing fixture targets '+names)
      const [m]=eligible,node=source.nodes.find(n=>source.meshes[n.mesh]===m)
      const mesh=info.meshes.findIndex(item=>item.name===node.name)
      require(mesh>=0&&m.primitives.length===1,'Missing single-primitive mesh '+node.name)
      const [primitive]=m.primitives
      const rest=vectors(primitive.attributes.POSITION)
      const shapes=names.map(name=>{
        const index=m.extras.targetNames.indexOf(name)
        const delta=vectors(primitive.targets[index].POSITION)
        require(delta.length===rest.length&&delta.some(x=>x!==0),'Empty shape '+name)
        return {index,name,delta}
      })
      return {mesh,rest,shapes}
    })
    const make=(part,target,keys)=>({name:part+'-'+target,keys,meshMorphs:[{mesh:parts[part].mesh,target,gain:1}]})
    const fixed=weight=>[{seconds:0,weight},{seconds:1,weight}]
    const ramp=[{seconds:0,weight:0,ease:'smooth'},{seconds:1,weight:1}]
    const hold=[{seconds:0,weight:0,ease:'hold'},{seconds:.101,weight:1,ease:'hold'},
      {seconds:.119,weight:0},{seconds:1,weight:0}]
    const expression=facialTrack3D(info,[make(0,'smile',fixed(.23))],{layer:'expression'})
    const speech=facialTrack3D(info,[make(0,'seal',hold),make(0,'jawOpen',fixed(.22)),
      make(1,'jawOpen',fixed(.06)),make(2,'jawOpen',fixed(.13)),make(2,'tongueDental',ramp),
      make(0,'mouth_U',ramp),make(0,'mouth_O',ramp.map(k=>({...k,weight:1-k.weight})))],{layer:'speech'})
    const times=new Set([.100999,.101,.11,.118999,.119,.119001])
    for(const fps of [24,30,60,120])for(let i=0;i<=fps;i++)times.add(i/fps)
    const ordered=[...times].sort((a,b)=>a-b)
    function play(){
      let coordinates=0,maxError=0,weights=0
      for(const t of [...ordered,...ordered.slice().reverse()]){
        const actor=speech(expression(base,t),t)
        require(session.render({...frame,actors:[actor]}).draws,'Missing render')
        const reports=session.view.readMorphs(base.id)
        require(!reports.some(r=>r.conflict),'Conflicting writer')
        const u=t*t*(3-2*t)
        const expected=[[Number(t>=.101&&t<.119),.23,.22,u,1-u],[.06],[.13,u]]
        parts.forEach(({mesh,rest,shapes},i)=>{
          const actual=session.view.readGeometry(base.id,mesh)
          require(actual.positions.length===rest.length,'Topology mismatch')
          const xyz=Float64Array.from(rest)
          shapes.forEach(({index,name,delta},j)=>{
            const weight=expected[i][j]
            const report=reports.find(r=>r.mesh===mesh&&r.target===name)
            require(report&&Math.abs(report.final-weight)<=2e-6&&Math.abs(actual.weights[index]-weight)<=2e-6,
              'Wrong weight '+name+' at '+t)
            weights++
            for(let k=0;k<xyz.length;k++)xyz[k]+=delta[k]*weight
          })
          for(let k=0;k<xyz.length;k++){
            const error=Math.abs(xyz[k]-actual.positions[k])
            if(!(error<=2e-6))throw Error('Mesh '+mesh+' coordinate '+k+' at '+t+' error '+error)
            maxError=Math.max(maxError,error)
          }
          coordinates+=xyz.length
        })
      }
      return {backend:session.info.actual,coordinates,maxError,weights}
    }
    const first=play()
    await session.switchBackend('auto')
    require(session.info.actual==='webgpu','WebGPU unavailable')
    return [first,play()]
  }finally{session.dispose()}
}
