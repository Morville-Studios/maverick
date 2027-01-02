// The public Celia v21 fixture has different eye centres from Avatarium's v86 study.
export async function check(pictures=false){
  const {createGraphicsSession3D}=await import('@morvillestudios/maverick/production')
  const session=await createGraphicsSession3D(document.createElement('div'),{backend:'webgl2'})
  const w=640,h=420,y=1.532
  try{
    session.resize(w,h)
    const bytes=await (await fetch('/celia.glb')).arrayBuffer()
    const info=await session.loadGLB('celia',bytes)
    const body=info.meshes.findIndex(m=>m.morphs.includes('blink'))
    const idle=info.clips.find(c=>c.name==='idle')
    if(body<0||!idle?.duration)throw Error('Missing Avatarium facial animation')
    const camera={kind:'orthographic',position:[0,y,1],target:[0,y,0],height:.135,near:.05,far:4}
    function draw(pose){
      const actor={id:'face',asset:'celia',...pose}
      const frame={camera,actors:[actor],nodes:[],ambient:1,background:0x1c212b,
        sun:{position:[3.3,4.2,5.4],intensity:1.68,shadows:true}}
      if(!session.render(frame).draws)throw Error('Empty face')
      return session.capture()
    }
    async function playback(){
      const images=[await draw({morphs:{blink:0}}),await draw({morphs:{blink:1}})]
      const geometry=[]
      for(const fraction of [0,.12,.16,.24,.43,.9]){
        images.push(await draw({motion:{clip:'idle',seconds:fraction*idle.duration}}))
        const {positions,weights,morphs}=session.view.readGeometry('face',body)
        const {worldMatrices,joints}=session.view.readPose('face',body)
        const centers=['eye_r','eye_l'].map(name=>{
          const index=joints.indexOf(name)*16
          if(index<0)throw Error('Missing joint '+name)
          const scale=h/camera.height
          return [Math.round(w/2+worldMatrices[index+12]*scale),
            Math.round(h/2-(worldMatrices[index+13]-y)*scale)]
        })
        geometry.push({fraction,positions:positions.slice(),blink:weights[morphs.blink],centers})
      }
      return {images,geometry}
    }
    const before=await playback(),gl=before.images
    await session.switchBackend('auto')
    if(session.info.actual!=='webgpu')return {compared:false,reason:session.info.reason}
    const after=await playback(),gpu=after.images
    const images=[]
    if(pictures)for(const frame of [...gl.slice(0,2),...gpu.slice(0,2)]){
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      canvas.getContext('2d').putImageData(frame,0,0)
      images.push(canvas.toDataURL())
    }
    function region(i,x0,y0,width,height){
      let a=0,b=0,d=0
      const n=width*height*3
      for(let y=y0;y<y0+height;y++)for(let x=x0;x<x0+width;x++)for(let c=0;c<3;c++){
        const off=(y*w+x)*4+c,u=gl[i].data[off],v=gpu[i].data[off]
        a+=u;b+=v;d+=Math.abs(u-v)
      }
      return [a/n,b/n,d/n]
    }
    const rows=gl.map((_,i)=>[region(i,0,0,w,h),
      region(i,224,203,18,15),region(i,398,203,18,15),region(i,293,257,40,40)])
    const motion=before.geometry.map(({fraction,positions,blink,centers},i)=>{
      const other=after.geometry[i]
      if(positions.length!==other.positions.length||!positions.every((x,k)=>Number.isFinite(x)&&x===other.positions[k])||
         !Number.isFinite(blink)||blink!==other.blink||JSON.stringify(centers)!==JSON.stringify(other.centers))
        throw Error('Changed body or eyelid pose '+fraction)
      // The animated eye can move by more than the width of the rest-pose
      // window. Keep both readings and use identical coordinates on both APIs.
      const eyes=centers.map(([x,y])=>region(i+2,x-9,y-7,18,15))
      return {fraction,blink,centers,eyes}
    })
    const exceeds=region=>!Number.isFinite(region[2])||region[2]>2
    const fixedMisses=motion.flatMap(({fraction},i)=>[1,2].filter(k=>exceeds(rows[i+2][k]))
      .map(k=>({fraction,window:k,error:rows[i+2][k][2]})))
    if(rows.some(([frame,,,cheek])=>exceeds(frame)||exceeds(cheek))||
      rows.slice(0,2).some(row=>row.some(exceeds))||motion.some(s=>s.eyes.some(exceeds))||
      motion[2].blink<.99||motion[0].blink>.01||
      [1,2].some(eye=>rows[1][eye][0]-rows[0][eye][0]<30))
      throw Error('Celia frame, iris or blink mismatch '+JSON.stringify(rows))
    const above12=gl.map((frame,i)=>{
      let count=0
      for(let k=0;k<frame.data.length;k+=4){
        for(let c=k;c<k+3;c++)if(Math.abs(frame.data[c]-gpu[i].data[c])>12){count++;break}
      }
      return count/(w*h)
    })
    if(fixedMisses.length||above12.some(n=>n>.01))
      throw Error('Fixed region or frame mismatch '+JSON.stringify({fixedMisses,above12}))
    return {compared:true,images,rows,motion,fixedMisses,above12}
  }finally{session.dispose()}
}
