export async function check(external=false){
  const {createGraphicsSession3D}=await import('@morvillestudios/maverick/production')
  const bytes=await (await fetch(external?'/speech.glb':'/celia.glb')).arrayBuffer()
  // Read the source keys independently of the renderer. These Avatarium fixtures
  // use tightly packed float scalars and one morph track per animated mesh.
  const size=new DataView(bytes).getUint32(12,true)
  const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)))
  const clip=gltf.animations.find(a=>['face_line0','quietSpeech','face_alphabet'].includes(a.name))
  if(!clip)throw Error('Missing facial performance')
  function scalars(index){
    const a=gltf.accessors[index],v=gltf.bufferViews[a.bufferView]
    if(a.type!=='SCALAR'||a.componentType!==5126||v.byteStride||a.sparse||v.buffer)
      throw Error('Unexpected speech fixture layout')
    return new Float32Array(bytes,size+28+(v.byteOffset??0)+(a.byteOffset??0),a.count)
  }
  const session=await createGraphicsSession3D(document.createElement('div'),{backend:'webgl2'})
  try{
    session.resize(360,360)
    const info=await session.loadGLB('speaker',bytes)
    const tracks=clip.channels.map(({sampler,target})=>{
      const s=clip.samplers[sampler],node=gltf.nodes[target.node]
      const mesh=info.meshes.findIndex(m=>m.name===node.name)
      if(target.path!=='weights'||s.interpolation!=='LINEAR'||mesh<0)
        throw Error('Missing facial mesh '+node.name+' '+info.meshes.map(m=>m.name))
      const times=scalars(s.input),values=scalars(s.output),count=values.length/times.length
      if(count!==info.meshes[mesh].morphs.length)throw Error('Morph count '+node.name)
      return {mesh,times,values,count}
    })
    const duration=Math.max(...tracks.map(t=>t.times.at(-1)))
    const jaw=tracks.find(t=>info.meshes[t.mesh].morphs.includes('jawOpen'))
    if(!jaw||!tracks.length||!Number.isFinite(duration)||duration<=0)throw Error('Missing jaw animation')
    const jawIndex=info.meshes[jaw.mesh].morphs.indexOf('jawOpen')
    const poses=new Map()
    const frame={camera:{kind:'orthographic',position:[0,1.55,1],target:[0,1.55,0],height:.65,near:.05,far:4},
      nodes:[],ambient:1,sun:{position:[3,4,5],intensity:1.6}}
    function sample(compare){
      let checks=0,maxError=0,minJaw=Infinity,maxJaw=-Infinity
      const frames=Math.ceil(duration*24)
      for(let i=0;i<frames;i++){
        const seconds=i/24
        const actor={id:'face',asset:'speaker',motion:{clip:clip.name,seconds}}
        if(!session.render({...frame,actors:[actor]}).draws)throw Error('No draws')
        for(const {mesh,times,values,count} of tracks){
          const {weights,positions}=session.view.readGeometry('face',mesh)
          if(mesh===jaw.mesh){
            minJaw=Math.min(minJaw,weights[jawIndex])
            maxJaw=Math.max(maxJaw,weights[jawIndex])
          }
          if(i%24===0||i===frames-1){
            const key=i+'/'+mesh
            if(!compare)poses.set(key,positions.slice())
            else{
              const ref=poses.get(key)
              if(!positions.length||positions.length!==ref.length||
                !positions.every((x,k)=>Number.isFinite(x)&&x===ref[k]))throw Error('Changed pose '+key)
            }
          }
          let hi=times.findIndex(t=>t>=seconds)
          if(hi<0)hi=times.length-1
          const lo=Math.max(0,hi-1)
          const u=hi===lo?0:Math.min(1,(seconds-times[lo])/(times[hi]-times[lo]))
          for(let j=0;j<count;j++){
            const expected=values[lo*count+j]*(1-u)+values[hi*count+j]*u
            const error=Math.abs(weights[j]-expected)
            if(!(error<1e-5))throw Error(JSON.stringify({seconds,mesh,j,expected,actual:weights[j]}))
            maxError=Math.max(maxError,error)
            checks++
          }
        }
      }
      if(!(maxJaw>minJaw))throw Error('Static jaw')
      return {frames,checks,maxError,minJaw,maxJaw}
    }
    const webgl2=sample(false)
    await session.switchBackend('auto')
    if(session.info.actual!=='webgpu')throw Error('Missing WebGPU comparison')
    return {clip:clip.name,meshes:tracks.length,poseChecks:poses.size,webgl2,webgpu:sample(true)}
  }finally{session.dispose()}
}
