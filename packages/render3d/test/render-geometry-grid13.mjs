// Optional R13-10 input. Only the GLB and the reviewed reference receipts
// are needed. No authoring code or asset changes are involved.
export async function check(references){
  const {createGraphicsSession3D,evaluatePose3D}=await import('@morvillestudios/maverick/production')
  const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    b=>b.toString(16).padStart(2,'0')).join('')
  const response=await fetch('/speech.glb')
  if(!response.ok)throw Error('Set MAVERICK_SPEECH_FIXTURE to an authorized probe GLB')
  const bytes=await response.arrayBuffer(),asset=await hash(bytes)
  if(!references[asset])throw Error('No geometry reference for '+asset)
  const host=document.body.appendChild(document.createElement('div'))
  let session
  try{
    session=await createGraphicsSession3D(host,{backend:'webgl2'})
    session.resize(432,432)
    const rig=await session.loadGLB('probe',bytes)
    const clip='face_concertProbe'
    const meshes=[
      rig.meshes.findIndex(m=>m.morphs.includes('upperLipCover')&&m.morphs.includes('seal')),
      rig.meshes.findIndex(m=>m.morphs.includes('tongueDental')),
      rig.meshes.findIndex(m=>m.name.includes('teethMat'))
    ]
    if(Math.min(...meshes)<0||new Set(meshes).size!==3||!rig.clips.some(c=>c.name===clip))
      throw Error('Missing independent probe channels')
    const camera={kind:'orthographic',position:[0,1,4],target:[0,1,0],height:2.5}
    const actor={id:'speaker',asset:'probe',motion:{clip,seconds:0,loop:false}}
    function sample(instance){
      session.render({actors:[instance],nodes:[],camera,ambient:1.35,
        sun:{position:[4,3,5],intensity:1.8,shadows:false}},{capture:true})
      return session.view.readPose(instance.id,meshes[0])
    }
    const buffers=[],seen=new Map()
    let evaluations=0
    for(const hz of [24,30,60,120]){
      const times=Array.from({length:4*hz+1},(_,i)=>i/hz)
      const shuffled=times.map((_,i)=>times[(i*17)%times.length])
      if(new Set(shuffled).size!==times.length)throw Error('Incomplete seek order')
      for(const grid of [times,times.slice().reverse(),shuffled])for(const seconds of grid){
        actor.motion.seconds=seconds
        const {diagnostics,pose}=evaluatePose3D(rig,actor,sample,{seconds,diagnostics:true})
        if(diagnostics.overlaps.length||!pose.worldMatrices.length||!pose.worldMatrices.every(Number.isFinite))
          throw Error('Invalid pose at '+seconds)
        const current=[]
        for(const mesh of meshes){
          const {positions,weights}=buffers[mesh]=session.view.readGeometry(actor.id,mesh,buffers[mesh])
          if(!positions.length||!positions.every(Number.isFinite)||!weights.every(Number.isFinite))
            throw Error('Invalid deformation at '+seconds)
          current.push(await hash(positions),await hash(weights))
        }
        if(seen.has(seconds)&&seen.get(seconds).join()!==current.join())
          throw Error('Seek changed geometry or weights at '+seconds+' s on '+hz+' Hz grid')
        seen.set(seconds,current)
        evaluations++
      }
    }
    const sorted=[...seen].sort(([a],[b])=>a-b)
    const digest=await hash(new TextEncoder().encode(JSON.stringify(sorted)))
    if(seen.size!==481||evaluations!==2820||digest!==references[asset])
      throw Error('Geometry reference mismatch for '+asset+' received '+digest)
    return {asset,digest,evaluations,unique:seen.size}
  }finally{
    try{session?.dispose()}finally{host.remove()}
  }
}
